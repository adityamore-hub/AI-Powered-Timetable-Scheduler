"""Authentication and approval workflow for the timetable scheduler.

Host-only review endpoints require X-Host-Admin-Token to match HOST_ADMIN_TOKEN.
Set HOST_ADMIN_TOKEN in the backend environment before running the API.
"""
from __future__ import annotations

import base64
import hashlib
import hmac
import json
import os
import secrets
import time
from datetime import datetime, timezone
from typing import Literal

from fastapi import APIRouter, Depends, Header, HTTPException, status
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy import DateTime, Integer, String, Text, select
from sqlalchemy.orm import Mapped, Session, mapped_column

from .database import Base, get_db

router = APIRouter(prefix="/api/auth", tags=["authentication and approvals"])
Role = Literal["hod", "coordinator", "faculty"]


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


class Account(Base):
    __tablename__ = "auth_accounts"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    full_name: Mapped[str] = mapped_column(String(120), nullable=False)
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True, nullable=False)
    mobile: Mapped[str] = mapped_column(String(30), nullable=False)
    department: Mapped[str] = mapped_column(String(120), nullable=False)
    role: Mapped[str] = mapped_column(String(20), nullable=False)
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)
    approval_status: Mapped[str] = mapped_column(String(20), nullable=False, default="pending")
    approved_by: Mapped[str | None] = mapped_column(String(255), nullable=True)
    approved_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    rejection_reason: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, default=utcnow)


class AuthAuditEvent(Base):
    __tablename__ = "auth_audit_events"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    account_id: Mapped[int | None] = mapped_column(Integer, nullable=True, index=True)
    email: Mapped[str] = mapped_column(String(255), nullable=False, index=True)
    event_type: Mapped[str] = mapped_column(String(40), nullable=False)
    actor: Mapped[str] = mapped_column(String(255), nullable=False)
    details: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, default=utcnow)


class RegisterRequest(BaseModel):
    full_name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    mobile: str = Field(min_length=10, max_length=30)
    department: str = Field(min_length=2, max_length=120)
    role: Role
    password: str = Field(min_length=8, max_length=128)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)
    role: Role


class ReviewRequest(BaseModel):
    reason: str | None = Field(default=None, max_length=1000)


def _token_secret() -> bytes:
    # Configure AUTH_TOKEN_SECRET to a long random value for anything beyond local development.
    secret = os.getenv("AUTH_TOKEN_SECRET") or os.getenv("HOST_ADMIN_TOKEN") or "local-development-only-change-this-secret"
    return secret.encode("utf-8")

def create_access_token(account: Account) -> str:
    payload = {
        "sub": account.id,
        "role": account.role,
        "department": account.department,
        "email": account.email,
        "exp": int(time.time()) + 8 * 60 * 60,
    }
    body = base64.urlsafe_b64encode(json.dumps(payload, separators=(",", ":")).encode()).rstrip(b"=")
    signature = hmac.new(_token_secret(), body, hashlib.sha256).digest()
    sig = base64.urlsafe_b64encode(signature).rstrip(b"=")
    return body.decode() + "." + sig.decode()

def require_hod(authorization: str | None = Header(default=None), db: Session = Depends(get_db)) -> Account:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Please log in as an approved HOD to manage department requests.")
    token = authorization[7:].strip()
    try:
        body_text, signature_text = token.split(".", 1)
        body = body_text.encode()
        supplied_sig = base64.urlsafe_b64decode(signature_text + "=" * (-len(signature_text) % 4))
        expected_sig = hmac.new(_token_secret(), body, hashlib.sha256).digest()
        if not hmac.compare_digest(supplied_sig, expected_sig):
            raise ValueError("bad signature")
        payload = json.loads(base64.urlsafe_b64decode(body_text + "=" * (-len(body_text) % 4)))
        if int(payload.get("exp", 0)) < int(time.time()):
            raise ValueError("expired")
    except (ValueError, TypeError, json.JSONDecodeError, UnicodeDecodeError):
        raise HTTPException(status_code=401, detail="Your login session is invalid or expired. Please log in again.")
    account = db.get(Account, int(payload.get("sub", 0)))
    if not account or account.role != "hod" or account.approval_status != "approved":
        raise HTTPException(status_code=403, detail="Only an approved HOD can manage department requests.")
    if payload.get("role") != account.role or payload.get("department") != account.department:
        raise HTTPException(status_code=401, detail="Your login session no longer matches your account. Please log in again.")
    return account


def hash_password(password: str) -> str:
    salt = secrets.token_bytes(16)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, 310_000)
    return f"pbkdf2_sha256$310000${salt.hex()}${digest.hex()}"


