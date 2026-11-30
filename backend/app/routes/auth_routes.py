
from datetime import datetime, timezone

from fastapi import APIRouter, HTTPException, status, Depends
from fastapi.security import OAuth2PasswordRequestForm

from app.database.connection import db
from app.models.user import UserRegister, UserResponse, TokenResponse, UserRole
from app.utils.security import hash_password, verify_password, create_access_token
from app.dependencies.auth import get_current_user

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/register", response_model=UserResponse)
def register_user(user: UserRegister):

    existing_user = db.users.find_one({"email": user.email.lower()})

    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email is already registered"
        )

    user_data = {
        "name": user.name,
        "email": user.email.lower(),
        "password": hash_password(user.password),
        "role": UserRole.TEAM_MEMBER.value,
        "created_at": datetime.now(timezone.utc)
    }

    result = db.users.insert_one(user_data)

    return {
        "id": str(result.inserted_id),
        "name": user.name,
        "email": user.email.lower(),
        "role": UserRole.TEAM_MEMBER.value
    }


@router.post("/login", response_model=TokenResponse)
def login_user(form_data: OAuth2PasswordRequestForm = Depends()):

    user = db.users.find_one({"email": form_data.username.lower()})

    if not user or not verify_password(
        form_data.password, user["password"]
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"}
        )

    access_token = create_access_token(
        data={"sub": str(user["_id"])}
    )

    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": {
            "id": str(user["_id"]),
            "name": user["name"],
            "email": user["email"],
            "role": user["role"]
        }
    }


@router.get("/me", response_model=UserResponse)
def get_my_profile(current_user=Depends(get_current_user)):

    return {
        "id": str(current_user["_id"]),
        "name": current_user["name"],
        "email": current_user["email"],
        "role": current_user["role"]
    }
