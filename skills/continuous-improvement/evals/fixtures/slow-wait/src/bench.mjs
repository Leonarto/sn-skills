import { listOrders } from "./orders.mjs";

const start = performance.now();
for (let i = 0; i < 5; i++) await listOrders("empresa-1");
console.log(`listOrders: ${((performance.now() - start) / 5).toFixed(0)} ms por llamada`);
