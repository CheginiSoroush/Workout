import { describe, test, expect, beforeEach, afterEach } from "bun:test";
import { NextRequest } from "next/server";
import { middleware } from "./middleware";

// ============================================================
// تست‌های پایهٔ گارد API حالت standalone (src/middleware.ts)
//  - بدون WORKOUT_TOKEN: فقط میزبان loopback پاس داده می‌شود؛
//    میزبان عمومی 403 می‌گیرد.
//  - با WORKOUT_TOKEN: هدر x-workout-token / Bearer / کوکی لازم است؛
//    در غیر این صورت 401.
//  - بوت‌استرپ کوکی: /?workout_token=<درست> → ریدایرکت به / تمیز +
//    کوکی httpOnly.
// این تست‌ها دیتابیس یا شبکه نمی‌خواهند — middleware خالص است.
// ============================================================

const TOKEN = "test-workout-token-0123456789abcdef";

let savedToken: string | undefined;

beforeEach(() => {
  savedToken = process.env.WORKOUT_TOKEN;
  delete process.env.WORKOUT_TOKEN;
});

afterEach(() => {
  if (savedToken === undefined) delete process.env.WORKOUT_TOKEN;
  else process.env.WORKOUT_TOKEN = savedToken;
});

function req(
  path: string,
  init: RequestInit = {},
  origin = "http://localhost:3000",
): NextRequest {
  // در اجرای واقعی، هدر host همیشه از سمت HTTP می‌آید؛ NextRequest
  // ساخته‌شده در تست آن را خودکار نمی‌گذارد — همین‌جا صریحاً می‌گذاریم.
  const headers = new Headers(init.headers);
  if (!headers.has("host")) headers.set("host", new URL(origin).host);
  return new NextRequest(origin + path, {
    method: init.method,
    body: init.body,
    headers,
  });
}

/** NextResponse.next() نشانه‌اش هدر x-middleware-next است. */
function isPassThrough(res: Response): boolean {
  return res.headers.get("x-middleware-next") === "1";
}

describe("middleware — بدون WORKOUT_TOKEN (حالت فقط-لوکال)", () => {
  test("میزبان loopback به API پاس داده می‌شود", () => {
    const res = middleware(req("/api/weights"));
    expect(isPassThrough(res)).toBe(true);
  });

  test("127.0.0.1 با پورت دلخواه هم loopback است", () => {
    const res = middleware(req("/api/weights", {}, "http://127.0.0.1:8787"));
    expect(isPassThrough(res)).toBe(true);
  });

  test("[::1] هم loopback محسوب می‌شود", () => {
    const res = middleware(req("/api/sessions", {}, "http://[::1]:3000"));
    expect(isPassThrough(res)).toBe(true);
  });

  test("میزبان عمومی روی مسیر API → 403 با پیام قفل", async () => {
    const res = middleware(req("/api/weights", {}, "http://example.com"));
    expect(res.status).toBe(403);
    const body = await res.json();
    expect((body as { error: string }).error).toContain("WORKOUT_TOKEN");
  });

  test("میزبان عمومی روی مسیر غیر-API پاس داده می‌شود (رابط کاربری آزاد است)", () => {
    const res = middleware(req("/", {}, "http://example.com"));
    expect(isPassThrough(res)).toBe(true);
  });
});

describe("middleware — با WORKOUT_TOKEN (حالت توکن)", () => {
  beforeEach(() => {
    process.env.WORKOUT_TOKEN = TOKEN;
  });

  test("بدون اعتبار → 401 Unauthorized", async () => {
    const res = middleware(req("/api/weights"));
    expect(res.status).toBe(401);
    const body = await res.json();
    expect((body as { error: string }).error).toBe("Unauthorized");
  });

  test("هدر x-workout-token درست → پاس", () => {
    const res = middleware(
      req("/api/weights", { headers: { "x-workout-token": TOKEN } }),
    );
    expect(isPassThrough(res)).toBe(true);
  });

  test("Authorization: Bearer درست → پاس", () => {
    const res = middleware(
      req("/api/weights", { headers: { authorization: `Bearer ${TOKEN}` } }),
    );
    expect(isPassThrough(res)).toBe(true);
  });

  test("حرف «bearer» بزرگ/کوچک مهم نیست", () => {
    const res = middleware(
      req("/api/weights", { headers: { authorization: `bearer ${TOKEN}` } }),
    );
    expect(isPassThrough(res)).toBe(true);
  });

  test("کوکی workout_token درست → پاس", () => {
    const res = middleware(
      req("/api/weights", { headers: { cookie: `workout_token=${TOKEN}` } }),
    );
    expect(isPassThrough(res)).toBe(true);
  });

  test("توکن غلط در هدر → 401", async () => {
    const res = middleware(
      req("/api/weights", { headers: { "x-workout-token": "wrong-token" } }),
    );
    expect(res.status).toBe(401);
  });

  test("مسیر غیرAPI نیاز به توکن ندارد", () => {
    const res = middleware(req("/program"));
    expect(isPassThrough(res)).toBe(true);
  });
});

describe("middleware — بوت‌استرپ یک‌بارهٔ کوکی روی /", () => {
  beforeEach(() => {
    process.env.WORKOUT_TOKEN = TOKEN;
  });

  test("/?workout_token=درست → ریدایرکت 307 به / تمیز + کوکی httpOnly", () => {
    const res = middleware(req(`/?workout_token=${TOKEN}`));
    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe("http://localhost:3000/");
    const setCookie = (res.headers.get("set-cookie") ?? "").toLowerCase();
    expect(setCookie).toContain(`workout_token=${TOKEN}`);
    expect(setCookie).toContain("httponly");
  });

  test("/?workout_token=غلط → بدون ریدایرکت و بدون کوکی پاس می‌شود", () => {
    const res = middleware(req("/?workout_token=wrong-value"));
    expect(isPassThrough(res)).toBe(true);
    expect(res.headers.get("set-cookie")).toBeNull();
  });

  test("/ بدون پارامتر → پاس ساده (بدون ریدایرکت)", () => {
    const res = middleware(req("/"));
    expect(isPassThrough(res)).toBe(true);
    expect(res.headers.get("set-cookie")).toBeNull();
  });
});
