import { and, eq, inArray } from "drizzle-orm";
import { db } from "@/server/db";
import { orders } from "@/server/db/schema";
import { fail, isUuid, notFound, readJson } from "@/server/http";
import { ACTIVE_STATUSES, clearedLocation, isActive } from "@/server/orders";

const STALE_MS = 2 * 60 * 1000;

const inRange = (value: unknown, limit: number): value is number =>
  typeof value === "number" &&
  Number.isFinite(value) &&
  Math.abs(value) <= limit;

// Customer: where is the driver right now?
export async function GET(_request: Request, { id }: Record<string, string>) {
  if (!isUuid(id)) return notFound();

  const [order] = await db
    .select({
      status: orders.status,
      latitude: orders.driverLat,
      longitude: orders.driverLng,
      updatedAt: orders.driverLocationAt,
    })
    .from(orders)
    .where(eq(orders.id, id))
    .limit(1);
  if (!order) return notFound();

  const fresh =
    order.updatedAt !== null &&
    Date.now() - order.updatedAt.getTime() <= STALE_MS;
  if (
    !isActive(order.status) ||
    !fresh ||
    order.latitude === null ||
    order.longitude === null
  ) {
    return Response.json({ sharing: false });
  }
  return Response.json({
    sharing: true,
    latitude: order.latitude,
    longitude: order.longitude,
    updatedAt: order.updatedAt,
  });
}

// Driver: here is my position.
export async function PUT(request: Request, { id }: Record<string, string>) {
  if (!isUuid(id)) return notFound();

  const body = await readJson(request);
  const latitude = body?.latitude;
  const longitude = body?.longitude;
  if (!inRange(latitude, 90) || !inRange(longitude, 180)) {
    return fail("Send a valid latitude and longitude", 400);
  }

  const [updated] = await db
    .update(orders)
    .set({
      driverLat: latitude,
      driverLng: longitude,
      driverLocationAt: new Date(),
    })
    .where(and(eq(orders.id, id), inArray(orders.status, [...ACTIVE_STATUSES])))
    .returning({ id: orders.id });

  if (!updated) {
    return fail(
      "Location can only be shared while the order is accepted or in progress.",
      409,
    );
  }
  return Response.json({ ok: true });
}

// Driver: stop sharing.
export async function DELETE(
  _request: Request,
  { id }: Record<string, string>,
) {
  if (!isUuid(id)) return notFound();
  await db.update(orders).set(clearedLocation).where(eq(orders.id, id));
  return Response.json({ ok: true });
}
