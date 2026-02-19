# AI-Powered Test Automation Agent

Generate structured test cases and Playwright scripts from a natural-language prompt, then download the artifacts from a simple web UI.

This project combines:
- crewAI multi-agent orchestration (exploration, test-case writing, script generation, execution and fix),
- FastAPI backend APIs + SSE log streaming,
- React + Vite frontend,
- Playwright + Playwright MCP for browser automation.

---

## What it does

Given:
- application URL
- test name
- test description

the app runs this flow:
1. Explores the target app using Playwright MCP.
2. Generates structured test cases.
3. Lets you select exactly which test cases to automate.
4. Generates a Playwright TypeScript spec for selected test cases.
5. Executes tests and, on failure, attempts up to 3 automated fixes before producing run artifacts.
6. Provides artifact downloads (report, script, test cases, exploration data).

---

## Key UI behavior

- **Two-step generation flow**
  - Step 1: Generate test cases.
  - Step 2: Select cases and generate script for selected cases only.
- **Status-first run screen**
  - Clear progress messaging by default.
  - Optional technical logs panel (toggle).
- **Run downloads**
  - Test cases (Markdown)
  - Test cases (JSON)
  - Playwright script
  - Exploration data (JSON)
  - AI run report

---

## Tech stack

- Agent orchestration: crewAI
- LLM provider: OpenAI (configured via `.env`)
- Automation: Playwright + Playwright MCP
- Backend: FastAPI, Uvicorn, SSE
- Frontend: React 18, TypeScript, Vite, Tailwind CSS
- Dependency/tooling: npm + Python venv/uv

---

## Repository structure

```text
.
├── backend/              # FastAPI server and APIs
├── frontend/             # React UI
├── test_agent/           # crewAI agents/tasks and entrypoint
├── tests/                # generated and manual Playwright specs
├── output/               # generated run artifacts (reports, testcases, exploration)
├── data/
├── playwright.config.ts
├── pyproject.toml
└── package.json
```

---

## Prerequisites

- Python `>=3.10,<3.14`
- Node.js `>=18`
- npm
- OpenAI API key
- Optional (Linux headless/codegen): `xvfb`

---

## Quick start

### 1) Clone

```bash
git clone https://github.com/BNKavyashree/Test_Generator_Agent.git
cd Test_Generator_Agent
```

### 2) Create virtual environment

Linux/macOS:
```bash
python3 -m venv .venv
source .venv/bin/activate
```

Windows (PowerShell):
```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
```

### 3) Install dependencies

```bash
pip install uv
npm run setup
crewai install
```

### 4) Configure environment

Create `.env` in the repository root:

```env
OPENAI_API_KEY=your_openai_api_key_here
MODEL=gpt-4o
# Optional:
# BASE_URL=http://localhost:3000
```

### 5) Start backend and frontend

Terminal 1:
```bash
npm run dev:backend
```

Terminal 2:
```bash
npm run dev:frontend
```

- Frontend: typically `http://localhost:5173`
- Backend: `http://localhost:8001`

---

## CLI usage (without UI)

```bash
crewai run
```

or

```bash
python -m test_agent.main
```

---

## Playwright commands

Run all tests:

```bash
npm run playwright:test
```

Run one test:

Linux/macOS:
```bash
npm run playwright:test -- tests/login.spec.ts
```

Windows:
```powershell
npm run playwright:test -- tests\login.spec.ts
```

---

## API overview

### Run orchestration
- `POST /api/run` — start full run from prompt
- `GET /api/stream/{run_id}` — stream run logs (SSE)
- `GET /api/report` — latest run report
- `GET /api/artifacts` — list root-level output files

### Selected-case workflow
- `GET /api/tests/{name}/scenarios` — generate/fetch scenarios for a test
- `POST /api/tests/{name}/run-many` — generate script/run using selected scenarios only

### Artifact downloads
- `GET /api/tests/{name}/artifacts` — artifact URLs for a test
- `GET /api/tests/{name}/download` — Playwright spec download
- `GET /api/tests/{name}/testcases-md` — test cases as Markdown
- `GET /api/tests/{name}/testcases-json` — test cases as JSON
- `GET /api/exploration-data` — latest exploration data JSON
- `GET /outputs/{file_path}` — download output file by path

### Utility
- `POST /api/run-test` — run existing Playwright spec
- `POST /api/tests/{name}/codegen` — launch Playwright codegen
- `GET /api/diagnostics/codegen` — codegen diagnostics

---

## Output artifacts

Typical generated locations:
- `output/final_report.md`
- `output/reports/`
- `output/Testcases/`
- `output/exploration_data.json`
- `tests/*.spec.ts`

---

## Troubleshooting

- `CrewAI CLI not found`
  - Activate `.venv`
  - Install with `pip install crewai` or `crewai install`
- Playwright browser missing
  - `npx playwright install chromium`
- Linux display/codegen issues
  - Run in desktop session or install `xvfb`
- API key/auth errors
  - Verify `.env`, then restart backend

---

## Notes

- Agent/task configs:
  - `test_agent/config/agents.yaml`
  - `test_agent/config/tasks.yaml`

---

## Support

- crewAI docs: https://docs.crewai.com
