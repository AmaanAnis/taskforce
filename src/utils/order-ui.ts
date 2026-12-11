import type { orders } from "@/server/db/schema";
export type OrderStatus = (typeof orders.$inferSelect)["status"];
export const statusLabels: Record<OrderStatus, string> = {
  pending: "Pending",
  accepted: "Accepted",
  in_progress: "In progress",
  completed: "Completed",
  declined: "Declined",
  cancelled: "Cancelled",
};
export const statusList = Object.keys(statusLabels) as OrderStatus[];
export const formatWhen = (iso: string) => new Date(iso).toLocaleString();
export const sanitizePhone = (value: string) =>
  value.replace(/[^0-9+\s-]/g, "");
export type OrderSummary = {
  id: string;
  title: string;
  city: string;
  status: OrderStatus;
  taskforceId: string | null;
  taskforceName: string | null;
  createdAt: string;
};
export type Order = OrderSummary & {
  description: string;
  contactPhone: string;
  statusNote: string | null;
  updatedAt: string;
  customerName?: string | null;
  customerId?: string | null;
  declines?: { taskforceName: string; reason: string; createdAt: string }[];
};
export type OrderFormValues = {
  title: string;
  description: string;
  city: string;
  contactPhone: string;
};
export type UserRow = {
  id: string;
  name: string | null;
  email: string | null;
  role: "customer" | "taskforce" | "admin";
  disabled: boolean;
  taskforceName: string | null;
  taskforceId: string | null;
  lastSeenAt: string | null;
  createdAt: string;
};
export type TaskforceRow = {
  id: string;
  name: string;
  phone: string | null;
  city: string | null;
  active: boolean;
  leaderId: string;
  leaderName: string | null;
  leaderEmail: string | null;
  createdAt: string;
};
