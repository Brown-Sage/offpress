import test from "node:test";
import assert from "node:assert/strict";
import { bill, merge, deal, offers, money, shipping } from "../src/shop.ts";
const now = Date.UTC(2026, 1);
const line = { id: 1, size: 0, qty: 1 };
test("combine matching pairs but preserve different sizes", () => {
  const lines = merge(merge([line], line), { ...line, size: 1 });
  assert.deepEqual(
    lines.map((l) => l.qty),
    [2, 1],
  );
  assert.deepEqual(bill({ lines, code: "LACE15" }, now), {
    mrp: 22497,
    discount: 6000,
    subtotal: 16497,
    code: "LACE15",
    saving: 900,
    count: 3,
    delivery: 0,
    total: 15597,
  });
});
test("charge through ₹999; drop ineligible codes and never bill an empty bag", () => {
  const b = bill({ lines: [{ ...line, id: 2 }], code: "LACE15" }, now);
  assert.equal(shipping(1000), 0);
  assert.equal(b.code, "");
  assert.equal(b.total, 1048);
  assert.equal(bill({ lines: [], code: "FIRST10" }, now).total, 0);
  assert.equal(money(123499), "₹1,23,499");
});
test("minimum is inclusive, percentage is capped and expiry follows IST", () => {
  const flat = offers[1];
  assert.equal(deal(flat, 2998, now).saving, 0);
  assert.equal(deal(flat, 2999, now).saving, 500);
  assert.equal(
    deal(offers[0], 5000, Date.parse("2028-01-28T18:29:59Z")).saving,
    400,
  );
  assert.equal(
    deal(offers[0], 5000, Date.parse("2028-01-28T18:30:00Z")).saving,
    0,
  );
});
