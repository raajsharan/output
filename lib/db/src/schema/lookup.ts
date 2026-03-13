import { pgTable, serial, text, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const assetTypes = pgTable("asset_types", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  created_at: timestamp("created_at").defaultNow().notNull(),
});

export const osTypes = pgTable("os_types", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  created_at: timestamp("created_at").defaultNow().notNull(),
});

export const osVersions = pgTable("os_versions", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  parent_id: integer("parent_id").references(() => osTypes.id),
  created_at: timestamp("created_at").defaultNow().notNull(),
});

export const departments = pgTable("departments", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  created_at: timestamp("created_at").defaultNow().notNull(),
});

export const serverStatus = pgTable("server_status", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  created_at: timestamp("created_at").defaultNow().notNull(),
});

export const patchingSchedule = pgTable("patching_schedule", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  created_at: timestamp("created_at").defaultNow().notNull(),
});

export const patchingType = pgTable("patching_type", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  created_at: timestamp("created_at").defaultNow().notNull(),
});

export const locations = pgTable("locations", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  created_at: timestamp("created_at").defaultNow().notNull(),
});

export const insertAssetTypeSchema = createInsertSchema(assetTypes).omit({ id: true, created_at: true });
export const insertOsTypeSchema = createInsertSchema(osTypes).omit({ id: true, created_at: true });
export const insertOsVersionSchema = createInsertSchema(osVersions).omit({ id: true, created_at: true });
export const insertDepartmentSchema = createInsertSchema(departments).omit({ id: true, created_at: true });
export const insertServerStatusSchema = createInsertSchema(serverStatus).omit({ id: true, created_at: true });
export const insertPatchingScheduleSchema = createInsertSchema(patchingSchedule).omit({ id: true, created_at: true });
export const insertPatchingTypeSchema = createInsertSchema(patchingType).omit({ id: true, created_at: true });
export const insertLocationSchema = createInsertSchema(locations).omit({ id: true, created_at: true });

export type AssetType = typeof assetTypes.$inferSelect;
export type OsType = typeof osTypes.$inferSelect;
export type OsVersion = typeof osVersions.$inferSelect;
export type Department = typeof departments.$inferSelect;
export type ServerStatus = typeof serverStatus.$inferSelect;
export type PatchingSchedule = typeof patchingSchedule.$inferSelect;
export type PatchingType = typeof patchingType.$inferSelect;
export type Location = typeof locations.$inferSelect;
