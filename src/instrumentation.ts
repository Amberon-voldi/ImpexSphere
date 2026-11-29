/**
 * Applies pending database migrations when the server starts, so a deploy
 * brings the `impexsphere` schema up to date (production RDS isn't reachable
 * from outside to run `npm run db:migrate`). Already-applied migrations are
 * skipped, so this is safe on every start, and it doesn't delay the first
 * request. Result: GET /api/health.
 */
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs" && process.env.NEXT_PHASE !== "phase-production-build") {
    // Don't block startup: requests are served while migrations (usually a no-op) run.
    void import("./migrate-on-start");
  }
}
