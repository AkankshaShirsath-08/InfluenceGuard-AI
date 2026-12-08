from sqlalchemy import Column, Integer, String, Boolean, Float, DateTime, ForeignKey
from sqlalchemy.sql import func
from app.database.connection import Base


class Account(Base):
    __tablename__ = "accounts"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)

    username = Column(String(100), nullable=False, index=True)

    followers = Column(Integer, default=0)
    following = Column(Integer, default=0)
    posts = Column(Integer, default=0)

    bio_length = Column(Integer, default=0)
    has_profile_picture = Column(Boolean, default=False)
    has_external_link = Column(Boolean, default=False)
    is_private = Column(Boolean, default=False)

    account_type = Column(String(30), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())