import { Router, type IRouter, Request, Response } from "express";
import { db, users } from "@workspace/db";
import { eq } from "drizzle-orm";
import bcryptjs from "bcryptjs";
import jwt from "jsonwebtoken";

const router: IRouter = Router();
const JWT_SECRET = process.env.JWT_SECRET || "infra-inventory-secret-2024";

export function requireAuth(req: Request, res: Response, next: any) {
  const auth = req.headers.authorization;
  if (!auth?.startsWith("Bearer ")) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const token = auth.slice(7);
  try {
    const payload = jwt.verify(token, JWT_SECRET) as any;
    (req as any).user = payload;
    next();
  } catch {
    res.status(401).json({ error: "Invalid token" });
  }
}

export function requireAdmin(req: Request, res: Response, next: any) {
  requireAuth(req, res, () => {
    if ((req as any).user?.role !== "admin") {
      res.status(403).json({ error: "Forbidden" });
      return;
    }
    next();
  });
}

router.post("/login", async (req: Request, res: Response) => {
  const { email, password } = req.body;
  if (!email || !password) {
    res.status(400).json({ error: "Email and password required" });
    return;
  }
  const [user] = await db.select().from(users).where(eq(users.email, email));
  if (!user) {
    res.status(401).json({ error: "Invalid credentials" });
    return;
  }
  const valid = await bcryptjs.compare(password, user.password_hash);
  if (!valid) {
    res.status(401).json({ error: "Invalid credentials" });
    return;
  }
  const token = jwt.sign(
    { id: user.id, email: user.email, role: user.role, name: user.name },
    JWT_SECRET,
    { expiresIn: "7d" }
  );
  res.json({
    token,
    user: { id: user.id, email: user.email, name: user.name, role: user.role, created_at: user.created_at },
  });
});

router.post("/register", async (req: Request, res: Response) => {
  const { email, password, name, role } = req.body;
  if (!email || !password || !name) {
    res.status(400).json({ error: "Email, password, and name required" });
    return;
  }
  const [existing] = await db.select().from(users).where(eq(users.email, email));
  if (existing) {
    res.status(400).json({ error: "Email already registered" });
    return;
  }
  const password_hash = await bcryptjs.hash(password, 10);
  const assignedRole = role || "read_only";
  const [user] = await db.insert(users).values({ email, password_hash, name, role: assignedRole }).returning();
  const token = jwt.sign(
    { id: user.id, email: user.email, role: user.role, name: user.name },
    JWT_SECRET,
    { expiresIn: "7d" }
  );
  res.json({
    token,
    user: { id: user.id, email: user.email, name: user.name, role: user.role, created_at: user.created_at },
  });
});

router.get("/me", requireAuth, async (req: Request, res: Response) => {
  const userId = (req as any).user.id;
  const [user] = await db.select().from(users).where(eq(users.id, userId));
  if (!user) {
    res.status(401).json({ error: "User not found" });
    return;
  }
  res.json({ id: user.id, email: user.email, name: user.name, role: user.role, created_at: user.created_at });
});

router.post("/logout", (_req: Request, res: Response) => {
  res.json({ success: true, message: "Logged out" });
});

router.get("/users", requireAdmin, async (_req: Request, res: Response) => {
  const allUsers = await db.select({
    id: users.id,
    email: users.email,
    name: users.name,
    role: users.role,
    created_at: users.created_at,
  }).from(users);
  res.json(allUsers);
});

router.put("/users/:id", requireAdmin, async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const { name, role, email } = req.body;
  const updates: Partial<{ name: string; role: string; email: string }> = {};
  if (name) updates.name = name;
  if (role) updates.role = role;
  if (email) updates.email = email;
  const [user] = await db.update(users).set(updates).where(eq(users.id, id)).returning();
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }
  res.json({ id: user.id, email: user.email, name: user.name, role: user.role, created_at: user.created_at });
});

router.delete("/users/:id", requireAdmin, async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  await db.delete(users).where(eq(users.id, id));
  res.json({ success: true, message: "User deleted" });
});

export default router;
