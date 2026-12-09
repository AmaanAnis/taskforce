import {
  boolean,
  index,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { roles } from "../../utils/roles";

export const orderStatuses = [
  "pending",
  "accepted",
  "in_progress",
  "completed",
  "declined",
  "cancelled",
] as const;

export const users = pgTable("users", {
  id: text("id").primaryKey(), // Clerk user id
  email: text("email"),
  name: text("name"),
  imageUrl: text("image_url"),
  role: text("role", { enum: roles }).notNull().default("customer"),
  disabled: boolean("disabled").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  lastSeenAt: timestamp("last_seen_at"),
  syncedAt: timestamp("synced_at").notNull().defaultNow(),
});

export const taskforces = pgTable("taskforces", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull().unique(),
  phone: text("phone"),
  city: text("city"),
  active: boolean("active").notNull().default(true),
  leaderId: text("leader_id")
    .notNull()
    .unique()
    .references(() => users.id),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const orders = pgTable(
  "orders",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    customerId: text("customer_id").references(() => users.id),
    title: text("title").notNull(),
    description: text("description").notNull(),
    city: text("city").notNull(),
    contactPhone: text("contact_phone").notNull(),
    status: text("status", { enum: orderStatuses })
      .notNull()
      .default("pending"),
    statusNote: text("status_note"),
    taskforceId: uuid("taskforce_id").references(() => taskforces.id),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => [
    index("orders_customer_idx").on(table.customerId),
    index("orders_status_idx").on(table.status, table.createdAt),
    index("orders_taskforce_idx").on(table.taskforceId),
  ],
);

export const orderDeclines = pgTable(
  "order_declines",
  {
    orderId: uuid("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    taskforceId: uuid("taskforce_id")
      .notNull()
      .references(() => taskforces.id),
    reason: text("reason").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.orderId, table.taskforceId] })],
);
