import { orders, orderStatuses } from "@/server/db/schema";
import { text } from "@/server/http";

type OrderRow = typeof orders.$inferSelect;
export type OrderStatus = (typeof orderStatuses)[number];

const PHONE_PATTERN = /^\+?[0-9][0-9\s-]{6,19}$/;

export const summaryColumns = {
  id: orders.id,
  title: orders.title,
  city: orders.city,
  status: orders.status,
  assignedTo: orders.assignedTo,
  createdAt: orders.createdAt,
};

export const ACTIVE_STATUSES = ["accepted", "in_progress"] as const;
export const isActive = (status: OrderStatus) =>
  status === "accepted" || status === "in_progress";
export const clearedLocation = {
  driverLat: null,
  driverLng: null,
  driverLocationAt: null,
};

const readStatus = (value: unknown) => orderStatuses.find((s) => s === value);

// Create: pass only the body. Update: also pass the existing row; any field
// missing from the body keeps its current value.
export function readOrder(body: Record<string, unknown>, existing?: OrderRow) {
  const has = (key: string) => key in body;
  const status = existing
    ? has("status")
      ? readStatus(body.status)
      : existing.status
    : ("pending" as const);

  const value = {
    title: text(has("title") ? body.title : existing?.title),
    description: text(
      has("description") ? body.description : existing?.description,
    ),
    city: text(has("city") ? body.city : existing?.city),
    contactPhone: text(
      has("contactPhone") ? body.contactPhone : existing?.contactPhone,
    ),
    status: (status ?? "pending") as OrderStatus,
    statusNote:
      text(has("statusNote") ? body.statusNote : existing?.statusNote) || null,
    assignedTo:
      text(has("assignedTo") ? body.assignedTo : existing?.assignedTo) || null,
  };

  const errors: Record<string, string> = {};

  if (value.title.length < 3 || value.title.length > 120) {
    errors.title = "Title must be 3 to 120 characters";
  }
  if (value.description.length < 10 || value.description.length > 2000) {
    errors.description = "Details must be 10 to 2000 characters";
  }
  if (value.city.length < 2 || value.city.length > 80)
    errors.city = "Enter the city";
  if (!PHONE_PATTERN.test(value.contactPhone)) {
    errors.contactPhone =
      "Enter a number with country code, like +44 7700 900123";
  }
  if (!status) errors.status = "Choose a valid status";
  if (value.assignedTo && value.assignedTo.length > 80) {
    errors.assignedTo = "Keep the name under 80 characters";
  }
  if (value.statusNote && value.statusNote.length > 500) {
    errors.statusNote = "Keep the note under 500 characters";
  }
  if (
    (value.status === "declined" || value.status === "cancelled") &&
    !value.statusNote
  ) {
    errors.statusNote = "Add a short reason";
  }

  return { value, errors };
}
