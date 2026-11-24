import { eq } from "drizzle-orm";
import { db } from "@/db";
import { todos } from "@/db/schema";

export async function PATCH(request: Request, { id }: Record<string, string>) {
  const { title, done } = await request.json();
  const [row] = await db
    .update(todos)
    .set({ title, done }) // undefined fields are ignored
    .where(eq(todos.id, Number(id)))
    .returning();
  if (!row) return Response.json({ error: "not found" }, { status: 404 });
  return Response.json(row);
}

export async function DELETE(
  _request: Request,
  { id }: Record<string, string>,
) {
  const [row] = await db
    .delete(todos)
    .where(eq(todos.id, Number(id)))
    .returning();
  if (!row) return Response.json({ error: "not found" }, { status: 404 });
  return new Response(null, { status: 204 });
}
