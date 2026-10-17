from fastapi import Depends, FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from . import models, schemas
from .auth import Account, AuthAuditEvent, router as auth_router
from .database import Base, engine, get_db

# Importing auth models above registers their tables before create_all.
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="AI-Powered Timetable Scheduler API",
    version="0.2.0",
    description="Timetable APIs plus registration, host approval, login checks, and audit logging.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:5174", "http://127.0.0.1:5174"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)


@app.get("/api/health")
def health():
    return {"status": "ok", "service": "timetable-scheduler-api"}


@app.get("/api/teachers", response_model=list[schemas.TeacherRead])
def list_teachers(db: Session = Depends(get_db)):
    return db.scalars(select(models.Teacher).order_by(models.Teacher.full_name)).all()


@app.post(
    "/api/teachers",
    response_model=schemas.TeacherRead,
    status_code=status.HTTP_201_CREATED,
)
def create_teacher(payload: schemas.TeacherCreate, db: Session = Depends(get_db)):
    teacher = models.Teacher(
        full_name=payload.full_name.strip(),
        email=str(payload.email).lower(),
        department=payload.department.strip(),
    )
    db.add(teacher)
    try:
        db.commit()
        db.refresh(teacher)
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A teacher with this email address already exists.",
        )
    return teacher
