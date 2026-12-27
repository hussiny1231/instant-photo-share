import io
import os
import tempfile
import uuid

from fastapi import Depends, FastAPI, File, Header, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from PIL import Image
from sqlalchemy.orm import Session

from app.config import settings
from app.database import Base, engine, get_db
from app.models import Album, FaceEmbedding, Photo
from app.services.face_service import extract_face_embeddings, find_matching_photos
from app.services.qr_service import generate_album_qr_bytes
from app.services.storage import (
    delete_object_from_r2,
    generate_presigned_url,
    upload_bytes_to_r2,
)

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Instant Photo Share API")

origins = [origin.strip() for origin in settings.CORS_ORIGINS.split(",") if origin.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins or ["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


def verify_admin(x_admin_token: str | None = Header(default=None)):
    if not x_admin_token or x_admin_token != settings.ADMIN_TOKEN:
        raise HTTPException(status_code=401, detail="غير مصرح بالدخول")


def get_or_create_album(db: Session, album_code: str) -> Album:
    album = db.query(Album).filter(Album.code == album_code).first()
    if not album:
        album = Album(code=album_code, title=album_code)
        db.add(album)
        db.commit()
        db.refresh(album)
    return album


def serialize_photo(photo: Photo, album_code: str) -> dict:
    return {
        "id": photo.id,
        "photo_number": photo.photo_number,
        "original_name": photo.original_name,
        "thumb": generate_presigned_url(photo.thumb_key),
        "orig": generate_presigned_url(photo.orig_key, download_filename=photo.original_name),
        "album_code": album_code,
    }


@app.post("/api/albums/{album_code}/upload", dependencies=[Depends(verify_admin)])
async def upload_photo(
    album_code: str,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
):
    album = get_or_create_album(db, album_code)
    content = await file.read()
    if not content:
        raise HTTPException(status_code=400, detail="الملف فارغ")

    photo_id = str(uuid.uuid4())
    original_filename = os.path.basename(file.filename or "image.jpg")
    ext = (os.path.splitext(original_filename)[1] or ".jpg").lower()
    content_type = file.content_type or ("image/png" if ext == ".png" else "image/jpeg")

    existing_count = db.query(Photo).filter(Photo.album_id == album.id).count()
    photo_number = f"IMG-{existing_count + 1:04d}"

    orig_key = f"albums/{album_code}/originals/{photo_id}{ext}"
    thumb_key = f"albums/{album_code}/thumbs/{photo_id}.jpg"

    upload_bytes_to_r2(orig_key, content, content_type=content_type)

    img = Image.open(io.BytesIO(content)).convert("RGB")
    img.thumbnail((800, 800))
    thumb_buf = io.BytesIO()
    img.save(thumb_buf, format="JPEG", quality=80)
    upload_bytes_to_r2(thumb_key, thumb_buf.getvalue(), content_type="image/jpeg")

    temp_path = None
    embeddings = []
    try:
        with tempfile.NamedTemporaryFile(suffix=ext, delete=False) as tmp:
            tmp.write(content)
            temp_path = tmp.name
        embeddings = extract_face_embeddings(temp_path)
    finally:
        if temp_path and os.path.exists(temp_path):
            os.remove(temp_path)

    photo = Photo(
        id=photo_id,
        album_id=album.id,
        photo_number=photo_number,
        original_name=original_filename,
        orig_key=orig_key,
        thumb_key=thumb_key,
        content_type=content_type,
    )
    db.add(photo)

    for emb in embeddings:
        db.add(FaceEmbedding(photo_id=photo_id, album_id=album.id, embedding=bytes(emb)))

    db.commit()
    db.refresh(photo)

    return {
        "status": "ok",
        "photo": serialize_photo(photo, album_code),
        "faces_found": len(embeddings),
    }


@app.get("/api/albums/{album_code}/photos")
def get_album_photos(album_code: str, db: Session = Depends(get_db)):
    album = db.query(Album).filter(Album.code == album_code).first()
    if not album:
        return {"photos": []}

    photos = (
        db.query(Photo)
        .filter(Photo.album_id == album.id)
        .order_by(Photo.created_at.asc())
        .all()
    )
    return {"photos": [serialize_photo(photo, album_code) for photo in photos]}


@app.delete("/api/albums/{album_code}/photos/{photo_id}", dependencies=[Depends(verify_admin)])
def delete_photo(album_code: str, photo_id: str, db: Session = Depends(get_db)):
    album = db.query(Album).filter(Album.code == album_code).first()
    if not album:
        raise HTTPException(status_code=404, detail="الألبوم غير موجود")

    photo = db.query(Photo).filter(Photo.id == photo_id, Photo.album_id == album.id).first()
    if not photo:
        raise HTTPException(status_code=404, detail="الصورة غير موجودة")

    delete_object_from_r2(photo.orig_key)
    delete_object_from_r2(photo.thumb_key)

    db.delete(photo)
    db.commit()
    return {"status": "deleted", "id": photo_id}


@app.post("/api/albums/{album_code}/search-selfie")
async def search_by_selfie(
    album_code: str,
    selfie: UploadFile = File(...),
    db: Session = Depends(get_db),
):
    album = db.query(Album).filter(Album.code == album_code).first()
    if not album:
        return {"matched_ids": []}

    rows = db.query(FaceEmbedding).filter(FaceEmbedding.album_id == album.id).all()
    if not rows:
        return {"matched_ids": []}

    selfie_bytes = await selfie.read()
    stored_faces = [(row.photo_id, row.embedding) for row in rows]
    matched_ids = find_matching_photos(selfie_bytes, stored_faces, threshold=0.52)
    return {"matched_ids": matched_ids}


@app.get("/api/albums/{album_code}/qr")
def get_album_qr(album_code: str, base_url: str | None = None):
    root = (base_url or settings.DEFAULT_BASE_URL).rstrip("/")
    album_url = f"{root}/e/{album_code}"
    qr_bytes = generate_album_qr_bytes(album_url)
    return Response(content=qr_bytes, media_type="image/png")
