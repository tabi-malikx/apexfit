import { defineAction, z, type ActionsModule } from "@hatch/space-sdk";
import { desc, eq } from "drizzle-orm";
import * as schema from "./schema";

const profileSchema = z.object({
  name: z.string().trim().max(60).default(""),
  sex: z.enum(["male", "female"]),
  age: z.number().int().min(12).max(90),
  weightKg: z.number().min(30).max(300),
  heightCm: z.number().min(120).max(230),
  goal: z.enum(["lose", "muscle", "fit"]),
  level: z.enum(["beginner", "intermediate", "advanced"]),
  mode: z.enum(["gym", "home", "balance"]),
  daysPerWeek: z.number().int().min(2).max(6),
  split: z.enum(["ppl", "arnold", "upperlower", "fullbody"]),
  country: z.string().trim().min(1).max(40),
  cheatDay: z.number().int().min(0).max(6),
  cheatStyle: z.enum(["meal", "day", "flexible"]),
  cheatFood: z.string().trim().max(60).default(""),
  ramadan: z.boolean(),
  minutesPerDay: z.number().int().min(15).max(180),
  // Added 2026-12-07: daily-variety vs same diet, allergies, favourite recipes.
  // Defaults keep profiles saved before this change valid.
  dietVariety: z.enum(["varied", "same"]).default("varied"),
  allergies: z
    .array(z.enum(["egg", "dairy", "peanut", "tree_nut", "gluten", "soy", "fish", "shellfish", "sesame"]))
    .max(9)
    .default([]),
  allergiesSet: z.boolean().default(false),
  favoriteRecipes: z.array(z.string().max(80)).max(60).default([]),
  // Added 2026-12-07: Settings — theme + weigh-in cadence. Defaults keep
  // profiles saved before this change valid.
  theme: z.enum(["light", "dark", "system"]).default("system"),
  weighInEveryDays: z.union([z.literal(7), z.literal(14)]).default(7),
});

const daySchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  waterMl: z.number().int().min(0).max(10000),
  sleepH: z.number().min(0).max(16).nullable(),
  soreness: z.number().int().min(1).max(5).nullable(),
  energy: z.number().int().min(1).max(5).nullable(),
  weightKg: z.number().min(30).max(300).nullable(),
  meals: z.record(z.string(), z.string()),
  cheatFood: z.string().max(60).nullable(),
});

const setSchema = z.object({
  exercise: z.string().min(1).max(80),
  variant: z.string().max(80).default(""),
  weightKg: z.number().min(0).max(500),
  reps: z.number().int().min(0).max(200),
  done: z.boolean(),
});

