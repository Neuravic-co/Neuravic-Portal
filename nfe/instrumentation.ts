/** Runs once when the server starts. It starts the automatic database backups (not during `next build`). */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs" || process.env.NEXT_PHASE === "phase-production-build") return;
  const { startBackupSchedule } = await import("../nbe/services/backups.ts");
  startBackupSchedule();
}
