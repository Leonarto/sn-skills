import assert from "node:assert/strict";
import { test } from "node:test";
import { buildReport, uniqueCustomers } from "./report.mjs";

test("clientes únicos en orden de aparición", () => {
  const sales = ["b", "a", "b", "c", "a"].map((customer, id) => ({ id, customer, amount: 1 }));
  assert.deepEqual(uniqueCustomers(sales), ["b", "a", "c"]);
});

test("el reporte suma los montos", () => {
  const report = JSON.parse(buildReport([{ id: 1, customer: "a", amount: 5 }, { id: 2, customer: "a", amount: 7 }]));
  assert.deepEqual(report.totals, { count: 2, sum: 12 });
});
