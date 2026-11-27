import {
  boolean,
  pgTable,
  serial,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

export const orders = pgTable("orders", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  city: text("city").notNull(),
  contactPhone: text("contact_phone").notNull(),
  status: text("status", {
    enum: ["received", "assigned", "in_progress", "completed", "cancelled"],
  })
    .notNull()
    .default("received"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});
