# AI-Powered Timetable Scheduler System — Starter

This is the first runnable milestone: React + TypeScript frontend, FastAPI backend, SQLAlchemy database layer, and a simple Teacher master-data screen.

For the easiest first run, it uses SQLite automatically. The database layer is configured through `DATABASE_URL`, so it can be switched to PostgreSQL later without rewriting the app.

## Prerequisites

Install:
- Python 3.11 or newer
- Node.js LTS (includes npm)
- Visual Studio Code

## 1. Open the project

Extract this ZIP, then in VS Code choose **File → Open Folder** and select `ai_timetable_scheduler_starter`.

Open a VS Code terminal: **Terminal → New Terminal**.

## 2. Start the backend (Windows PowerShell)

```powershell
cd backend
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
uvicorn app.main:app --reload
```

If PowerShell blocks activation, run this in that terminal and retry activation:
```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
```

If `py` is not recognized, install Python from https://www.python.org/downloads/ and enable **Add python.exe to PATH** during installation.

The backend runs at `http://127.0.0.1:8000`.
Interactive API documentation: `http://127.0.0.1:8000/docs`.

Keep this terminal running.

## 3. Start the frontend

Open a **second** VS Code terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open the URL printed by Vite, usually `http://localhost:5173`.

## macOS/Linux note

From the project root, backend setup is usually:
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Use a second terminal for the frontend:
```bash
cd frontend
npm install
npm run dev
```

## What works in this starter

- FastAPI backend and health endpoint
- Create and list teachers
- SQLite database created automatically in `backend/timetable.db`
- Frontend form that sends teacher records to the backend
- CORS configured for local Vite development

## Switch to PostgreSQL later

After PostgreSQL is installed and a database/user are created, set `DATABASE_URL` before starting the backend. Example PowerShell command:

```powershell
$env:DATABASE_URL="postgresql+psycopg://timetable_app:YOUR_PASSWORD@localhost:5432/timetable_db"
uvicorn app.main:app --reload
```

Install the PostgreSQL driver in the active backend virtual environment:
```powershell
pip install "psycopg[binary]"
```

Do not commit real passwords to Git. For a shared/production deployment, use environment variables or a secret manager and add database migrations (Alembic) before changing deployed schemas.

## Important

This is the foundation, not the full timetable generator yet. Next milestones are departments/programs/semesters/divisions, subjects and teacher assignments, rooms/labs, availability, constraint validation, and then the OR-Tools scheduler.
