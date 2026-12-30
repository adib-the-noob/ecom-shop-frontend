import assert from "node:assert/strict";
import { test } from "node:test";
import { formatCart, MAX_LINES, parseCart, priced } from "./cart";
import { mobile, taka } from "./money";
import { optionGroups, pick } from "./options";
import { parseRecent, withRecent } from "./recent";

const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;

test("the cart survives its cookie and ignores nonsense", () => {
  const lines = [
    { product: id(1), variant: id(2), quantity: 3 },
    { product: id(1), variant: id(3), quantity: 999 },
  ];
  assert.deepEqual(parseCart(formatCart(lines)), lines);
  for (const bad of ["", "x", `${id(1)}.${id(2)}.0`, `${id(1)}.${id(2)}.-1`, `../${id(1)}.${id(2)}.1`, `${id(1)}.${id(2)}.1000`])
    assert.deepEqual(parseCart(bad), [], bad);
  const full = formatCart(Array.from({ length: 99 }, () => lines[1]));
  assert.equal(parseCart(full).length, MAX_LINES);
  assert.ok(encodeURIComponent(formatCart(parseCart(full))).length < 4000);
});

test("an amount can take two lots, each at its own price", () => {
  const forSale = [
    { price: 50000, remaining: 3 },
    { price: 55000, remaining: 10 },
  ];
  assert.deepEqual(priced(forSale, 3), { parts: [{ quantity: 3, price: 50000 }], total: 150000 });
  assert.deepEqual(priced(forSale, 5), {
    parts: [
      { quantity: 3, price: 50000 },
      { quantity: 2, price: 55000 },
    ],
    total: 260000,
  });
  assert.equal(priced([forSale[0], forSale[0]], 6).parts.length, 1);
  assert.equal(priced([], 1).total, 0);
});

test("choosing an option finds a variant for sale", () => {
  const variant = (name: string, isForSale = true) => ({ id: name, name, forSale: isForSale ? [1] : [] });
  const variants = [variant("Blue / M"), variant("Red / L"), variant("Red / M"), variant("Red / S", false)];
  const attributes = [
    { name: "Color", hasStock: true },
    { name: "Material", hasStock: false },
    { name: "Size", hasStock: true },
  ];
  const groups = optionGroups(attributes, variants);
  assert.deepEqual(groups.map((group) => [group.name, group.values]), [["Color", ["Blue", "Red"]], ["Size", ["M", "L", "S"]]]);
  assert.equal(pick(variants, groups, variants[0], 0, "Red")?.name, "Red / M");
  assert.equal(pick(variants, groups, variants[0], 1, "L")?.name, "Red / L");
  assert.equal(pick(variants, groups, undefined, 1, "S"), undefined);
  assert.deepEqual(optionGroups([], [variant("")]), []);
  assert.deepEqual(optionGroups(attributes, [variant("A / B / C")])[0].values, ["A / B / C"]);
});

test("mobile numbers and amounts are written the Bangladeshi way", () => {
  for (const good of ["01712345678", "+8801712-345678", "88 01712 345678"]) assert.equal(mobile(good), "+8801712345678");
  for (const bad of ["", "0171234567", "01212345678", "+4412345678901"]) assert.throws(() => mobile(bad));
  assert.equal(taka(12000000), "৳1,20,000");
  assert.equal(taka(9950), "৳99.50");
});

test("recent searches are listed once, the newest first", () => {
  const entry = (search: string) => ({ search, image: null });
  assert.deepEqual(withRecent([entry("bag"), entry("Shirt")], entry("shirt")), [entry("shirt"), entry("bag")]);
  assert.equal(withRecent(Array.from({ length: 8 }, (_, i) => entry(`${i}`)), entry("new")).length, 8);
  assert.deepEqual(parseRecent(JSON.stringify([entry("bag"), null, { search: 1 }])), [entry("bag")]);
  for (const bad of [null, "", "{", "{}", "null"]) assert.deepEqual(parseRecent(bad), [], String(bad));
});
