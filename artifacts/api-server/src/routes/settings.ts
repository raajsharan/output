import { Router, type IRouter, Request, Response } from "express";
import { db, appSettings, pool } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth, requireAdmin } from "./auth";

const router: IRouter = Router();

async function getSetting(key: string): Promise<string | null> {
  const [row] = await db.select().from(appSettings).where(eq(appSettings.key, key));
  return row?.value ?? null;
}

async function setSetting(key: string, value: string) {
  await db
    .insert(appSettings)
    .values({ key, value })
    .onConflictDoUpdate({ target: appSettings.key, set: { value, updated_at: new Date() } });
}

router.get("/branding", requireAuth, async (_req: Request, res: Response) => {
  const app_name = (await getSetting("app_name")) ?? "InfraInventory";
  const logo_url = await getSetting("logo_url");
  res.json({ app_name, logo_url });
});

router.put("/branding", requireAdmin, async (req: Request, res: Response) => {
  const { app_name, logo_url } = req.body;
  if (app_name) await setSetting("app_name", app_name);
  if (logo_url !== undefined) await setSetting("logo_url", logo_url ?? "");
  const updated_app_name = (await getSetting("app_name")) ?? "InfraInventory";
  const updated_logo_url = await getSetting("logo_url");
  res.json({ app_name: updated_app_name, logo_url: updated_logo_url });
});

router.get("/visibility", requireAuth, async (_req: Request, res: Response) => {
  const show_dashboard = (await getSetting("show_dashboard")) !== "false";
  const show_add_asset = (await getSetting("show_add_asset")) !== "false";
  const show_view_assets = (await getSetting("show_view_assets")) !== "false";
  const show_inventory_config = (await getSetting("show_inventory_config")) !== "false";
  const show_settings = (await getSetting("show_settings")) !== "false";
  const show_password = (await getSetting("show_password")) === "true";
  res.json({
    show_dashboard,
    show_add_asset,
    show_view_assets,
    show_inventory_config,
    show_settings,
    show_password,
  });
});

router.put("/visibility", requireAdmin, async (req: Request, res: Response) => {
  const { show_dashboard, show_add_asset, show_view_assets, show_inventory_config, show_settings, show_password } = req.body;
  if (show_dashboard !== undefined) await setSetting("show_dashboard", String(show_dashboard));
  if (show_add_asset !== undefined) await setSetting("show_add_asset", String(show_add_asset));
  if (show_view_assets !== undefined) await setSetting("show_view_assets", String(show_view_assets));
  if (show_inventory_config !== undefined) await setSetting("show_inventory_config", String(show_inventory_config));
  if (show_settings !== undefined) await setSetting("show_settings", String(show_settings));
  if (show_password !== undefined) await setSetting("show_password", String(show_password));
  res.json({
    show_dashboard: (await getSetting("show_dashboard")) !== "false",
    show_add_asset: (await getSetting("show_add_asset")) !== "false",
    show_view_assets: (await getSetting("show_view_assets")) !== "false",
    show_inventory_config: (await getSetting("show_inventory_config")) !== "false",
    show_settings: (await getSetting("show_settings")) !== "false",
    show_password: (await getSetting("show_password")) === "true",
  });
});

router.get("/db-check", requireAuth, async (_req: Request, res: Response) => {
  const database_url_set = !!process.env.DATABASE_URL;
  const start = Date.now();
  try {
    const client = await pool.connect();
    await client.query("SELECT 1");
    client.release();
    const latency_ms = Date.now() - start;
    res.json({ connected: true, message: "Database connected successfully", database_url_set, latency_ms });
  } catch (err: any) {
    res.json({ connected: false, message: err.message || "Connection failed", database_url_set, latency_ms: null });
  }
});

export default router;
