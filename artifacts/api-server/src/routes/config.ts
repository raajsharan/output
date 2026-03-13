import { Router, type IRouter, Request, Response } from "express";
import { db, assetTypes, osTypes, osVersions, departments, serverStatus, patchingSchedule, patchingType, locations } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth, requireAdmin } from "./auth";

const router: IRouter = Router();

const TABLE_MAP: Record<string, any> = {
  asset_types: assetTypes,
  os_types: osTypes,
  os_versions: osVersions,
  departments: departments,
  server_status: serverStatus,
  patching_schedule: patchingSchedule,
  patching_type: patchingType,
  locations: locations,
};

router.get("/:table", requireAuth, async (req: Request, res: Response) => {
  const table = TABLE_MAP[req.params.table];
  if (!table) {
    res.status(400).json({ error: "Invalid table" });
    return;
  }
  const items = await db.select().from(table).orderBy(table.name);
  res.json(items);
});

router.post("/:table", requireAuth, async (req: Request, res: Response) => {
  const table = TABLE_MAP[req.params.table];
  if (!table) {
    res.status(400).json({ error: "Invalid table" });
    return;
  }
  const { name, parent_id } = req.body;
  if (!name) {
    res.status(400).json({ error: "Name required" });
    return;
  }
  const values: any = { name };
  if (parent_id !== undefined && req.params.table === "os_versions") {
    values.parent_id = parent_id;
  }
  const [item] = await db.insert(table).values(values).returning();
  res.status(201).json(item);
});

router.put("/:table/:id", requireAuth, async (req: Request, res: Response) => {
  const table = TABLE_MAP[req.params.table];
  if (!table) {
    res.status(400).json({ error: "Invalid table" });
    return;
  }
  const id = Number(req.params.id);
  const { name, parent_id } = req.body;
  const updates: any = {};
  if (name) updates.name = name;
  if (parent_id !== undefined && req.params.table === "os_versions") {
    updates.parent_id = parent_id;
  }
  const [item] = await db.update(table).set(updates).where(eq(table.id, id)).returning();
  if (!item) {
    res.status(404).json({ error: "Item not found" });
    return;
  }
  res.json(item);
});

router.delete("/:table/:id", requireAuth, async (req: Request, res: Response) => {
  const table = TABLE_MAP[req.params.table];
  if (!table) {
    res.status(400).json({ error: "Invalid table" });
    return;
  }
  const id = Number(req.params.id);
  await db.delete(table).where(eq(table.id, id));
  res.json({ success: true, message: "Item deleted" });
});

export default router;
