import { eq } from "drizzle-orm";
import { orders, orderStatuses, taskforces } from "@/server/db/schema";
import { text } from "@/server/http";

type OrderRow = typeof orders.$inferSelect;
const PHONE_PATTERN = /^\+?[0-9][0-9\s-]{6,19}$/;
export const withTaskforce = eq(orders.taskforceId, taskforces.id);
export const summaryColumns = {
  id: orders.id,
  title: orders.title,
  city: orders.city,
  status: orders.status,
  taskforceId: orders.taskforceId,
  taskforceName: taskforces.name,
  createdAt: orders.createdAt,
};

export function readOrder(body: Record<string, unknown>, existing?: OrderRow) {
  const has = (key: string) => key in body;
  const status = existing
    ? has("status")
      ? orderStatuses.find((item) => item === body.status)
      : existing.status
    : "pending";
  const value = {
    title: text(has("title") ? body.title : existing?.title),
    description: text(
      has("description") ? body.description : existing?.description,
    ),
    city: text(has("city") ? body.city : existing?.city),
    contactPhone: text(
      has("contactPhone") ? body.contactPhone : existing?.contactPhone,
    ),
    status: status ?? "pending",
    statusNote:
      text(has("statusNote") ? body.statusNote : existing?.statusNote) || null,
  };
  const errors: Record<string, string> = {};
  if (value.title.length < 3 || value.title.length > 120)
    errors.title = "Title must be 3 to 120 characters";
  if (value.description.length < 10 || value.description.length > 2000)
    errors.description = "Details must be 10 to 2000 characters";
  if (value.city.length < 2 || value.city.length > 80)
    errors.city = "Enter the city";
  if (!PHONE_PATTERN.test(value.contactPhone))
    errors.contactPhone =
      "Enter a number with country code, like +44 7700 900123";
  if (!status) errors.status = "Choose a valid status";
  if (value.statusNote && value.statusNote.length > 500)
    errors.statusNote = "Keep the note under 500 characters";
  if (
    (value.status === "declined" || value.status === "cancelled") &&
    !value.statusNote
  )
    errors.statusNote = "Add a short reason";
  return { value, errors };
}
