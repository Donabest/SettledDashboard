import { ZodError } from "zod";

export function toFieldEroor(error: ZodError): Record<string, string> {
  const errs: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0]);
    if (!errs[key]) errs[key] = issue.message;
  }

  return errs;
}
