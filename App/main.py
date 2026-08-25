from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from App.Database.session import engine
from App.Api.flag_routes import router
from App.Api.auth_routes import router as auth_router

import App.Models  # Ensures models are registered with Base

app = FastAPI(
    title="Feature Flag Management System",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

@app.get("/")
def home():
    try:
        # Test database connectivity
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))

        return {
            "status": "success",
            "message": "Welcome to the Feature Flag Management System",
            "database": "Connected successfully"
        }

    except Exception as e:
        return {
            "status": "error",
            "message": "Database connection failed",
            "error": str(e)
        }

app.include_router(router)
app.include_router(auth_router)