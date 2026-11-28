import { pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

export const orderStatuses = [
  "pending",
  "accepted",
  "in_progress",
  "completed",
  "declined",
  "cancelled",
] as const;

export const orders = pgTable("orders", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  city: text("city").notNull(),
  contactPhone: text("contact_phone").notNull(),
  status: text("status", { enum: orderStatuses }).notNull().default("pending"),
  statusNote: text("status_note"),
  assignedTo: text("assigned_to"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});
