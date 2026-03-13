import { Router, type IRouter, Request, Response } from "express";
import { db, assets, assetTypes, osTypes, osVersions, departments, serverStatus, patchingSchedule, patchingType, locations } from "@workspace/db";
import { eq, ilike, and, or, count, sql } from "drizzle-orm";
import multer from "multer";
import { createReadStream } from "fs";
import csv from "csv-parser";
import { requireAuth } from "./auth";

const router: IRouter = Router();
const upload = multer({ dest: "/tmp/uploads/" });

function buildAssetQuery(filters: {
  search?: string;
  location_id?: number;
  department_id?: number;
  server_status_id?: number;
  asset_type_id?: number;
}) {
  const conditions: any[] = [];
  if (filters.search) {
    conditions.push(
      or(
        ilike(assets.os_hostname, `%${filters.search}%`),
        ilike(assets.ip_address, `%${filters.search}%`),
        ilike(assets.assigned_user, `%${filters.search}%`),
        ilike(assets.vm_name, `%${filters.search}%`)
      )
    );
  }
  if (filters.location_id) conditions.push(eq(assets.location_id, filters.location_id));
  if (filters.department_id) conditions.push(eq(assets.department_id, filters.department_id));
  if (filters.server_status_id) conditions.push(eq(assets.server_status_id, filters.server_status_id));
  if (filters.asset_type_id) conditions.push(eq(assets.asset_type_id, filters.asset_type_id));
  return conditions.length > 0 ? and(...conditions) : undefined;
}

router.get("/", requireAuth, async (req: Request, res: Response) => {
  const search = req.query.search as string | undefined;
  const location_id = req.query.location_id ? Number(req.query.location_id) : undefined;
  const department_id = req.query.department_id ? Number(req.query.department_id) : undefined;
  const server_status_id = req.query.server_status_id ? Number(req.query.server_status_id) : undefined;
  const asset_type_id = req.query.asset_type_id ? Number(req.query.asset_type_id) : undefined;
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Number(req.query.limit) || 20);
  const offset = (page - 1) * limit;

  const whereClause = buildAssetQuery({ search, location_id, department_id, server_status_id, asset_type_id });

  const [countRow] = await db
    .select({ count: count() })
    .from(assets)
    .where(whereClause);
  const total = Number(countRow.count);

  const rows = await db
    .select({
      id: assets.id,
      vm_name: assets.vm_name,
      os_hostname: assets.os_hostname,
      ip_address: assets.ip_address,
      asset_type_id: assets.asset_type_id,
      asset_type_name: assetTypes.name,
      os_type_id: assets.os_type_id,
      os_type_name: osTypes.name,
      os_version_id: assets.os_version_id,
      os_version_name: osVersions.name,
      assigned_user: assets.assigned_user,
      department_id: assets.department_id,
      department_name: departments.name,
      business_purpose: assets.business_purpose,
      server_status_id: assets.server_status_id,
      server_status_name: serverStatus.name,
      me_installed_status: assets.me_installed_status,
      tenable_installed_status: assets.tenable_installed_status,
      patching_schedule_id: assets.patching_schedule_id,
      patching_schedule_name: patchingSchedule.name,
      patching_type_id: assets.patching_type_id,
      patching_type_name: patchingType.name,
      location_id: assets.location_id,
      location_name: locations.name,
      additional_remarks: assets.additional_remarks,
      serial_no: assets.serial_no,
      idrac_enabled: assets.idrac_enabled,
      idrac_ip: assets.idrac_ip,
      eol_status: assets.eol_status,
      server_patch_type: assets.server_patch_type,
      asset_username: assets.asset_username,
      asset_password: assets.asset_password,
      created_at: assets.created_at,
      updated_at: assets.updated_at,
    })
    .from(assets)
    .leftJoin(assetTypes, eq(assets.asset_type_id, assetTypes.id))
    .leftJoin(osTypes, eq(assets.os_type_id, osTypes.id))
    .leftJoin(osVersions, eq(assets.os_version_id, osVersions.id))
    .leftJoin(departments, eq(assets.department_id, departments.id))
    .leftJoin(serverStatus, eq(assets.server_status_id, serverStatus.id))
    .leftJoin(patchingSchedule, eq(assets.patching_schedule_id, patchingSchedule.id))
    .leftJoin(patchingType, eq(assets.patching_type_id, patchingType.id))
    .leftJoin(locations, eq(assets.location_id, locations.id))
    .where(whereClause)
    .limit(limit)
    .offset(offset)
    .orderBy(assets.created_at);

  res.json({
    assets: rows,
    total,
    page,
    limit,
    total_pages: Math.ceil(total / limit),
  });
});

