import { app } from "./app.ts";
import { startReminderJob } from "./jobs/reminderJob.ts";
import { prisma } from "./lib/client.ts";

process.on("uncaughtException", (err) => {
  console.log(err.name, err.message);
  console.log("Unhandled Rejection , shutting Down");
  process.exit(1);
});

const PORT = 2001;
const server = app.listen(PORT, () =>
  console.log(`Settled running at ${PORT}`),
);

startReminderJob();

process.on("unhandledRejection", (err: Error) => {
  console.log(err.name, err.message);
  console.log("Unhandled Rejection , shutting Down");
  server.close(() => {
    process.exit(1);
  });
});

(async () => {
  for (let i = 1; i <= 5; i++) {
    try {
      await prisma.$queryRaw`SELECT 1`;
      return;
    } catch {
      await new Promise((r) => setTimeout(r, 2000 * i));
    }
  }
})();
