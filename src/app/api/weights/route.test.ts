import { describe, test, expect } from "bun:test";
import { NextRequest } from "next/server";
import { POST, DELETE } from "./route";

// ============================================================
// تست‌های پایهٔ اعتبارسنجی /api/weights — فقط مسیرهای 400 را
// می‌پوشاند که قبل از هر تماسی با دیتابیس برمی‌گردند؛ به همین
// دلیل نیازی به SQLite/Prisma فعال ندارند. مسیرهای موفق (upsert/
// findMany/delete واقعی) به دیتابیس نیاز دارند و این‌جا تست
// نمی‌شوند.
// ============================================================

const BASE = "http://localhost:3000/api/weights";

function postReq(body: unknown): NextRequest {
  return new NextRequest(BASE, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("POST /api/weights — اعتبارسنجی ورودی (zod)", () => {
  test("وزن کمتر از ۳۰ → 400", async () => {
    const res = await POST(postReq({ weight: 5 }));
    expect(res.status).toBe(400);
    const body = await res.json();
    expect((body as { error: string }).error).toBe("داده نامعتبر است");
  });

  test("وزن بیشتر از ۳۰۰ → 400", async () => {
    const res = await POST(postReq({ weight: 999 }));
    expect(res.status).toBe(400);
  });

  test("وزن غیر عددی → 400", async () => {
    const res = await POST(postReq({ weight: "heavy" }));
    expect(res.status).toBe(400);
  });

  test("تاریخ با فرمت غیر YYYY-MM-DD → 400", async () => {
    const res = await POST(postReq({ weight: 80, date: "31/12/2026" }));
    expect(res.status).toBe(400);
  });

  test("بدنهٔ خالی → 400", async () => {
    const res = await POST(postReq({}));
    expect(res.status).toBe(400);
  });
});

describe("DELETE /api/weights — اعتبارسنجی ورودی", () => {
  test("بدون پارامتر id → 400", async () => {
    const res = await DELETE(new NextRequest(BASE, { method: "DELETE" }));
    expect(res.status).toBe(400);
    const body = await res.json();
    expect((body as { error: string }).error).toBe("شناسه رکورد الزامی است");
  });
});
