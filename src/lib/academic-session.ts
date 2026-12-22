import { z } from "zod";

export const academicSessionSchema = z.object({
  name: z.string().trim().min(1).max(32),
  startDate: z.iso.date(),
  endDate: z.iso.date(),
}).superRefine((session, context) => {
  const start = new Date(`${session.startDate}T00:00:00.000Z`);
  const end = new Date(`${session.endDate}T00:00:00.000Z`);
  if (start.getUTCMonth() !== 3 || start.getUTCDate() !== 1) {
    context.addIssue({ code: "custom", path: ["startDate"], message: "Academic sessions must start on 1 April." });
  }
  const expectedEnd = new Date(Date.UTC(start.getUTCFullYear() + 1, 2, 31));
  if (end.getTime() !== expectedEnd.getTime()) {
    context.addIssue({ code: "custom", path: ["endDate"], message: "Academic sessions must end on 31 March of the following year." });
  }
});

export type AcademicSession = z.infer<typeof academicSessionSchema>;

export type SessionMonth = Readonly<{ key: string; label: string; index: number }>;

export function getSessionMonths(startDate: string, endDate: string): SessionMonth[] {
  const parsed = academicSessionSchema.safeParse({ name: "session", startDate, endDate });
  if (!parsed.success) throw new Error(parsed.error.issues.map((issue) => issue.message).join(" "));

  const start = new Date(`${startDate}T00:00:00.000Z`);
  return Array.from({ length: 12 }, (_, index) => {
    const date = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + index, 1));
    return {
      key: `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`,
      label: new Intl.DateTimeFormat("en-IN", { month: "short", year: "numeric", timeZone: "UTC" }).format(date),
      index,
    };
  });
}

export function createStudentId(sessionStartDate: string, classCode: string, rollNumber: number): string {
  const start = new Date(`${sessionStartDate}T00:00:00.000Z`);
  if (!/^\d{4}-04-01$/.test(sessionStartDate) || Number.isNaN(start.getTime())) {
    throw new Error("Session start date must be 1 April.");
  }
  if (!/^[A-Z0-9]{2,8}$/.test(classCode)) throw new Error("Class code must contain 2–8 uppercase letters or digits.");
  if (!Number.isInteger(rollNumber) || rollNumber < 1 || rollNumber > 99) throw new Error("Roll number must be between 1 and 99.");
  return `${String(start.getUTCFullYear()).slice(-2)}${classCode}${String(rollNumber).padStart(2, "0")}`;
}
