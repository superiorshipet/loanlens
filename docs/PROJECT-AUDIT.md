# LoanLens comprehensive audit

## Baseline

- Backend target: .NET 10, ASP.NET Core controllers, EF Core/PostgreSQL, Redis fallback cache, JWT authentication.
- Frontend: React 19 + Vite + Tailwind 4, custom history routing, bilingual English/Arabic UI.
- Verification before changes: `dotnet test LoanLens.slnx --no-restore` passed 51 tests; `npm run typecheck` and `npm run build` passed.
- Frontend production output was one application JavaScript chunk of about 322 KB (about 100 KB gzip).

## Business logic findings

### Confirmed strengths

- The domain calculation engines are isolated from ASP.NET and covered by unit tests.
- Reducing and flat amortization schedules include final-payment rounding cleanup.
- Affordability, risk, stress, Monte Carlo, borrowing capacity, consolidation, and rate sensitivity are separate engines.
- API validation is centralized and the API returns structured validation errors.

### Rules that need product confirmation

1. The CBE 50% DTI ceiling, 30%/35% safe threshold, retirement ages, health-insurance adjustments, and stress-shock amounts are hard-coded business policy. They need an effective date, source, and an owner instead of being presented as permanently current.
2. `AffordabilityAnalyzer` treats a negative disposable income as critical before checking DTI, while other flows describe the legal cap independently. This is defensible, but the product should explicitly document whether cash-flow deficit always overrides DTI.
3. The frontend local fallback estimator is intentionally approximate and does not reproduce the complete server report. The UI must clearly label it as a fallback (it currently does for tools, but analysis fallback should remain visibly distinct).
4. Rate sensitivity is meaningful only for variable-rate loans, but the engine can be called for a fixed-rate loan. The API should either reject that case or clearly explain that the result is hypothetical.

## Security findings

- `appsettings.json` contained JWT, Gemini, Groq, SMTP, and database credentials. Those credentials must be rotated outside this code change and supplied through environment variables/user-secrets.
- The JWT setup had a hard-coded fallback signing secret.
- The startup seed used a known default admin password.
- Scenario access used an empty `userId` as an unrestricted path. This made anonymous scenario deletion possible and allowed authenticated users to read anonymous records broadly. Ownership checks are tightened in this release.
- CORS defaults to `*`; production should provide an explicit allow-list.

## Performance and maintainability findings

- `frontend/src/App.tsx` was a single 802-line component containing routing, auth, admin, market, analysis, tools, and rendering logic. Every route was shipped in the initial bundle.
- Recursive report rendering and table/search logic were also in the initial bundle even when no report was displayed.
- API response compression was not enabled.
- The repository has no API integration tests for auth, ownership, routing, or middleware wiring; the 51 tests are domain-focused.
- `Program.cs` applies migrations and seeds data during web startup. This is convenient for development but should be a controlled deployment step in production.

## Changes in this pass

- Move recursive report rendering to a lazy-loaded React chunk, so report/table/chart code is fetched only when a result is rendered.
- Enable Brotli/Gzip response compression for API responses.
- Remove committed secrets and the hard-coded JWT fallback; development may use an ephemeral key, while production must configure `Jwt:Secret`.
- Make admin seeding opt-in through `Admin:Email` and `Admin:Password`.
- Tighten scenario read/delete ownership rules.
- Remove a duplicated debt-consolidation payload assignment in the frontend.

## Follow-up backlog

1. Split `App.tsx` into route-level feature components and lazy-load each route. The current pass establishes the first safe code-splitting boundary without changing all feature contracts at once.
2. Add `WebApplicationFactory` integration tests for anonymous/user/admin scenario access, auth, CORS, and rate limiting.
3. Replace hard-coded financial policy constants with versioned configuration or a policy provider carrying source/effective date.
4. Add pagination/cursors to admin and saved-scenario APIs and virtualize large amortization tables if schedules become substantially larger.
5. Add production observability: request metrics, database query timing, cache hit/miss counters, and a separate readiness check that fails when required dependencies are unavailable.

