import { and, eq } from "drizzle-orm";
import type { BunSQLiteDatabase } from "drizzle-orm/bun-sqlite";
import { orderItems, orders, products } from "./db/schema";
import type * as schema from "./db/schema";

type Db = BunSQLiteDatabase<typeof schema>;

class ProductNotFound extends Error {}

export function createOrder(
  db: Db,
  actorId: string,
  input: { productId: unknown; quantity: unknown },
) {
  const { productId, quantity } = input;

  if (
    typeof productId !== "string" ||
    productId === "" ||
    typeof quantity !== "number" ||
    !Number.isInteger(quantity) ||
    quantity < 1 ||
    quantity > 5
  ) {
    return { result: "invalid_input" as const };
  }

  const orderId = crypto.randomUUID();

  try {
    // bun:sqlite เป็น synchronous ห้ามใช้ async callback
    // ไม่อย่างนั้น rollback จะไม่ครอบคลุม
    db.transaction((tx) => {
      tx.insert(orders)
        .values({
          id: orderId,
          ownerId: actorId,
          status: "pending",
          createdAt: new Date(),
        })
        .run();

      const product = tx
        .select()
        .from(products)
        .where(eq(products.id, productId))
        .get();

      if (!product) {
        throw new ProductNotFound();
      }

      tx.insert(orderItems)
        .values({
          orderId,
          productId: product.id,
          productNameSnapshot: product.name,
          unitPriceCents: product.priceSatang,
          quantity,
        })
        .run();
    });
  } catch (error) {
    if (error instanceof ProductNotFound) {
      return { result: "product_not_found" as const };
    }

    throw error;
  }

  return { result: "created" as const, orderId };
}

function findOwnedOrder(db: Db, actorId: string, orderId: string) {
  return db
    .select()
    .from(orders)
    .where(and(eq(orders.id, orderId), eq(orders.ownerId, actorId)))
    .get();
}

export function getOrder(db: Db, actorId: string, orderId: string) {
  const order = findOwnedOrder(db, actorId, orderId);

  if (!order) {
    return { result: "order_not_found" as const };
  }

  const items = db
    .select()
    .from(orderItems)
    .where(eq(orderItems.orderId, orderId))
    .all();

  const totalCents = items.reduce(
    (sum, item) => sum + item.unitPriceCents * item.quantity,
    0,
  );

  return { result: "found" as const, order, items, totalCents };
}

export function cancelOrder(db: Db, actorId: string, orderId: string) {
  const order = findOwnedOrder(db, actorId, orderId);

  if (!order) {
    return { result: "order_not_found" as const };
  }

  const updated = db
    .update(orders)
    .set({ status: "cancelled" })
    .where(
      and(
        eq(orders.id, orderId),
        eq(orders.ownerId, actorId),
        eq(orders.status, "pending"),
      ),
    )
    .returning()
    .all();

  return updated.length === 1
    ? { result: "cancelled" as const }
    : { result: "invalid_transition" as const };
}
