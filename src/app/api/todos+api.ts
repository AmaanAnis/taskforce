import { desc } from "drizzle-orm";
import { db } from "@/db";
import { todos } from "@/db/schema";

export async function GET() {
  const rows = await db.select().from(todos).orderBy(desc(todos.createdAt));
  return Response.json(rows);
}

export async function POST(request: Request) {
  const { title } = await request.json();
  if (typeof title !== "string" || !title.trim()) {
    return Response.json({ error: "title is required" }, { status: 400 });
  }
  const [row] = await db
    .insert(todos)
    .values({ title: title.trim() })
    .returning();
  return Response.json(row, { status: 201 });
}
