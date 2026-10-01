import cron from "node-cron";
import { reminderService } from "../services/reminderService.ts";
export function startReminderJob() {
  cron.schedule("0 9 * * *", async () => {
    console.log("Running invoice reminder job...");
    try {
      await reminderService();
      console.log("Reminder job completed.");
    } catch (err) {
      console.error("Reminder job failed:", err);
    }
  });
}
