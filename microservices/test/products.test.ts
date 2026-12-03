import { beforeEach, describe, expect, test } from "bun:test";
import { Database } from "bun:sqlite";
import { drizzle } from "drizzle-orm/bun-sqlite";
import { migrate } from "drizzle-orm/bun-sqlite/migrator";
import { Elysia } from "elysia";
import { products } from "../src/db/schema";
import { productsRoutes, type AppDb } from "../src/products";


type Product = {
  id: string;
  code: string;
  name: string;
  priceSatang: number;
  isActive: boolean;
  createdAt: string;
};

type ErrorBody = { error: { code: string; message: string } };


// สร้างฐานข้อมูล :memory: ใหม่ + ใช้ migration จริง + สร้าง app ที่ต่อ route สินค้า
// ทุก test เรียกฟังก์ชันนี้ใหม่ จึงไม่มีข้อมูลค้างจาก test อื่น
function makeTestApp() {
  const sqlite = new Database(":memory:");
  const db = drizzle(sqlite);
  migrate(db, { migrationsFolder: `${import.meta.dir}/../drizzle` });

  const app = new Elysia().use(productsRoutes(db as AppDb));
  return { app, db };
}

// ส่ง request เข้า app โดยตรง (ไม่ต้องเปิด server) แล้วคืน status กับ body
async function send<T = unknown>( app: ReturnType<typeof makeTestApp>["app"], method: string, path: string, body?: unknown, ): Promise<{ status: number; body: T }> {
  const response = await app.handle(
    new Request(`http://localhost${path}`, {
      method: method,
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    }),
  );

  const text = await response.text();
  return {
    status: response.status,
    body: (text === "" ? null : JSON.parse(text)) as T,
  };
}

// สร้างสินค้า 1 รายการ (ใช้เตรียมข้อมูลก่อนทดสอบ)
async function createProduct( app: ReturnType<typeof makeTestApp>["app"], code: string, name = "สมุด", priceSatang = 12900,) {
  const result = await send<Product>(app, "POST", "/products", {
    code: code,
    name: name,
    priceSatang: priceSatang,
  });
  return result.body;
}

let app: ReturnType<typeof makeTestApp>["app"];
let db: ReturnType<typeof makeTestApp>["db"];

// นับจำนวนแถวในตาราง products ตรงๆ จากฐานข้อมูล
function countRows(): number {
  return db.select().from(products).all().length;
}

beforeEach(() => {
  const testApp = makeTestApp();
  app = testApp.app;
  db = testApp.db;
});

// ------------------------------------------------------------
// Create: POST /products
// ------------------------------------------------------------

