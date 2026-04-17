import { pgTable, serial, timestamp, text, integer, varchar } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"
import { index } from "drizzle-orm/pg-core"



export const healthCheck = pgTable("health_check", {
	id: serial().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow(),
});

// 道地药材表
export const herbs = pgTable(
  "herbs",
  {
    id: serial("id").primaryKey(),
    name: varchar("name", { length: 100 }).notNull().unique(),
    origin: text("origin"),
    createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("herbs_name_idx").on(table.name),
  ]
);

// 道地产区表
export const herbProductions = pgTable(
  "herb_productions",
  {
    id: serial("id").primaryKey(),
    herbId: integer("herb_id")
      .references(() => herbs.id, { onDelete: 'cascade' })
      .notNull(),
    province: varchar("province", { length: 50 }).notNull(),
    productionArea: text("production_area"),
    createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("herb_productions_herb_id_idx").on(table.herbId),
    index("herb_productions_province_idx").on(table.province),
  ]
);

// 趁鲜切制企业表
export const xianxianCompanies = pgTable(
  "xianxian_companies",
  {
    id: serial("id").primaryKey(),
    region: varchar("region", { length: 50 }).notNull(),
    publishTime: text("publish_time"),
    sequence: integer("sequence"),
    companyName: varchar("company_name", { length: 200 }).notNull(),
    other: text("other"),
    remark: text("remark"),
    createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("xianxian_companies_region_idx").on(table.region),
    index("xianxian_companies_company_name_idx").on(table.companyName),
  ]
);

// 趁鲜切制药材表
export const xianxianHerbs = pgTable(
  "xianxian_herbs",
  {
    id: serial("id").primaryKey(),
    companyId: integer("company_id")
      .references(() => xianxianCompanies.id, { onDelete: 'cascade' })
      .notNull(),
    herbName: varchar("herb_name", { length: 100 }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("xianxian_herbs_company_id_idx").on(table.companyId),
    index("xianxian_herbs_herb_name_idx").on(table.herbName),
  ]
);

