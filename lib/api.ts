import type { Todo } from "@/db/schema";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    ...init,
    headers: { "Content-Type": "application/json" },
  });
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);
  return res.status === 204 ? (undefined as T) : res.json();
}

export const api = {
  list: () => request<Todo[]>("/api/todos"),
  create: (title: string) =>
    request<Todo>("/api/todos", {
      method: "POST",
      body: JSON.stringify({ title }),
    }),
  toggle: (id: number, done: boolean) =>
    request<Todo>(`/api/todos/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ done }),
    }),
  remove: (id: number) =>
    request<void>(`/api/todos/${id}`, { method: "DELETE" }),
};
