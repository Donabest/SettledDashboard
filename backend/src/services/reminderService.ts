import { remindBeforeDue, remindOverDue } from "../utils/reminder.ts";

export async function reminderService() {
  await remindBeforeDue();

  await remindOverDue();
}
