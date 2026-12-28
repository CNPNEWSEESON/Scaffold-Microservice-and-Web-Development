import { Database } from "bun:sqlite";
import { beforeEach, describe, expect, test } from "bun:test";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/bun-sqlite";
import { migrate } from "drizzle-orm/bun-sqlite/migrator";
import * as schema from "../src/db/schema";
import { cancelOrder, createOrder, getOrder } from "../src/orders";

const { products, orders, orderItems } = schema;
let sqlite: Database;
let db: ReturnType<typeof drizzle<typeof schema>>;

beforeEach(() => {
  sqlite = new Database(":memory:");
  sqlite.run("PRAGMA foreign_keys = ON");
  db = drizzle(sqlite, { schema });
  migrate(db, { migrationsFolder: "./drizzle" });
  db.insert(products).values({ id: "pen-01", code: "PEN-01", name: "Pen", priceSatang: 12900, createdAt: new Date() }).run();
});

const counts = () => ({
  orders: db.select().from(orders).all().length,
  items: db.select().from(orderItems).all().length,
});

function makeOrder(quantity = 2) {
  const r = createOrder(db, "actor-a", { productId: "pen-01", quantity });
  if (r.result !== "created") throw new Error(r.result);
  return r.orderId;
}

const statusOf = (id: string) => db.select().from(orders).where(eq(orders.id, id)).get()?.status;

describe("createOrder", () => {
  test("สร้าง order pending พร้อมราคา snapshot", () => {
    const read = getOrder(db, "actor-a", makeOrder());
    if (read.result !== "found") throw new Error(read.result);
    expect(read.order.status).toBe("pending");
    expect(read.items[0]?.unitPriceCents).toBe(12900);
    expect(read.totalCents).toBe(25800);
  });

  test.each([1, 5])("quantity %p ผ่าน", (quantity) => {
    expect(createOrder(db, "actor-a", { productId: "pen-01", quantity }).result).toBe("created");
  });

  test.each([0, 6, -1, 1.5])("quantity %p ถูกปฏิเสธและไม่บันทึก", (quantity) => {
    expect(createOrder(db, "actor-a", { productId: "pen-01", quantity }).result).toBe("invalid_input");
    expect(counts()).toEqual({ orders: 0, items: 0 });
  });

  test("ไม่พบสินค้า ไม่เหลือ order", () => {
    expect(createOrder(db, "actor-a", { productId: "nope", quantity: 1 }).result).toBe("product_not_found");
    expect(counts()).toEqual({ orders: 0, items: 0 });
  });

  test("ไม่ใช้ราคาและ owner ที่ client ส่งมา", () => {
    const input = { productId: "pen-01", quantity: 1, priceCents: 1, ownerId: "actor-b" };
    const r = createOrder(db, "actor-a", input);
    if (r.result !== "created") throw new Error(r.result);
    const read = getOrder(db, "actor-a", r.orderId);
    if (read.result !== "found") throw new Error(read.result);
    expect(read.items[0]?.unitPriceCents).toBe(12900);
  });

  test("เปลี่ยนชื่อและราคาภายหลัง order เดิมไม่เปลี่ยน", () => {
    const id = makeOrder();
    db.update(products).set({ name: "New Pen", priceSatang: 14900 }).where(eq(products.id, "pen-01")).run();
    const read = getOrder(db, "actor-a", id);
    if (read.result !== "found") throw new Error(read.result);
    expect(read.items[0]?.productNameSnapshot).toBe("Pen");
    expect(read.items[0]?.unitPriceCents).toBe(12900);
  });

  test("บันทึก item ไม่สำเร็จ ต้อง rollback order", () => {
    sqlite.run("CREATE TRIGGER fail_item BEFORE INSERT ON order_items BEGIN SELECT RAISE(ABORT, 'forced'); END");
    expect(() => createOrder(db, "actor-a", { productId: "pen-01", quantity: 1 })).toThrow();
    expect(counts()).toEqual({ orders: 0, items: 0 });
  });
});

describe("ownership และ state transition", () => {
  test("เจ้าของยกเลิก pending ได้", () => {
    const id = makeOrder();
    expect(cancelOrder(db, "actor-a", id).result).toBe("cancelled");
    expect(statusOf(id)).toBe("cancelled");
  });

  test("ผู้อื่นอ่านและยกเลิกไม่ได้", () => {
    const id = makeOrder();
    expect(getOrder(db, "actor-b", id).result).toBe("order_not_found");
    expect(cancelOrder(db, "actor-b", id).result).toBe("order_not_found");
    expect(statusOf(id)).toBe("pending");
  });

  test.each(["confirmed", "cancelled"] as const)("สถานะ %s ยกเลิกไม่ได้", (status) => {
    const id = makeOrder();
    db.update(orders).set({ status }).where(eq(orders.id, id)).run();
    expect(cancelOrder(db, "actor-a", id).result).toBe("invalid_transition");
    expect(statusOf(id)).toBe(status);
  });
});
