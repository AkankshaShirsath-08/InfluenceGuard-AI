
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routes.auth import router as auth_router
from app.routes.prediction import router as prediction_router
from app.routes.reports import router as reports_router
from app.routes.engagement import router as engagement_router
from app.routes.network import router as network_router


app = FastAPI(
    title="InfluenceGuard AI API",
    description="AI-powered social media account classification",
    version="1.0.0"
)


# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://192.168.1.28:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5174",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Register API Routers
app.include_router(auth_router)
app.include_router(prediction_router)
app.include_router(reports_router)
app.include_router(engagement_router)
app.include_router(network_router)


# Home API
@app.get("/")
def home():
    return {
        "success": True,
        "message": "InfluenceGuard AI Backend is running!"
    }


# Health Check API
@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "InfluenceGuard AI"
    }
