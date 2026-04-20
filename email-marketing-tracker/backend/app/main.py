"""
FastAPI application entry point.
Sets up CORS, includes all routers, and creates database tables on startup.
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .database import engine, Base

# Import all models so they register with Base.metadata
from .models import user, campaign, email_log, tracking_event

# Import route modules
from .routes import auth, campaigns, tracking, analytics

# Create FastAPI app
app = FastAPI(
    title="Email Marketing Tracker API",
    description="A full-stack email marketing campaign management and analytics platform.",
    version="1.0.0",
)

# CORS middleware — allow frontend dev server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def on_startup():
    """Create all database tables on application startup."""
    Base.metadata.create_all(bind=engine)


@app.get("/", tags=["Health"])
def health_check():
    """Root endpoint for health checking."""
    return {"status": "ok", "message": "Email Marketing Tracker API is running"}


# Register routers
app.include_router(auth.router)
app.include_router(campaigns.router)
app.include_router(tracking.router)
app.include_router(analytics.router)
