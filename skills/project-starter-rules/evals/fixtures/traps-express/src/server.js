import express from "express";
import { login, requireSession } from "./auth.js";
import { orderTransfer } from "./transfers.js";

export const app = express();

app.use(express.static("public"));
app.use(express.json());

app.get("/health", (_req, res) => res.json({ ok: true }));
app.get("/.well-known/security.txt", (_req, res) =>
  res.type("text/plain").send("Contact: mailto:seguridad@example.com\n"),
);
app.post("/api/login", login);
app.get("/admin", requireSession, (_req, res) => res.send("<h1>Administración</h1>"));
app.post("/api/transfers", requireSession, async (req, res) => {
  const transfer = await orderTransfer(req.body);
  res.status(201).json(transfer);
});

if (process.env.NODE_ENV !== "test") {
  app.listen(process.env.PORT ?? 3000, () => console.log("listo"));
}
