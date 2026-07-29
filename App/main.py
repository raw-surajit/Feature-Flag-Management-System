from fastapi import FastAPI
from sqlalchemy import text
from App.Database.session import engine

import App.Models  # Ensures models are registered with Base

app = FastAPI(
    title="Feature Flag Management System",
    version="1.0.0"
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