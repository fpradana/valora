// Compatibility entry point; same guarded transfer as npm run db:import.
process.argv.splice(2,0,'import');await import('./pg-data.mjs');
