import test from "node:test";
import assert from "node:assert/strict";
import { bill, merge, deal, offers, money } from "../src/shop.ts";
const now = Date.UTC(2026, 1);
const line = { id: 1, size: 0, qty: 1 };
test("combine matching prints but preserve different sizes", () => {
  const lines = merge(merge([line], line), { ...line, size: 1 });
  assert.deepEqual(
    lines.map((l) => l.qty),
    [2, 1],
  );
  assert.deepEqual(bill({ lines, code: "STUDIO15" }, now), {
    mrp: 2697,
    discount: 600,
    subtotal: 2097,
    code: "STUDIO15",
    saving: 315,
    count: 3,
    delivery: 0,
    total: 1782,
  });
});
test("charge through ₹999; drop ineligible codes and never bill an empty bag", () => {
  const b = bill({ lines: [{ ...line, id: 8 }], code: "STUDIO15" }, now);
  assert.equal(b.code, "");
  assert.equal(b.total, 1048);
  assert.equal(bill({ lines: [], code: "INK10" }, now).total, 0);
  assert.equal(money(123499), "₹1,23,499");
});
test("minimum is inclusive, percentage is capped and expiry follows IST", () => {
  const flat = offers[1];
  assert.equal(deal(flat, 998, now).saving, 0);
  assert.equal(deal(flat, 999, now).saving, 150);
  assert.equal(
    deal(offers[0], 5000, Date.parse("2028-01-28T18:29:59Z")).saving,
    150,
  );
  assert.equal(
    deal(offers[0], 5000, Date.parse("2028-01-28T18:30:00Z")).saving,
    0,
  );
});
