import { describe, test, expect } from "bun:test";
import { GET } from "./route";

// تست پایهٔ مسیر سلام API — بدون دیتابیس و شبکه.
describe("GET /api", () => {
  test("پاسخ 200 با پیام Hello, world!", async () => {
    const res = await GET();
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ message: "Hello, world!" });
  });
});
