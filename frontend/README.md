# LoanLens Frontend

Standalone React 19 + TypeScript + Tailwind CSS v4 frontend built from your `code/` design and directly linked to the **LoanLens.Api** ASP.NET Core backend (`http://localhost:5257`).

## What was cleaned up & linked

- Removed all Figma Make plugins/scaffolding (`.figma/`, `AGENTS.md`, `CLAUDE.md`, `<!-- figma:* -->` slots).
- Added a clean Vite dev proxy in `vite.config.ts` forwarding `/api`, `/healthz`, and `/ready` → `http://localhost:5257`.
- Added live `/healthz` connectivity status indicator in the sidebar footer (`API connected` / `Local preview`).
- Fixed `POST /api/loans/save-scenario` payload in `src/App.tsx` to send `LoanAnalysisRequestDto` (`submitted ?? body()`) instead of the response `report` object.
- Updated the `API connection` placeholder to `http://localhost:5257` and added `.env.example` for optional production overrides.

## How to run

```bash
# 1. Start the ASP.NET Core backend (from repository root)
dotnet run --project src/LoanLens.Api --urls "http://localhost:5257"

# 2. Install packages and launch Vite dev server (from frontend/)
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` — the frontend automatically connects to `http://localhost:5257/api/*` with full bilingual (`EN` / `AR` + `RTL`/`LTR`) support.

## Production build

```bash
npm run typecheck
npm run build
```

> If deploying the frontend on a different domain than the API, copy `.env.example` to `.env` and set `VITE_LOANLENS_API_URL=https://your-api-domain`.
