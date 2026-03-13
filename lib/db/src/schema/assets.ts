import { pgTable, serial, text, boolean, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { assetTypes, osTypes, osVersions, departments, serverStatus, patchingSchedule, patchingType, locations } from "./lookup";

export const assets = pgTable("assets", {
  id: serial("id").primaryKey(),
  vm_name: text("vm_name").notNull(),
  os_hostname: text("os_hostname").notNull(),
  ip_address: text("ip_address").notNull(),
  asset_type_id: integer("asset_type_id").references(() => assetTypes.id),
  os_type_id: integer("os_type_id").references(() => osTypes.id),
  os_version_id: integer("os_version_id").references(() => osVersions.id),
  assigned_user: text("assigned_user"),
  department_id: integer("department_id").references(() => departments.id),
  business_purpose: text("business_purpose"),
  server_status_id: integer("server_status_id").references(() => serverStatus.id),
  me_installed_status: boolean("me_installed_status").default(false),
  tenable_installed_status: boolean("tenable_installed_status").default(false),
  patching_schedule_id: integer("patching_schedule_id").references(() => patchingSchedule.id),
  patching_type_id: integer("patching_type_id").references(() => patchingType.id),
  location_id: integer("location_id").references(() => locations.id),
  additional_remarks: text("additional_remarks"),
  serial_no: text("serial_no"),
  idrac_enabled: boolean("idrac_enabled").default(false),
  idrac_ip: text("idrac_ip"),
  eol_status: text("eol_status"),
  server_patch_type: text("server_patch_type"),
  asset_username: text("asset_username"),
  asset_password: text("asset_password"),
  created_at: timestamp("created_at").defaultNow().notNull(),
  updated_at: timestamp("updated_at").defaultNow().notNull(),
});

export const insertAssetSchema = createInsertSchema(assets).omit({ id: true, created_at: true, updated_at: true });
export type Asset = typeof assets.$inferSelect;
export type InsertAsset = z.infer<typeof insertAssetSchema>;