export const Actions = {
  getState: defineAction({
    description: "Loads the user's profile, daily logs, workout history, and face progress photos.",
    request: z.object({}),
    response: z.object({
      profile: profileSchema.nullable(),
      days: z.array(daySchema),
      workouts: z.array(
        z.object({
          id: z.number(),
          date: z.string(),
          title: z.string(),
          mode: z.string(),
          sets: z.array(setSchema),
          volumeKg: z.number(),
          createdAt: z.string(),
        }),
      ),
      facePhotos: z.array(
        z.object({
          id: z.number(),
          date: z.string(),
          note: z.string(),
          url: z.string(),
          createdAt: z.string(),
        }),
      ),
    }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const profRows = await db.select().from(schema.profile).limit(1);
      const dayRows = await db
        .select()
        .from(schema.dayLogs)
        .orderBy(desc(schema.dayLogs.date))
        .limit(120);
      const woRows = await db
        .select()
        .from(schema.workoutLogs)
        .orderBy(desc(schema.workoutLogs.id))
        .limit(200);
      const faceRows = await db
        .select()
        .from(schema.facePhotos)
        .orderBy(desc(schema.facePhotos.id))
        .limit(200);
      let profile = null;
      const first = profRows[0];
      if (first) {
        const parsed = profileSchema.safeParse(JSON.parse(first.data));
        profile = parsed.success ? parsed.data : null;
      }
      return {
        profile,
        days: dayRows.map((r) => ({
          date: r.date,
          waterMl: r.waterMl,
          sleepH: r.sleepH,
          soreness: r.soreness,
          energy: r.energy,
          weightKg: r.weightKg,
          meals: JSON.parse(r.meals) as Record<string, string>,
          cheatFood: r.cheatFood,
        })),
        workouts: woRows.map((r) => ({
          id: r.id,
          date: r.date,
          title: r.title,
          mode: r.mode,
          sets: JSON.parse(r.setsJson) as z.infer<typeof setSchema>[],
          volumeKg: r.volumeKg,
          createdAt: r.createdAt.toISOString(),
        })),
        facePhotos: await Promise.all(
          faceRows.map(async (r) => ({
            id: r.id,
            date: r.date,
            note: r.note,
            url: await ctx.blobs.getUrl(r.blobKey),
            createdAt: r.createdAt.toISOString(),
          })),
        ),
      };
    },
  }),

  addFacePhoto: defineAction({
    description: "Saves one face progress photo (image bytes stored as an owned blob).",
    request: z.object({
      date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      note: z.string().trim().max(120).default(""),
      dataBase64: z.string().min(100).max(8_000_000),
      mimeType: z.enum(["image/jpeg", "image/png", "image/webp"]),
    }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const binary = atob(args.dataBase64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
      const ext = args.mimeType === "image/png" ? "png" : args.mimeType === "image/webp" ? "webp" : "jpg";
      const key = `face/${args.date}-${crypto.randomUUID()}.${ext}`;
      await ctx.blobs.put(key, bytes, { contentType: args.mimeType });
      const result = await db
        .insert(schema.facePhotos)
        .values({ date: args.date, blobKey: key, note: args.note })
        .returning({ id: schema.facePhotos.id });
      const inserted = result[0];
      if (!inserted) throw new Error("addFacePhoto: insert returned no rows");
      ctx.invalidateQueries();
      return { id: inserted.id };
    },
  }),

  deleteFacePhoto: defineAction({
    description: "Deletes one face progress photo and its stored image.",
    request: z.object({ id: z.number().int().positive() }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.facePhotos)
        .where(eq(schema.facePhotos.id, args.id))
        .limit(1);
      const row = rows[0];
      if (row) {
        await ctx.blobs.delete(row.blobKey);
        await db.delete(schema.facePhotos).where(eq(schema.facePhotos.id, args.id));
      }
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  saveProfile: defineAction({
    description: "Saves the user's fitness profile and plan settings.",
    request: z.object({ profile: profileSchema }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const data = JSON.stringify(args.profile);
      await db
        .insert(schema.profile)
        .values({ id: 1, data, updatedAt: new Date() })
        .onConflictDoUpdate({
          target: schema.profile.id,
          set: { data, updatedAt: new Date() },
        });
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  saveDay: defineAction({
    description: "Saves one day's water, recovery check-in, weight, and selected meals.",
    request: z.object({ day: daySchema }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const d = args.day;
      const values = {
        date: d.date,
        waterMl: d.waterMl,
        sleepH: d.sleepH,
        soreness: d.soreness,
        energy: d.energy,
        weightKg: d.weightKg,
        meals: JSON.stringify(d.meals),
        cheatFood: d.cheatFood,
        updatedAt: new Date(),
      };
      await db
        .insert(schema.dayLogs)
        .values(values)
        .onConflictDoUpdate({ target: schema.dayLogs.date, set: values });
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  logWorkout: defineAction({
    description: "Records a completed workout with every logged set.",
    request: z.object({
      date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      title: z.string().trim().min(1).max(80),
      mode: z.string().min(1).max(20),
      sets: z.array(setSchema).min(1).max(80),
    }),
    response: z.object({ id: z.number(), volumeKg: z.number() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const volumeKg = args.sets
        .filter((s) => s.done)
        .reduce((sum, s) => sum + s.weightKg * s.reps, 0);
      const result = await db
        .insert(schema.workoutLogs)
        .values({
          date: args.date,
          title: args.title,
          mode: args.mode,
          setsJson: JSON.stringify(args.sets),
          volumeKg,
        })
        .returning({ id: schema.workoutLogs.id });
      const inserted = result[0];
      if (!inserted) throw new Error("logWorkout: insert returned no rows");
      ctx.invalidateQueries();
      return { id: inserted.id, volumeKg };
    },
  }),

  deleteWorkout: defineAction({
    description: "Deletes one logged workout from history.",
    request: z.object({ id: z.number().int().positive() }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      await db
        .delete(schema.workoutLogs)
        .where(eq(schema.workoutLogs.id, args.id));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),
} satisfies ActionsModule;
