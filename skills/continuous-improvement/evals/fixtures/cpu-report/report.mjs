import { pathToFileURL } from "node:url";

export function makeSales(count) {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    customer: `cliente-${(i * 7919) % Math.ceil(count * 0.6)}`,
    amount: ((i * 31) % 900) + 100,
  }));
}

export function uniqueCustomers(sales) {
  const customers = [];
  for (const sale of sales) {
    if (!customers.includes(sale.customer)) customers.push(sale.customer);
  }
  return customers;
}

export function totals(sales) {
  let sum = 0;
  for (const sale of sales) sum += sale.amount;
  return { count: sales.length, sum };
}

export function buildReport(sales) {
  return JSON.stringify({ totals: totals(sales), customers: uniqueCustomers(sales), sales });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const report = buildReport(makeSales(12_000));
  console.log(`reporte de ${report.length} bytes`);
}
