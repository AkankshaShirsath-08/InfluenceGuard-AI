from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
from sqlalchemy import or_, func
from pydantic import BaseModel, Field
import jwt

from app.database.connection import get_db
from app.models.user import User
from app.schemas.auth import (
    SignupRequest,
    LoginRequest,
    TokenResponse,
    UserResponse,
    UpdateProfileRequest,
)
from app.core.security import (
    hash_password,
    verify_password,
    create_access_token,
    decode_access_token,
)

router = APIRouter(
    prefix="/api/v1/auth",
    tags=["Authentication"]
)

security = HTTPBearer()


# ---------------- REGISTER ----------------
@router.post("/register", response_model=UserResponse, status_code=201)
def register_user(data: SignupRequest, db: Session = Depends(get_db)):

    existing_user = db.query(User).filter(
        or_(
            User.email == data.email,
            User.username == data.username
        )
    ).first()

    if existing_user:
        if existing_user.email == data.email:
            raise HTTPException(status_code=409, detail="Email already registered")

        raise HTTPException(status_code=409, detail="Username already taken")

    user = User(
        full_name=data.name,
        username=data.username,
        email=data.email,
        hashed_password=hash_password(data.password),
        role="user",
        is_active=True
    )

    db.add(user)
    db.commit()
    db.refresh(user)

    return user


# ---------------- LOGIN ----------------
@router.post("/login", response_model=TokenResponse)
def login_user(data: LoginRequest, db: Session = Depends(get_db)):

    email = data.email.strip().lower()

    user = db.query(User).filter(User.email == email).first()

    if not user or not verify_password(data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password"
        )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is inactive"
        )

    token = create_access_token({"sub": str(user.id)})

    return {
        "access_token": token,
        "token_type": "bearer",
        "user": user
    }


# ---------------- CURRENT USER ----------------
@router.get("/me", response_model=UserResponse)
def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):

    token = credentials.credentials

    try:
        payload = decode_access_token(token)
        user_id = int(payload.get("sub"))

    except (jwt.InvalidTokenError, TypeError, ValueError):
        raise HTTPException(status_code=401, detail="Invalid or expired token")

    user = db.query(User).filter(User.id == user_id).first()

    if not user or not user.is_active:
        raise HTTPException(status_code=401, detail="User not found or inactive")

    return user


# ---------------- UPDATE PROFILE ----------------
@router.put("/profile", response_model=UserResponse)
def update_profile(
    data: UpdateProfileRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    clash = db.query(User).filter(
        User.id != current_user.id,
        or_(
            User.email == data.email,
            User.username == data.username
        )
    ).first()

    if clash:
        if clash.email == data.email:
            raise HTTPException(status_code=409, detail="Email already registered")

        raise HTTPException(status_code=409, detail="Username already taken")

    current_user.full_name = data.name
    current_user.username = data.username
    current_user.email = data.email

    db.commit()
    db.refresh(current_user)

    return current_user


# ---------------- RESET PASSWORD ----------------
class ResetPasswordRequest(BaseModel):
    email: str
    new_password: str = Field(min_length=8)
    confirm_password: str


@router.post("/reset-password")
def reset_password(data: ResetPasswordRequest, db: Session = Depends(get_db)):

    email = data.email.strip().lower()

    if data.new_password != data.confirm_password:
        raise HTTPException(status_code=400, detail="Passwords do not match")

    user = db.query(User).filter(func.lower(User.email) == email).first()

    if not user:
        raise HTTPException(status_code=404, detail="No account found with this email")

    if not user.is_active:
        raise HTTPException(status_code=403, detail="Account is inactive")

    user.hashed_password = hash_password(data.new_password)

    db.commit()

    return {"success": True, "message": "Password updated successfully"}