# AI-Powered Timetable Scheduler — Dashboard UI Upgrade

This update preserves the existing public homepage, login/registration page, FastAPI backend, and SQLite database. It adds independent dashboard routes for Faculty/Staff, HOD, and Academic Coordinator and refreshes the Host Admin app's global styles.

## Dashboard routes (standalone UI previews)
Start the main frontend and open any of these paths directly:

- `/dashboard/faculty` — Faculty / Staff dashboard
- `/dashboard/hod` — HOD dashboard
- `/dashboard/coordinator` — Academic Coordinator dashboard

These routes are intentionally **not connected to login redirects or to each other**. Dashboard figures and timetable rows are sample UI data. Sidebar sections, checklist toggles, search filtering, notification messages, and profile popover are interactive, but they do not write to the database.

The existing `/` public homepage and `/login` page are preserved. Existing Host Admin app remains a separate application in `host_admin_page/host-admin-app`.

## Run the main frontend
Open PowerShell in the `frontend` directory:

```powershell
npm install
npm run dev -- --host 127.0.0.1 --port 5173 --strictPort
```

Open the URL printed by Vite (usually `http://127.0.0.1:5173/`).

## Run the separate Host Admin app
Open a second terminal:

```powershell
cd host_admin_page/host-admin-app
npm install
npm run dev -- --host 127.0.0.1 --port 5174 --strictPort
```

Open `http://127.0.0.1:5174/`.

If Vite says the port is already in use, stop the other Vite process with Ctrl+C or choose another port. Keep the terminal open while using the app.

## Current scope and safety notes
- The four dashboards/portals remain separate; no login redirect flow was added.
- Host Admin's existing token-based API connection has been preserved. It still requires the backend and `HOST_ADMIN_TOKEN` to be configured to load real approval/audit data.
- The new role dashboards are UI-only previews with sample data. Access-granting workflows are not implemented by these screens.
- No timetable generation, RAG pipeline, or new database migrations were introduced.
- Do not deploy the development token flow to production. Before deployment, implement real Host Admin authentication and server-enforced role permissions, with credentials stored only on the server.
