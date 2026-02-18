# AI-Powered Test Automation Agent

Generate test cases and runnable Playwright scripts from a natural-language prompt, execute them, and review reports in a simple web UI.

This project combines:
- a **crewAI multi-agent pipeline** for exploration, test-case generation, script generation, and execution/fixing,
- a **FastAPI backend** to trigger runs and stream logs,
- a **React + Vite frontend** to run and download artifacts,
- **Playwright** for browser automation and test execution.

---

## What this project does

Given:
- application URL
- test name
- test description

the system:
1. explores the app (via Playwright MCP),
2. creates structured test cases,
3. generates a Playwright TypeScript spec,
4. executes and attempts fixes (if needed),
5. produces downloadable outputs (report, script, test-cases markdown).

---

## Tech stack

- **Agent orchestration:** crewAI
- **LLM provider:** OpenAI (configured via `.env`)
- **Automation:** Playwright + Playwright MCP
- **Backend:** FastAPI, Uvicorn, SSE (server-sent events)
- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS
- **Package/dependency mgmt:** npm + uv

---

## Repository structure

```text
.
├── backend/              # FastAPI server (run orchestration + API)
├── frontend/             # React UI
├── test_agent/           # crewAI agents/tasks and entrypoint
├── tests/                # generated and manual Playwright specs
├── output/               # generated reports and test case files
├── data/                 # lightweight metadata/index files
├── playwright.config.ts
├── pyproject.toml
└── package.json
```

---

## Prerequisites

- Python `>=3.10,<3.14`
- Node.js `>=18`
- npm
- `uv` (recommended for Python dependencies)
- OpenAI API key
- Optional on Linux headless environments: `xvfb`

If your app-under-test runs in Docker, start Docker before running tests.

---

## Quick start (full app: backend + frontend)

### 1) Clone and enter project

```bash
git clone https://github.com/BNKavyashree/Test_Generator_Agent.git
cd Test_Generator_Agent
```

### 2) Create and activate Python virtual environment

**Linux/macOS**
```bash
python3 -m venv .venv
source .venv/bin/activate
```

**Windows (PowerShell)**
```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
```

### 3) Install dependencies

```bash
pip install uv
npm run setup
```

```bash
crewai install
```

Alternative (without `uv`):

```bash
pip install -r backend/requirements.txt
npm run setup
```

`npm run setup` will:
- install root npm dependencies,
- install Playwright Chromium,
- install frontend dependencies.

### 4) Configure environment variables

Create `.env` in the project root:

```env
OPENAI_API_KEY=your_openai_api_key_here
MODEL=gpt-4o
# Optional for direct Playwright runs:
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

Frontend starts on Vite default URL (typically `http://localhost:5173`).
Backend runs on `http://localhost:8001`.

---

## Run the crew from CLI (without UI)

```bash
crewai run
```

Or use the Python entrypoint:

```bash
python -m test_agent.main
```

---

## Playwright test commands

Run all tests:

```bash
npm run playwright:test
```

Run one test:

**Linux/macOS**
```bash
npm run playwright:test -- tests/login.spec.ts
```

**Windows**
```powershell
npm run playwright:test -- tests\login.spec.ts
```

---

## API overview (backend)

Core endpoints:
- `POST /api/run` — start a crew run
- `GET /api/stream/{run_id}` — stream live logs (SSE)
- `GET /api/report` — latest markdown report
- `GET /api/tests/{name}/artifacts` — download links for script/test-cases
- `POST /api/run-test` — execute an existing Playwright spec
- `POST /api/tests/{name}/codegen` — run Playwright codegen flow

---

## Output artifacts

Generated files are saved in:
- `output/final_report.md`
- `output/reports/`
- `output/Testcases/`
- `tests/*.spec.ts`

---

## Troubleshooting

- **`CrewAI CLI not found`**: activate your `.venv` and run `uv sync`.
- **Playwright browser missing**: run `npx playwright install chromium`.
- **Linux display/codegen issues**: use desktop session or install `xvfb`.
- **API key errors**: verify `.env` and restart backend.

---

## Notes

- The app favors generated artifacts per run over a persistent long-term catalog.
- Agent/task definitions live in:
   - `test_agent/config/agents.yaml`
   - `test_agent/config/tasks.yaml`

---

## Support

- crewAI docs: https://docs.crewai.com

