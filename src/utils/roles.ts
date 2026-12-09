export const roles = ["customer", "taskforce", "admin"] as const;
export type Role = (typeof roles)[number];

export const isRole = (value: unknown): value is Role =>
  roles.some((r) => r === value);

export const homeRoutes = {
  customer: "/orders",
  taskforce: "/queue",
  admin: "/admin",
} as const;