def verify_password(password: str, stored: str) -> bool:
    try:
        algorithm, iterations, salt_hex, digest_hex = stored.split("$")
        if algorithm != "pbkdf2_sha256":
            return False
        actual = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), bytes.fromhex(salt_hex), int(iterations))
        return hmac.compare_digest(actual.hex(), digest_hex)
    except (ValueError, TypeError):
        return False


def audit(db: Session, email: str, event_type: str, actor: str, account_id: int | None = None, details: str | None = None) -> None:
    db.add(AuthAuditEvent(account_id=account_id, email=email.lower(), event_type=event_type, actor=actor, details=details))


def require_host(x_host_admin_token: str | None = Header(default=None)) -> str:
    configured = os.getenv("HOST_ADMIN_TOKEN", "")
    if not configured:
        raise HTTPException(status_code=503, detail="Host approval is not configured. Set HOST_ADMIN_TOKEN on the backend first.")
    if not x_host_admin_token or not hmac.compare_digest(x_host_admin_token, configured):
        raise HTTPException(status_code=403, detail="Only the authorized system host can review registration requests.")
    return "system-host"


@router.post("/register", status_code=status.HTTP_201_CREATED)
def register(payload: RegisterRequest, db: Session = Depends(get_db)):
    email = str(payload.email).lower()
    existing = db.scalar(select(Account).where(Account.email == email))
    if existing:
        raise HTTPException(status_code=409, detail="An account with this email already exists.")
    account = Account(
        full_name=payload.full_name.strip(), email=email, mobile=payload.mobile.strip(),
        department=payload.department.strip(), role=payload.role,
        password_hash=hash_password(payload.password), approval_status="pending",
    )
    db.add(account)
    db.flush()
    audit(db, email, "registration_submitted", "applicant", account.id, f"role={payload.role}; approval_status=pending")
    if payload.role == "hod":
        audit(db, email, "host_approval_requested", "system", account.id, "HOD registration requires system-host approval")
    db.commit()
    return {"message": "HOD request sent to the system host. You cannot log in until it is approved." if payload.role == "hod" else "Registration submitted. Your account is pending approval; you cannot log in until approved.", "approval_status": "pending", "role": payload.role}


@router.post("/login")
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    email = str(payload.email).lower()
    account = db.scalar(select(Account).where(Account.email == email))
    # Keep failure messages generic to avoid revealing whether an email exists.
    if not account or not verify_password(payload.password, account.password_hash) or account.role != payload.role:
        audit(db, email, "login_failed", "user", account.id if account else None, "Invalid credentials or role")
        db.commit()
        raise HTTPException(status_code=401, detail="Invalid email, password, or selected role.")
    if account.approval_status != "approved":
        audit(db, email, "login_blocked_pending_or_rejected", "user", account.id, f"approval_status={account.approval_status}")
        db.commit()
        if account.approval_status == "rejected":
            raise HTTPException(status_code=403, detail="Your registration request was rejected. Contact the system host or authorized reviewer.")
        raise HTTPException(status_code=403, detail="Your registration is awaiting approval. You cannot log in until it is approved.")
    audit(db, email, "login_success", "user", account.id, f"role={account.role}")
    db.commit()
    # This endpoint confirms credentials/approval. Production dashboard access should add signed session/JWT tokens.
    return {"message": "Login verified.", "user_id": account.id, "full_name": account.full_name, "role": account.role, "department": account.department, "access_token": create_access_token(account), "token_type": "bearer"}


@router.get("/hod/pending")
def hod_pending(hod: Account = Depends(require_hod), db: Session = Depends(get_db)):
    rows = db.scalars(
        select(Account).where(
            Account.department == hod.department,
            Account.role.in_(["coordinator", "faculty"]),
            Account.approval_status == "pending",
        ).order_by(Account.created_at)
    ).all()
    return [{"id": row.id, "full_name": row.full_name, "email": row.email, "mobile": row.mobile, "department": row.department, "role": row.role, "created_at": row.created_at.isoformat()} for row in rows]

@router.get("/hod/members")
def hod_department_members(hod: Account = Depends(require_hod), db: Session = Depends(get_db)):
    """Return approved members in the authenticated HOD's department only."""
    rows = db.scalars(
        select(Account).where(
            Account.department == hod.department,
            Account.role.in_(["hod", "coordinator", "faculty"]),
            Account.approval_status == "approved",
        ).order_by(Account.role, Account.full_name)
    ).all()
    return [{
        "id": row.id,
        "full_name": row.full_name,
        "email": row.email,
        "mobile": row.mobile,
        "department": row.department,
        "role": row.role,
        "created_at": row.created_at.isoformat(),
    } for row in rows]


