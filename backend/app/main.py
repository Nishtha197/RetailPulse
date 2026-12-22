import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .database import engine, Base
from .routes import dashboard, sales, products, customers, orders, upload, insights

# Initialize SQLite database schema
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="RetailPulse – E-commerce Intelligence & Analytics Platform API",
    description="High-performance backend API powering the RetailPulse e-commerce analytics platform.",
    version="1.0.0"
)

# CORS configuration allowing local frontend development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register route modules
app.include_router(dashboard.router)
app.include_router(sales.router)
app.include_router(products.router)
app.include_router(customers.router)
app.include_router(orders.router)
app.include_router(upload.router)
app.include_router(insights.router)

@app.get("/api/health", tags=["Health"])
def health_check():
    return {
        "status": "healthy",
        "service": "RetailPulse Analytics API",
        "version": "1.0.0"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="127.0.0.1", port=8000, reload=True)
