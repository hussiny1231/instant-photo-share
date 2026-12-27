import uuid

from sqlalchemy import (
    Column,
    DateTime,
    ForeignKey,
    LargeBinary,
    String,
    UniqueConstraint,
    func,
)
from sqlalchemy.orm import relationship

from app.database import Base


class Album(Base):
    __tablename__ = "albums"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    code = Column(String(64), unique=True, index=True, nullable=False)
    title = Column(String(200), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    photos = relationship("Photo", back_populates="album", cascade="all, delete-orphan")


class Photo(Base):
    __tablename__ = "photos"
    __table_args__ = (UniqueConstraint("album_id", "photo_number", name="uq_album_photo_number"),)

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    album_id = Column(String, ForeignKey("albums.id", ondelete="CASCADE"), nullable=False, index=True)
    photo_number = Column(String(32), nullable=False)
    original_name = Column(String(255), nullable=False)
    orig_key = Column(String(512), nullable=False)
    thumb_key = Column(String(512), nullable=False)
    content_type = Column(String(100), default="image/jpeg", nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    album = relationship("Album", back_populates="photos")
    embeddings = relationship("FaceEmbedding", back_populates="photo", cascade="all, delete-orphan")


class FaceEmbedding(Base):
    __tablename__ = "face_embeddings"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    photo_id = Column(String, ForeignKey("photos.id", ondelete="CASCADE"), nullable=False, index=True)
    album_id = Column(String, ForeignKey("albums.id", ondelete="CASCADE"), nullable=False, index=True)
    embedding = Column(LargeBinary, nullable=False)

    photo = relationship("Photo", back_populates="embeddings")
