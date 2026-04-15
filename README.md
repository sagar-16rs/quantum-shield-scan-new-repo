# Quantum Shield Scanner

A full-stack cybersecurity scanning application with local database logging and PDF report generation.

## GitHub Repository

https://github.com/sagar-16rs/quantum-shield-scan-new-repo

## Project Overview

This repository contains a React + Vite frontend and a Node.js backend API for performing TLS and security scans against target domains. Scan results are saved locally in a SQLite database, and PDF reports are generated and stored in the project directory.

## Key Features

- Real-time scan execution through `/api/scan`
- Local scan history persistence using SQLite
- Local PDF report generation and storage
- Vite-powered React frontend with reporting UI
- Backend routes for scan log retrieval and report generation

## Prerequisites

- Node.js 18 or newer
- npm 10 or newer
- Git

## Installation

1. Clone the repository:

```bash
git clone https://github.com/sagar-16rs/quantum-shield-scan-new-repo.git
cd quantum-shield-scan-new-repo
```

2. Install dependencies:

```bash
npm install
```

## Running Locally

### Backend

The backend uses a local SQLite database and exposes API routes on `http://127.0.0.1:8081`.

```bash
npm run backend
```

This command compiles the backend TypeScript files into `.api-dist` and starts the Node.js server.

### Frontend

The frontend runs on `http://127.0.0.1:8080`.

```bash
npm run dev -- --host 127.0.0.1
```

Open your browser at `http://127.0.0.1:8080` after the server starts.

## Usage

1. Open the frontend in the browser.
2. Enter one or more target websites.
3. Run the scan.
4. Navigate to the Reporting page.
5. Generate a PDF report.

## Local Storage Paths

- SQLite database: `scan_logs/scans.db`
- Generated PDFs: `scan_logs/reports/`

These generated files are stored locally on the machine that runs the app. They are not included in the repository by default unless manually committed.

Example PDF file path:

```text
scan_logs/reports/Executive Summary Report_<scan_id>_<timestamp>.pdf
```

## API Endpoints

- `POST /api/scan` — execute a scan
- `POST /api/save-scan-log` — save scan data manually
- `GET /api/scan-logs` — list saved scan logs
- `GET /api/scan-logs/:id` — get a specific scan log
- `POST /api/generate-report` — generate and store a report PDF
- `GET /api/reports` — list generated reports

## Project Structure

- `api/` — backend API source files
- `src/` — React frontend source files
- `server.js` — local HTTP server wrapper for backend API modules
- `scan_logs/` — local storage for scan logs and PDF reports
- `README.md` — project documentation

## Notes

- The app uses a Vite proxy to forward `/api` requests from the frontend to the backend.
- Generated reports are stored locally and can be opened directly from the `scan_logs/reports` directory.
- If the frontend page does not load, ensure both backend and frontend servers are running.

## Contact

For issues or enhancements, use the repository issue tracker at the GitHub URL above.
