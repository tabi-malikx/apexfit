import { integer, real, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const profile = sqliteTable("profile", {
  id: integer("id").primaryKey(),
  data: text("data").notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const dayLogs = sqliteTable("day_logs", {
  date: text("date").primaryKey(),
  waterMl: integer("water_ml").notNull().default(0),
  sleepH: real("sleep_h"),
  soreness: integer("soreness"),
  energy: integer("energy"),
  weightKg: real("weight_kg"),
  meals: text("meals").notNull().default("{}"),
  cheatFood: text("cheat_food"),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const facePhotos = sqliteTable("face_photos", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  date: text("date").notNull(),
  blobKey: text("blob_key").notNull(),
  note: text("note").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const workoutLogs = sqliteTable("workout_logs", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  date: text("date").notNull(),
  title: text("title").notNull(),
  mode: text("mode").notNull(),
  setsJson: text("sets_json").notNull(),
  volumeKg: real("volume_kg").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});
