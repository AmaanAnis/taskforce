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
  assignedTo: string | null;
  createdAt: string;
};

export type Order = OrderSummary & {
  description: string;
  contactPhone: string;
  statusNote: string | null;
  updatedAt: string;
};

export type OrderFormValues = {
  title: string;
  description: string;
  city: string;
  contactPhone: string;
};