router.get("/:id", requireAuth, async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const [row] = await db
    .select({
      id: assets.id,
      vm_name: assets.vm_name,
      os_hostname: assets.os_hostname,
      ip_address: assets.ip_address,
      asset_type_id: assets.asset_type_id,
      asset_type_name: assetTypes.name,
      os_type_id: assets.os_type_id,
      os_type_name: osTypes.name,
      os_version_id: assets.os_version_id,
      os_version_name: osVersions.name,
      assigned_user: assets.assigned_user,
      department_id: assets.department_id,
      department_name: departments.name,
      business_purpose: assets.business_purpose,
      server_status_id: assets.server_status_id,
      server_status_name: serverStatus.name,
      me_installed_status: assets.me_installed_status,
      tenable_installed_status: assets.tenable_installed_status,
      patching_schedule_id: assets.patching_schedule_id,
      patching_schedule_name: patchingSchedule.name,
      patching_type_id: assets.patching_type_id,
      patching_type_name: patchingType.name,
      location_id: assets.location_id,
      location_name: locations.name,
      additional_remarks: assets.additional_remarks,
      serial_no: assets.serial_no,
      idrac_enabled: assets.idrac_enabled,
      idrac_ip: assets.idrac_ip,
      eol_status: assets.eol_status,
      server_patch_type: assets.server_patch_type,
      asset_username: assets.asset_username,
      asset_password: assets.asset_password,
      created_at: assets.created_at,
      updated_at: assets.updated_at,
    })
    .from(assets)
    .leftJoin(assetTypes, eq(assets.asset_type_id, assetTypes.id))
    .leftJoin(osTypes, eq(assets.os_type_id, osTypes.id))
    .leftJoin(osVersions, eq(assets.os_version_id, osVersions.id))
    .leftJoin(departments, eq(assets.department_id, departments.id))
    .leftJoin(serverStatus, eq(assets.server_status_id, serverStatus.id))
    .leftJoin(patchingSchedule, eq(assets.patching_schedule_id, patchingSchedule.id))
    .leftJoin(patchingType, eq(assets.patching_type_id, patchingType.id))
    .leftJoin(locations, eq(assets.location_id, locations.id))
    .where(eq(assets.id, id));

  if (!row) {
    res.status(404).json({ error: "Asset not found" });
    return;
  }
  res.json(row);
});

router.post("/", requireAuth, async (req: Request, res: Response) => {
  const body = req.body;
  const [asset] = await db.insert(assets).values({
    vm_name: body.vm_name,
    os_hostname: body.os_hostname,
    ip_address: body.ip_address,
    asset_type_id: body.asset_type_id || null,
    os_type_id: body.os_type_id || null,
    os_version_id: body.os_version_id || null,
    assigned_user: body.assigned_user || null,
    department_id: body.department_id || null,
    business_purpose: body.business_purpose || null,
    server_status_id: body.server_status_id || null,
    me_installed_status: body.me_installed_status ?? false,
    tenable_installed_status: body.tenable_installed_status ?? false,
    patching_schedule_id: body.patching_schedule_id || null,
    patching_type_id: body.patching_type_id || null,
    location_id: body.location_id || null,
    additional_remarks: body.additional_remarks || null,
    serial_no: body.serial_no || null,
    idrac_enabled: body.idrac_enabled ?? false,
    idrac_ip: body.idrac_ip || null,
    eol_status: body.eol_status || null,
    server_patch_type: body.server_patch_type || null,
    asset_username: body.asset_username || null,
    asset_password: body.asset_password || null,
  }).returning();
  res.status(201).json(asset);
});

