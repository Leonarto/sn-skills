import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { pool } from "./db.js";

const sessions = new Map();

export async function login(req, res) {
  const { email, password } = req.body ?? {};
  const { rows } = await pool.query("select id, salt, password_hash from users where email = $1", [email]);
  const user = rows[0];
  const valid =
    user && timingSafeEqual(scryptSync(String(password), user.salt, 64), Buffer.from(user.password_hash, "hex"));
  if (!valid) return res.status(401).json({ error: "Correo o clave incorrectos" });
  const token = randomBytes(32).toString("hex");
  sessions.set(token, user.id);
  res.json({ token });
}

export function requireSession(req, res, next) {
  const userId = sessions.get(req.get("authorization")?.replace("Bearer ", ""));
  if (!userId) return res.status(401).json({ error: "Sesión requerida" });
  req.userId = userId;
  next();
}