describe("POST /products", () => {
  test("ข้อมูลถูกต้อง -> 201 และอ่านกลับมาได้", async () => {
    const result = await send<Product>(app, "POST", "/products", {
      code: "NOTE-001",
      name: "สมุด",
      priceSatang: 12900,
    });

    expect(result.status).toBe(201);
    expect(result.body.code).toBe("NOTE-001");
    expect(result.body.name).toBe("สมุด");
    expect(result.body.priceSatang).toBe(12900);
    expect(result.body.isActive).toBe(true); // server กำหนดให้เอง
    expect(typeof result.body.id).toBe("string");
    expect(typeof result.body.createdAt).toBe("string");

    // อ่านกลับด้วย id ต้องได้ข้อมูลเดียวกัน
    const readBack = await send<Product>(app, "GET", `/products/${result.body.id}`);
    expect(readBack.status).toBe(200);
    expect(readBack.body).toEqual(result.body);
  });

  test("code มีช่องว่างหน้า-หลัง -> ตัดช่องว่างก่อนบันทึก", async () => {
    const result = await send<Product>(app, "POST", "/products", {
      code: "  NOTE-001  ",
      name: "  สมุด  ",
      priceSatang: 100,
    });

    expect(result.status).toBe(201);
    expect(result.body.code).toBe("NOTE-001");
    expect(result.body.name).toBe("สมุด");
  });

  test("code ซ้ำ -> 409 และไม่เพิ่มแถวใหม่", async () => {
    await createProduct(app, "NOTE-001");
    expect(countRows()).toBe(1);

    const result = await send<ErrorBody>(app, "POST", "/products", {
      code: "NOTE-001",
      name: "สมุดอีกเล่ม",
      priceSatang: 100,
    });

    expect(result.status).toBe(409);
    expect(result.body.error.code).toBe("DUPLICATE_CODE");
    expect(countRows()).toBe(1);
  });

  test("code ว่าง -> 422 และไม่เพิ่มแถว", async () => {
    const result = await send<ErrorBody>(app, "POST", "/products", {
      code: "",
      name: "สมุด",
      priceSatang: 100,
    });

    expect(result.status).toBe(422);
    expect(result.body.error.code).toBe("VALIDATION_ERROR");
    expect(countRows()).toBe(0);
  });

  test("code มีแต่ช่องว่าง -> 422 และไม่เพิ่มแถว", async () => {
    const result = await send<ErrorBody>(app, "POST", "/products", {
      code: "   ",
      name: "สมุด",
      priceSatang: 100,
    });

    expect(result.status).toBe(422);
    expect(result.body.error.code).toBe("VALIDATION_ERROR");
    expect(countRows()).toBe(0);
  });

  test("name ว่างหรือไม่ส่งมา -> 422", async () => {
    const emptyName = await send(app, "POST", "/products", {
      code: "NOTE-001",
      name: "  ",
      priceSatang: 100,
    });
    const missingName = await send(app, "POST", "/products", {
      code: "NOTE-001",
      priceSatang: 100,
    });

    expect(emptyName.status).toBe(422);
    expect(missingName.status).toBe(422);
    expect(countRows()).toBe(0);
  });

  test("priceSatang ติดลบ / เป็นทศนิยม / ไม่ส่งมา -> 422", async () => {
    const negative = await send(app, "POST", "/products", {
      code: "A-001",
      name: "ทดสอบ",
      priceSatang: -1,
    });
    const decimal = await send(app, "POST", "/products", {
      code: "A-002",
      name: "ทดสอบ",
      priceSatang: 12.5,
    });
    const missing = await send(app, "POST", "/products", {
      code: "A-003",
      name: "ทดสอบ",
    });

    expect(negative.status).toBe(422);
    expect(decimal.status).toBe(422);
    expect(missing.status).toBe(422);
    expect(countRows()).toBe(0);
  });
});

// ------------------------------------------------------------
// Read: GET /products และ GET /products/:id
// ------------------------------------------------------------

describe("GET /products", () => {
  test("ไม่มีข้อมูล -> 200 และได้ array ว่าง", async () => {
    const result = await send<Product[]>(app, "GET", "/products");

    expect(result.status).toBe(200);
    expect(result.body).toEqual([]);
  });

  test("เพิ่ม B02 แล้ว A01 -> ได้ A01, B02 (เรียงตาม code)", async () => {
    await createProduct(app, "B02");
    await createProduct(app, "A01");

    const result = await send<Product[]>(app, "GET", "/products");

    expect(result.status).toBe(200);
    const codes = result.body.map((product) => product.code);
    expect(codes).toEqual(["A01", "B02"]);
  });
});

describe("GET /products/:id", () => {
  test("id ที่มีอยู่ -> 200", async () => {
    const created = await createProduct(app, "NOTE-001");

    const result = await send<Product>(app, "GET", `/products/${created.id}`);

    expect(result.status).toBe(200);
    expect(result.body.code).toBe("NOTE-001");
  });

  test("id ที่ไม่มี -> 404", async () => {
    const result = await send<ErrorBody>(app, "GET", "/products/no-such-id");

    expect(result.status).toBe(404);
    expect(result.body.error.code).toBe("PRODUCT_NOT_FOUND");
  });
});

// ------------------------------------------------------------
// Update: PUT /products/:id (ต้องส่งครบ 4 field)
// ------------------------------------------------------------