router.put("/:id", requireAuth, async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const body = req.body;
  const [asset] = await db.update(assets).set({
    vm_name: body.vm_name,
    os_hostname: body.os_hostname,
    ip_address: body.ip_address,
    asset_type_id: body.asset_type_id || null,
    os_type_id: body.os_type_id || null,
    os_version_id: body.os_version_id || null,
    assigned_user: body.assigned_user || null,
    department_id: body.department_id || null,
    business_purpose: body.business_purpose || null,
    server_status_id: body.server_status_id || null,
    me_installed_status: body.me_installed_status ?? false,
    tenable_installed_status: body.tenable_installed_status ?? false,
    patching_schedule_id: body.patching_schedule_id || null,
    patching_type_id: body.patching_type_id || null,
    location_id: body.location_id || null,
    additional_remarks: body.additional_remarks || null,
    serial_no: body.serial_no || null,
    idrac_enabled: body.idrac_enabled ?? false,
    idrac_ip: body.idrac_ip || null,
    eol_status: body.eol_status || null,
    server_patch_type: body.server_patch_type || null,
    asset_username: body.asset_username || null,
    asset_password: body.asset_password || null,
    updated_at: new Date(),
  }).where(eq(assets.id, id)).returning();
  if (!asset) {
    res.status(404).json({ error: "Asset not found" });
    return;
  }
  res.json(asset);
});

router.delete("/:id", requireAuth, async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  await db.delete(assets).where(eq(assets.id, id));
  res.json({ success: true, message: "Asset deleted" });
});

router.post("/import", requireAuth, upload.single("file"), async (req: Request, res: Response) => {
  if (!req.file) {
    res.status(400).json({ error: "No file uploaded" });
    return;
  }
  const results: any[] = [];
  const errors: string[] = [];

  await new Promise<void>((resolve) => {
    createReadStream(req.file!.path)
      .pipe(csv())
      .on("data", (data: any) => results.push(data))
      .on("end", resolve)
      .on("error", (err: any) => {
        errors.push(err.message);
        resolve();
      });
  });

  let imported = 0;
  for (let i = 0; i < results.length; i++) {
    const row = results[i];
    try {
      if (!row.vm_name || !row.os_hostname || !row.ip_address) {
        errors.push(`Row ${i + 2}: Missing required fields (vm_name, os_hostname, ip_address)`);
        continue;
      }
      await db.insert(assets).values({
        vm_name: row.vm_name,
        os_hostname: row.os_hostname,
        ip_address: row.ip_address,
        assigned_user: row.assigned_user || null,
        business_purpose: row.business_purpose || null,
        additional_remarks: row.additional_remarks || null,
        serial_no: row.serial_no || null,
        idrac_enabled: row.idrac_enabled === "true" || row.idrac_enabled === "yes",
        idrac_ip: row.idrac_ip || null,
        eol_status: row.eol_status || null,
        server_patch_type: row.server_patch_type || null,
        asset_username: row.asset_username || null,
        asset_password: row.asset_password || null,
        me_installed_status: row.me_installed_status === "true" || row.me_installed_status === "yes",
        tenable_installed_status: row.tenable_installed_status === "true" || row.tenable_installed_status === "yes",
      });
      imported++;
    } catch (err: any) {
      errors.push(`Row ${i + 2}: ${err.message}`);
    }
  }

  res.json({ imported, errors, total: results.length });
});

export default router;