@router.post("/hod/{account_id}/approve")
def hod_approve(account_id: int, hod: Account = Depends(require_hod), db: Session = Depends(get_db)):
    account = db.get(Account, account_id)
    if not account:
        raise HTTPException(status_code=404, detail="Registration request not found.")
    if account.role not in ("coordinator", "faculty"):
        raise HTTPException(status_code=403, detail="HODs can approve Academic Coordinator and Faculty accounts only.")
    if account.department != hod.department:
        raise HTTPException(status_code=403, detail="You can only review requests from your own department.")
    if account.approval_status != "pending":
        raise HTTPException(status_code=409, detail=f"This request is already {account.approval_status}.")
    account.approval_status = "approved"
    account.approved_by = f"hod:{hod.id}:{hod.email}"
    account.approved_at = utcnow()
    account.rejection_reason = None
    audit(db, account.email, "registration_approved", hod.email, account.id, f"role={account.role}; department={account.department}")
    db.commit()
    return {"message": "Account approved. The user can now log in.", "account_id": account.id, "approval_status": account.approval_status}

@router.post("/hod/{account_id}/reject")
def hod_reject(account_id: int, payload: ReviewRequest, hod: Account = Depends(require_hod), db: Session = Depends(get_db)):
    account = db.get(Account, account_id)
    if not account:
        raise HTTPException(status_code=404, detail="Registration request not found.")
    if account.role not in ("coordinator", "faculty"):
        raise HTTPException(status_code=403, detail="HODs can reject Academic Coordinator and Faculty accounts only.")
    if account.department != hod.department:
        raise HTTPException(status_code=403, detail="You can only review requests from your own department.")
    if account.approval_status != "pending":
        raise HTTPException(status_code=409, detail=f"This request is already {account.approval_status}.")
    account.approval_status = "rejected"
    account.approved_by = f"hod:{hod.id}:{hod.email}"
    account.approved_at = utcnow()
    account.rejection_reason = (payload.reason or "").strip() or None
    audit(db, account.email, "registration_rejected", hod.email, account.id, account.rejection_reason)
    db.commit()
    return {"message": "Registration request rejected.", "account_id": account.id, "approval_status": account.approval_status}


@router.get("/host/pending")
def list_pending(_host: str = Depends(require_host), db: Session = Depends(get_db)):
    rows = db.scalars(select(Account).where(Account.approval_status == "pending", Account.role == "hod").order_by(Account.created_at)).all()
    return [{"id": row.id, "full_name": row.full_name, "email": row.email, "department": row.department, "role": row.role, "created_at": row.created_at.isoformat()} for row in rows]


@router.post("/host/{account_id}/approve")
def approve(account_id: int, _host: str = Depends(require_host), db: Session = Depends(get_db)):
    account = db.get(Account, account_id)
    if not account:
        raise HTTPException(status_code=404, detail="Registration request not found.")
    if account.role != "hod":
        raise HTTPException(status_code=403, detail="The system host can approve HOD registrations only. AC and Faculty requests must be reviewed by their department HOD.")
    if account.approval_status != "pending":
        raise HTTPException(status_code=409, detail=f"This request is already {account.approval_status}.")
    account.approval_status = "approved"
    account.approved_by = "system-host"
    account.approved_at = utcnow()
    account.rejection_reason = None
    audit(db, account.email, "registration_approved", "system-host", account.id, f"role={account.role}")
    db.commit()
    return {"message": "Account approved. The user can now log in.", "account_id": account.id, "approval_status": account.approval_status, "approved_at": account.approved_at.isoformat()}


@router.post("/host/{account_id}/reject")
def reject(account_id: int, payload: ReviewRequest, _host: str = Depends(require_host), db: Session = Depends(get_db)):
    account = db.get(Account, account_id)
    if not account:
        raise HTTPException(status_code=404, detail="Registration request not found.")
    if account.role != "hod":
        raise HTTPException(status_code=403, detail="The system host can reject HOD registrations only. AC and Faculty requests must be reviewed by their department HOD.")
    if account.approval_status != "pending":
        raise HTTPException(status_code=409, detail=f"This request is already {account.approval_status}.")
    account.approval_status = "rejected"
    account.approved_by = "system-host"
    account.approved_at = utcnow()
    account.rejection_reason = (payload.reason or "").strip() or None
    audit(db, account.email, "registration_rejected", "system-host", account.id, account.rejection_reason)
    db.commit()
    return {"message": "Registration request rejected.", "account_id": account.id, "approval_status": account.approval_status}


@router.get("/host/audit")
def list_audit(_host: str = Depends(require_host), db: Session = Depends(get_db), limit: int = 100):
    limit = max(1, min(limit, 500))
    rows = db.scalars(select(AuthAuditEvent).order_by(AuthAuditEvent.created_at.desc()).limit(limit)).all()
    return [{"id": row.id, "account_id": row.account_id, "email": row.email, "event_type": row.event_type, "actor": row.actor, "details": row.details, "created_at": row.created_at.isoformat()} for row in rows]
