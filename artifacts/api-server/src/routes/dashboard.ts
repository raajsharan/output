import { Router, type IRouter, Request, Response } from "express";
import { db, assets, assetTypes, serverStatus, patchingType, locations } from "@workspace/db";
import { eq, count, sql } from "drizzle-orm";
import { requireAuth } from "./auth";

const router: IRouter = Router();

router.get("/summary", requireAuth, async (_req: Request, res: Response) => {
  const [totalRow] = await db.select({ count: count() }).from(assets);
  const total_assets = Number(totalRow.count);

  const assetTypeCounts = await db
    .select({ name: assetTypes.name, count: count() })
    .from(assets)
    .leftJoin(assetTypes, eq(assets.asset_type_id, assetTypes.id))
    .groupBy(assetTypes.name);

  let vm_count = 0;
  let physical_server_count = 0;
  for (const row of assetTypeCounts) {
    if (row.name?.toLowerCase().includes("vm")) vm_count += Number(row.count);
    else if (row.name?.toLowerCase().includes("physical")) physical_server_count += Number(row.count);
  }

  const [meRow] = await db.select({ count: count() }).from(assets).where(eq(assets.me_installed_status, true));
  const me_installed_count = Number(meRow.count);

  const [tenableRow] = await db.select({ count: count() }).from(assets).where(eq(assets.tenable_installed_status, true));
  const tenable_installed_count = Number(tenableRow.count);

  const patchTypeCounts = await db
    .select({ name: patchingType.name, count: count() })
    .from(assets)
    .leftJoin(patchingType, eq(assets.patching_type_id, patchingType.id))
    .groupBy(patchingType.name);

  let auto_patch_count = 0;
  let manual_patch_count = 0;
  for (const row of patchTypeCounts) {
    if (row.name?.toLowerCase() === "auto") auto_patch_count += Number(row.count);
    else if (row.name?.toLowerCase() === "manual") manual_patch_count += Number(row.count);
  }

  const statusCounts = await db
    .select({ name: serverStatus.name, count: count() })
    .from(assets)
    .leftJoin(serverStatus, eq(assets.server_status_id, serverStatus.id))
    .groupBy(serverStatus.name);

  let alive_servers = 0;
  let powered_off_servers = 0;
  let not_alive_servers = 0;
  for (const row of statusCounts) {
    const name = row.name?.toLowerCase() || "";
    if (name === "alive") alive_servers = Number(row.count);
    else if (name.includes("powered")) powered_off_servers = Number(row.count);
    else if (name.includes("not alive")) not_alive_servers = Number(row.count);
  }

  const locationRows = await db
    .select({ location: locations.name, count: count() })
    .from(assets)
    .leftJoin(locations, eq(assets.location_id, locations.id))
    .groupBy(locations.name);

  const location_distribution = locationRows
    .filter((r) => r.location)
    .map((r) => ({ location: r.location!, count: Number(r.count) }));

  res.json({
    total_assets,
    vm_count,
    physical_server_count,
    me_installed_count,
    tenable_installed_count,
    auto_patch_count,
    manual_patch_count,
    alive_servers,
    powered_off_servers,
    not_alive_servers,
    location_distribution,
  });
});

export default router;
