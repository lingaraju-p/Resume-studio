# ResumeStudio: Online Resume Builder & Portfolio

A web app where you fill in a form, see your resume update live, pick a template, and download it as a PDF. Your resume also becomes a portfolio page.

This is a **DevOps Mini Project** (5th Semester, SNPSU). It focuses on version control, testing, containerization, CI/CD, and deployment.

**Live demo:** [ https://resume-builder-docker-ddu3.onrender.com ]

---

## Features

- Live preview that updates as you type
- Three templates: Modern, Classic, and Minimal
- Custom accent color
- Auto-save in the browser (no login, no database)
- Import and export your resume as JSON
- Download as PDF using the browser's print dialog
- Portfolio page at `/portfolio`
- Health check endpoint at `/health`

## Tech Stack

| Area | Tools |
|---|---|
| Backend | Python, Flask, Gunicorn |
| Frontend | HTML, CSS, JavaScript |
| Testing | pytest, flake8, ESLint |
| Containerization | Docker |
| Version control | Git, GitHub |
| Deployment | Render |
| Planned | GitHub Actions (CI/CD pipeline) |

## Project Structure

```
resume-builder/
├── app.py                  # Flask routes
├── Dockerfile              # Container build instructions
├── .dockerignore
├── requirements.txt        # Runtime packages
├── requirements-dev.txt    # Runtime + testing packages
├── package.json            # Node tooling (ESLint)
├── eslint.config.mjs
├── pytest.ini
├── .flake8
├── templates/
│   ├── base.html           # Shared layout
│   ├── index.html          # Resume builder page
│   └── portfolio.html      # Portfolio page
├── static/
│   ├── css/style.css       # Styles, templates, print rules
│   └── js/
│       ├── common.js       # Shared helpers
│       ├── builder.js      # Form, live preview, import/export
│       └── portfolio.js    # Builds the portfolio page
└── tests/
    └── test_app.py         # Route tests
```

## How It Works

Flask only serves the pages. All resume logic runs in the browser, and the data is saved in `localStorage`. Because there is no database, each browser keeps its own resume. Use **Export JSON** to move your data to another device.

## Run Locally

**Requirements:** Python 3.11 or newer, Node.js 18 or newer, and Git.

```bash
# 1. Clone the repository
git clone https://github.com/Harshanaik7/resume-builder.git
cd resume-builder

# 2. Create and activate a virtual environment
python3 -m venv venv
source venv/bin/activate          # Mac / Linux
# .\venv\Scripts\Activate.ps1     # Windows (PowerShell)

# 3. Install Python packages
pip install -r requirements-dev.txt

# 4. Run the app
python app.py
```

Open http://127.0.0.1:8000 in your browser.

## Run with Docker

```bash
docker build -t resume-builder:1.0 .
docker run -d -p 8000:8000 --name resume-app resume-builder:1.0
```

Open http://127.0.0.1:8000, then stop the container with `docker stop resume-app && docker rm resume-app`.

## Tests and Code Checks

```bash
python -m pytest -v          # route tests
python -m flake8 .           # Python style check
npm install && npx eslint static/js   # JavaScript check
```

## Endpoints

| Route | Purpose |
|---|---|
| `/` | Resume builder |
| `/portfolio` | Portfolio page built from the saved resume |
| `/health` | Returns `{"status": "ok"}` for monitoring |

## DevOps Workflow

1. **Git and GitHub:** Feature branches, pull requests, and clear commit messages (`feat:`, `fix:`, `docs:`, `build:`).
2. **Testing and quality:** pytest, flake8, and ESLint.
3. **Containerization:** The Dockerfile packages the app with Gunicorn and runs it as a non-root user.
4. **Deployment:** Render builds from the repository and redeploys on every push to `main`.
5. **Planned:** A GitHub Actions workflow to run the checks and build the image on every push.

## Team

| Name | Role |
|---|---|
| HARSHA VARDHANA H | Repository and Git lead |
| HARSHA HN | Backend developer |
| GOKUL RAM DG | Frontend developer |
| HARDIK V ADAGOORU | CI/CD engineer |
| HARSHA M NAIK | Docker and deployment engineer |

## Academic Note

Submitted as part of the DevOps Mini Project, 5th Semester, SNPSU.
