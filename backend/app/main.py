
import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.products import router as products_router
from app.api.orders import router as orders_router
from app.api.payments import router as payments_router


app = FastAPI(
    title="AUREL Storefront API",
    description="Backend API for the AUREL premium audio storefront.",
    version="1.0.0",
)

allowed_origins = os.getenv(
    "FRONTEND_URLS",
    "http://localhost:5173,http://127.0.0.1:5173",
).split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in allowed_origins],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/", tags=["Health"])
def health_check():
    return {
        "status": "healthy",
        "message": "AUREL API is running",
    }


app.include_router(products_router)
app.include_router(orders_router)
app.include_router(payments_router)
