from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from App.Database.session import SessionLocal

from App.Models.admin_user import AdminUser

from App.Schemas.auth import (
    RegisterRequest,
    LoginRequest
)

from App.Services.password_service import (
    hash_password,
    verify_password
)

from App.Services.auth_service import create_access_token

router = APIRouter()


def get_db():

    db = SessionLocal()

    try:
        yield db

    finally:
        db.close()


@router.post("/auth/register")
def register_admin(
    request: RegisterRequest,
    db: Session = Depends(get_db)
):

    existing_username = (
        db.query(AdminUser)
        .filter(
            AdminUser.username == request.username
        )
        .first()
    )

    if existing_username:

        raise HTTPException(
            status_code=400,
            detail="Username already exists"
        )


    existing_email = (
        db.query(AdminUser)
        .filter(
            AdminUser.email == request.email
        )
        .first()
    )

    if existing_email:

        raise HTTPException(
            status_code=400,
            detail="Email already exists"
        )


    password_hash = hash_password(
        request.password
    )


    admin_user = AdminUser(

        id=str(uuid4()),

        username=request.username,

        email=request.email,

        password_hash=password_hash,

        role="admin",

        is_active=True

    )


    db.add(admin_user)

    db.commit()

    db.refresh(admin_user)


    return {

        "success": True,

        "message": "Admin user registered successfully",

        "user": {

            "id": admin_user.id,

            "username": admin_user.username,

            "email": admin_user.email,

            "role": admin_user.role

        }

    }

@router.post("/auth/login")
def login_admin(
    request: LoginRequest,
    db: Session = Depends(get_db)
):

    admin_user = (
        db.query(AdminUser)
        .filter(
            AdminUser.username == request.username
        )
        .first()
    )

    if not admin_user:

        raise HTTPException(
            status_code=401,
            detail="Invalid username or password"
        )


    if not admin_user.is_active:

        raise HTTPException(
            status_code=403,
            detail="User account is inactive"
        )


    password_valid = verify_password(
        request.password,
        admin_user.password_hash
    )


    if not password_valid:

        raise HTTPException(
            status_code=401,
            detail="Invalid username or password"
        )


    access_token = create_access_token(
        user_id=admin_user.id,
        username=admin_user.username,
        role=admin_user.role
    )


    return {

        "success": True,

        "message": "Login successful",

        "access_token": access_token,

        "token_type": "bearer",

        "user": {

            "id": admin_user.id,

            "username": admin_user.username,

            "email": admin_user.email,

            "role": admin_user.role

        }

    }