describe("PUT /products/:id", () => {
  test("แก้ข้อมูลได้ -> 200 และ id, createdAt ไม่เปลี่ยน", async () => {
    const created = await createProduct(app, "NOTE-001");

    const result = await send<Product>(app, "PUT", `/products/${created.id}`, {
      code: "NOTE-001",
      name: "สมุด 80 แผ่น",
      priceSatang: 13900,
      isActive: false,
    });

    expect(result.status).toBe(200);
    expect(result.body.name).toBe("สมุด 80 แผ่น");
    expect(result.body.priceSatang).toBe(13900);
    expect(result.body.isActive).toBe(false);
    expect(result.body.id).toBe(created.id);
    expect(result.body.createdAt).toBe(created.createdAt);

    // อ่านกลับมาแล้วต้องเป็นค่าใหม่
    const readBack = await send<Product>(app, "GET", `/products/${created.id}`);
    expect(readBack.body).toEqual(result.body);
  });

  test("ส่ง code เดิมของตัวเอง -> 200 (ไม่ถือว่าซ้ำ)", async () => {
    const created = await createProduct(app, "NOTE-001");

    const result = await send<Product>(app, "PUT", `/products/${created.id}`, {
      code: "NOTE-001",
      name: "ชื่อใหม่",
      priceSatang: 100,
      isActive: true,
    });

    expect(result.status).toBe(200);
  });

  test("id ที่ไม่มี -> 404", async () => {
    const result = await send<ErrorBody>(app, "PUT", "/products/no-such-id", {
      code: "Z-001",
      name: "ทดสอบ",
      priceSatang: 100,
      isActive: true,
    });

    expect(result.status).toBe(404);
    expect(result.body.error.code).toBe("PRODUCT_NOT_FOUND");
  });

  test("เปลี่ยน code ให้ซ้ำกับสินค้าอื่น -> 409 และข้อมูลเดิมไม่เปลี่ยน", async () => {
    const first = await createProduct(app, "NOTE-001");
    await createProduct(app, "PEN-001");

    const result = await send<ErrorBody>(app, "PUT", `/products/${first.id}`, {
      code: "PEN-001",
      name: "สมุด",
      priceSatang: 100,
      isActive: true,
    });

    expect(result.status).toBe(409);
    expect(result.body.error.code).toBe("DUPLICATE_CODE");

    const readBack = await send<Product>(app, "GET", `/products/${first.id}`);
    expect(readBack.body.code).toBe("NOTE-001");
  });

  test("ส่งไม่ครบ field -> 422", async () => {
    const created = await createProduct(app, "NOTE-001");

    const result = await send(app, "PUT", `/products/${created.id}`, {
      name: "เปลี่ยนแค่ชื่อ",
    });

    expect(result.status).toBe(422);
  });

  test("name ว่าง -> 422", async () => {
    const created = await createProduct(app, "NOTE-001");

    const result = await send(app, "PUT", `/products/${created.id}`, {
      code: "NOTE-001",
      name: "  ",
      priceSatang: 100,
      isActive: true,
    });

    expect(result.status).toBe(422);
  });

  test("isActive ไม่ใช่ boolean -> 422", async () => {
    const created = await createProduct(app, "NOTE-001");

    const result = await send(app, "PUT", `/products/${created.id}`, {
      code: "NOTE-001",
      name: "สมุด",
      priceSatang: 100,
      isActive: "yes",
    });

    expect(result.status).toBe(422);
  });

  test("priceSatang ติดลบ -> 422", async () => {
    const created = await createProduct(app, "NOTE-001");

    const result = await send(app, "PUT", `/products/${created.id}`, {
      code: "NOTE-001",
      name: "สมุด",
      priceSatang: -5,
      isActive: true,
    });

    expect(result.status).toBe(422);
  });
});

// ------------------------------------------------------------
// Delete: DELETE /products/:id
// ------------------------------------------------------------

describe("DELETE /products/:code", () => {
  test("ลบด้วย code ที่มีอยู่ -> 200 และ deleted: true", async () => {
    const created = await createProduct(app, "NOTE-001");

    const result = await send<{ id: string; code: string; deleted: boolean;}>(
      app, "DELETE", `/products/${created.code}`,
    );

    expect(result.status).toBe(200);
    expect(result.body).toEqual({ id: created.id, code: "NOTE-001", deleted: true,});

    expect(countRows()).toBe(0);
    const readAgain = await send<Product[]>( app, "GET", "/products",);
    expect(readAgain.body).toEqual([]);
  });

  test("code ที่ไม่มี -> 404", async () => {
    const result = await send<ErrorBody>(
      app,
      "DELETE",
      "/products/NO-SUCH-CODE",
    );

    expect(result.status).toBe(404);
    expect(result.body.error.code).toBe("PRODUCT_NOT_FOUND");
  });
});