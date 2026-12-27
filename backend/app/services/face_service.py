import io
import logging
from typing import Iterable

import numpy as np
from PIL import Image

logger = logging.getLogger(__name__)

try:
    import cv2  # type: ignore
    from insightface.app import FaceAnalysis  # type: ignore

    _FACE_DEPS_AVAILABLE = True
except Exception:
    cv2 = None
    FaceAnalysis = None
    _FACE_DEPS_AVAILABLE = False

_FACE_APP = None


def _get_face_app():
    global _FACE_APP
    if not _FACE_DEPS_AVAILABLE:
        return None
    if _FACE_APP is None:
        app = FaceAnalysis(name="buffalo_l", providers=["CPUExecutionProvider"])
        app.prepare(ctx_id=-1, det_size=(640, 640))
        _FACE_APP = app
    return _FACE_APP


def _normalize(vec: np.ndarray) -> np.ndarray:
    norm = np.linalg.norm(vec)
    if norm == 0:
        return vec
    return vec / norm


def _decode_embedding(blob: bytes) -> np.ndarray | None:
    if not blob:
        return None
    arr = np.frombuffer(blob, dtype=np.float32)
    if arr.size == 0:
        return None
    return _normalize(arr)


def extract_face_embeddings(image_path: str) -> list[bytes]:
    app = _get_face_app()
    if app is None:
        logger.warning("حزم التعرف على الوجوه غير متوفرة؛ تم تخطي استخراج البصمات.")
        return []

    img = cv2.imread(image_path)
    if img is None:
        return []

    faces = app.get(img)
    embeddings: list[bytes] = []
    for face in faces:
        emb = getattr(face, "embedding", None)
        if emb is None:
            continue
        vec = _normalize(np.asarray(emb, dtype=np.float32))
        embeddings.append(vec.tobytes())
    return embeddings


def find_matching_photos(
    selfie_bytes: bytes,
    stored_faces: Iterable[tuple[str, bytes]],
    threshold: float = 0.52,
) -> list[str]:
    if not selfie_bytes:
        return []

    app = _get_face_app()
    if app is None:
        return []

    try:
        pil_img = Image.open(io.BytesIO(selfie_bytes)).convert("RGB")
    except Exception:
        return []

    bgr = cv2.cvtColor(np.array(pil_img), cv2.COLOR_RGB2BGR)
    faces = app.get(bgr)
    if not faces:
        return []

    query_vecs = [
        _normalize(np.asarray(f.embedding, dtype=np.float32))
        for f in faces
        if getattr(f, "embedding", None) is not None
    ]
    if not query_vecs:
        return []

    matched_ids: list[str] = []
    seen: set[str] = set()
    for photo_id, blob in stored_faces:
        if photo_id in seen:
            continue
        stored_vec = _decode_embedding(blob)
        if stored_vec is None:
            continue
        best_score = max(float(np.dot(q_vec, stored_vec)) for q_vec in query_vecs)
        if best_score >= threshold:
            seen.add(photo_id)
            matched_ids.append(photo_id)
    return matched_ids
