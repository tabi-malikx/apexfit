import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { SafeAreaTopScrim, fileToBase64 } from "@hatch/space-sdk/client";
import { api, type ApiResponse } from "./api";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import type { Actions } from "../../server/src/actions";
import {
ALLERGENS, BALANCE_SEQUENCE, CHEAT_FOODS, COUNTRIES, GYM_SESSIONS, HOME_SEQUENCE,
HOME_SESSIONS, RECIPES, SLOTS, SPLITS, allergenLabel, allergensIn, isAllergySafe,
mealAllergens, recipeAllergens,
type Allergen, type Exercise, type Meal, type Recipe, type Session, type Slot
} from "./data";
import heroImg from "./assets/hero.jpg";
import benchImg from "./assets/bench.jpg";
import squatImg from "./assets/squat.jpg";
import deadliftImg from "./assets/deadlift.jpg";
import pulldownImg from "./assets/pulldown.jpg";
import shoulderImg from "./assets/shoulder.jpg";
import legpressImg from "./assets/legpress.jpg";
import curlImg from "./assets/curl.jpg";
import pushupImg from "./assets/pushup.jpg";
import plankImg from "./assets/plank.jpg";
import biryaniImg from "./assets/biryani.jpg";
import tikkaImg from "./assets/tikka.jpg";
import faceImg from "./assets/face-real.jpg";
import { MEAL_IMAGES, RECIPE_IMAGES } from "./foodImages";
import { ExerciseClip, FormClipPanel } from "./exerciseClips";
import { EXERCISE_IMAGES } from "./exerciseImages";

const FIELDS = actionFields<typeof Actions>();

type State = ApiResponse<typeof api, "getState">;
type Profile = NonNullable<State["profile"]>;
type Day = State["days"][number];
type Workout = State["workouts"][number];
type FacePhoto = State["facePhotos"][number];
type Tab = "today" | "train" | "food" | "recipes" | "face" | "progress";

const DAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const DAY_FULL = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

function dateKey(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}
function mondayIndex(d: Date): number {
  return (d.getDay() + 6) % 7;
}
function weekDates(): Date[] {
  const now = new Date();
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - mondayIndex(now));
  return Array.from({ length: 7 }, (_, i) =>
    new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i));
}

function dayNumber(d: Date): number {
  return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
}

/** Meals in a slot that are safe for the user's allergies. */
function safeMeals(p: Profile, slot: Slot): Meal[] {
  const catalog = COUNTRIES[p.country] ?? COUNTRIES.Pakistan;
  return (catalog?.[slot] ?? []).filter((m) => isAllergySafe(mealAllergens(m), p.allergies));
}

/** The menu the app serves for a date. "varied" rotates every slot daily so
 *  the diet changes day to day; "same" serves the identical menu daily.
 *  A manual pick for that day always wins (unless it clashes with allergies). */
function effectiveMeals(p: Profile, manual: Record<string, string>, date: Date): Record<Slot, string> {
  const out = {} as Record<Slot, string>;
  SLOTS.forEach(({ key }, i) => {
    const safe = safeMeals(p, key);
    const picked = safe.find((m) => m.name === manual[key]);
    if (picked) { out[key] = picked.name; return; }
    if (!safe.length) { out[key] = ""; return; }
    const idx = p.dietVariety === "same" ? 0 : (dayNumber(date) + i) % safe.length;
    out[key] = safe[idx]?.name ?? "";
  });
  return out;
}

/** One allergy-safe recipe per day, preferring the user's country, rotating daily. */
function recipeOfDay(p: Profile, date: Date): Recipe | null {
  const safe = RECIPES.filter((r) => isAllergySafe(recipeAllergens(r), p.allergies));
  const pool = safe.filter((r) => r.country === p.country);
  const list = pool.length ? pool : safe;
  return list.length ? (list[dayNumber(date) % list.length] ?? null) : null;
}

function targets(p: Profile) {
  const bmr = 10 * p.weightKg + 6.25 * p.heightCm - 5 * p.age + (p.sex === "male" ? 5 : -161);
  const activity = [1.3, 1.375, 1.45, 1.55, 1.65, 1.75][Math.min(p.daysPerWeek, 6) - 1] ?? 1.55;
  const adj = p.goal === "lose" ? -450 : p.goal === "muscle" ? 300 : 0;
  const kcal = Math.round((bmr * activity + adj) / 10) * 10;
  const protein = Math.round(p.weightKg * (p.goal === "lose" ? 2.0 : p.goal === "muscle" ? 1.9 : 1.6));
  const waterMl = Math.round((p.weightKg * 35) / 250) * 250;
  return { kcal, protein, waterMl };
}

/** Apply the Settings theme choice. "system" follows the phone. */
function applyTheme(theme: Profile["theme"]) {
  document.documentElement.dataset.theme = theme;
  try { localStorage.setItem("apexfit-theme", theme); } catch { /* private mode */ }
}
function storedTheme(): Profile["theme"] {
  try {
    const t = localStorage.getItem("apexfit-theme");
    if (t === "light" || t === "dark" || t === "system") return t;
  } catch { /* private mode */ }
  return "system";
}

function fmtDate(key: string): string {
  return new Date(`${key}T00:00:00`).toLocaleDateString(undefined,
    { day: "numeric", month: "short", year: "numeric" });
}

/** Weekly / fortnightly weigh-in schedule from the last logged weight. */
function weighInStatus(p: Profile, days: Day[]) {
  const logged = days
    .filter((d) => d.weightKg !== null)
    .sort((a, b) => b.date.localeCompare(a.date));
  const last = logged[0] ?? null;
  if (!last) return { last: null, nextKey: null as string | null, due: true, overdueDays: 0 };
  const next = new Date(`${last.date}T00:00:00`);
  next.setDate(next.getDate() + p.weighInEveryDays);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diff = Math.round((today.getTime() - next.getTime()) / 86400000);
  return { last, nextKey: dateKey(next), due: diff >= 0, overdueDays: Math.max(0, diff) };
}

/** Sessions for Mon..Sun; null = rest (cheat day is always rest). */
function weekSchedule(p: Profile): (Session | null)[] {
  const available = [0, 1, 2, 3, 4, 5, 6].filter((d) => d !== p.cheatDay);
  const n = Math.min(p.daysPerWeek, 6);
  const trainingDays: number[] = [];
  if (n >= available.length) {
    trainingDays.push(...available);
  } else if (n === 1) {
    trainingDays.push(available[0] ?? 0);
  } else {
    for (let i = 0; i < n; i++) {
      const idx = Math.round((i * (available.length - 1)) / (n - 1));
      const day = available[idx];
      if (day !== undefined && !trainingDays.includes(day)) trainingDays.push(day);
    }
  }
  const sessions: Session[] = [];
  for (let i = 0; i < n; i++) {
    if (p.mode === "gym") {
      const seq = (SPLITS[p.split] ?? SPLITS.ppl)?.sequence ?? [];
      const key = seq[i % seq.length] ?? "pushA";
      const s = GYM_SESSIONS[key];
      if (s) sessions.push(s);
    } else if (p.mode === "home") {
      const key = HOME_SEQUENCE[i % HOME_SEQUENCE.length] ?? "homePush";
      const s = HOME_SESSIONS[key];
      if (s) sessions.push(s);
    } else {
      const item = BALANCE_SEQUENCE[i % BALANCE_SEQUENCE.length];
      const s = item ? (item.place === "gym" ? GYM_SESSIONS[item.key] : HOME_SESSIONS[item.key]) : undefined;
      if (s) sessions.push(s);
    }
  }
  const week: (Session | null)[] = [null, null, null, null, null, null, null];
  trainingDays.sort((a, b) => a - b).forEach((day, i) => {
    week[day] = sessions[i] ?? null;
  });
  return week;
}

/** Scale a session to level, available minutes, and Ramadan mode. */
function scaledExercises(p: Profile, s: Session): Exercise[] {
  let list = s.exercises;
  if (p.minutesPerDay <= 20) list = list.slice(0, 3);
  else if (p.minutesPerDay <= 35) list = list.slice(0, 4);
  return list.map((e, i) => {
    let sets = e.sets;
    if (p.level === "beginner") sets = Math.max(2, sets - 1);
    if (p.level === "advanced" && i < 2) sets = sets + 1;
    if (p.ramadan) sets = Math.max(2, sets - 1);
    return { ...e, sets };
  });
}

function spiceDots(n: number): string {
  return n === 0 ? "No heat" : "🌶".repeat(n);
}

function exerciseImage(e: Exercise | undefined): string {
  if (!e) return heroImg;
  const exact = EXERCISE_IMAGES[e.name];
  if (exact) return exact;
  const n = e.name.toLowerCase();
  if (n.includes("bench") || n.includes("chest fly") || n.includes("cable fly")) return benchImg;
  if (n.includes("squat") || n.includes("lunge")) return squatImg;
  if (n.includes("deadlift") || n.includes("hip thrust") || n.includes("glute")) return deadliftImg;
  if (n.includes("pull") || n.includes("row") || n.includes("lat") || n.includes("superman")) return pulldownImg;
  if (n.includes("shoulder") || n.includes("overhead") || n.includes("lateral") || n.includes("pike")) return shoulderImg;
  if (n.includes("leg press") || n.includes("leg curl") || n.includes("leg extension") || n.includes("calf")) return legpressImg;
  if (n.includes("curl") || n.includes("triceps") || n.includes("extension") || n.includes("dip")) return curlImg;
  if (n.includes("push-up") || n.includes("burpee") || n.includes("mountain") || n.includes("bear") || n.includes("high knees")) return pushupImg;
  if (n.includes("plank") || n.includes("hollow") || n.includes("dead bug") || n.includes("stretch") || n.includes("face pull") || n.includes("rear delt")) return plankImg;
  return heroImg;
}
/** Every meal/recipe has its own real photo (see foodImages.ts). */
function mealImage(country: string, name: string): string {
  return MEAL_IMAGES[`${country}|${name}`] ?? biryaniImg;
}
function recipeImage(name: string): string {
  return RECIPE_IMAGES[name] ?? tikkaImg;
}

/** The app decides the load — the user never types a kg.
 *  First time: estimated from bodyweight × level strength standard for that lift.
 *  After that: auto-progressed from what they actually did last session. */
function prescribedKg(
  p: Profile, e: Exercise, last: { date: string; sets: SetRow[] } | null, recoveryFactor: number,
): { kg: number; unit: string; reason: string } {
  const n = e.name.toLowerCase();
  if (n.includes("plank") || n.includes("pull-up") || e.ladder) {
    return { kg: 0, unit: "bodyweight", reason: "Bodyweight — the app sets your progression level instead of kg." };
  }
  // [beginner, intermediate, advanced] × bodyweight, unit, jump when topped out
  const table: [RegExp, [number, number, number], string, number][] = [
    [/deadlift/, [0.8, 1.2, 1.6], "kg total", 5],
    [/romanian/, [0.5, 0.8, 1.1], "kg total", 5],
    [/squat/, [0.6, 1.0, 1.4], "kg total", 5],
    [/leg press/, [1.2, 1.8, 2.5], "kg total", 10],
    [/hip thrust/, [0.6, 1.0, 1.4], "kg total", 5],
    [/bench press/, [0.45, 0.75, 1.05], "kg total", 2.5],
    [/incline barbell/, [0.4, 0.65, 0.9], "kg total", 2.5],
    [/overhead press/, [0.25, 0.45, 0.65], "kg total", 2.5],
    [/barbell row/, [0.45, 0.7, 0.95], "kg total", 2.5],
    [/chest-supported row/, [0.35, 0.55, 0.75], "kg total", 2.5],
    [/lat pulldown/, [0.45, 0.65, 0.85], "kg stack", 2.5],
    [/incline dumbbell press/, [0.15, 0.25, 0.35], "kg per dumbbell", 2.5],
    [/seated shoulder press/, [0.12, 0.2, 0.3], "kg per dumbbell", 2.5],
    [/lateral raise|rear delt/, [0.05, 0.08, 0.12], "kg per dumbbell", 2.5],
    [/incline dumbbell curl|hammer curl/, [0.08, 0.13, 0.18], "kg per dumbbell", 2.5],
    [/barbell curl/, [0.2, 0.35, 0.5], "kg total", 2.5],
    [/walking lunge/, [0.1, 0.18, 0.25], "kg per dumbbell", 2.5],
    [/pushdown/, [0.25, 0.4, 0.55], "kg stack", 2.5],
    [/overhead cable extension/, [0.15, 0.25, 0.4], "kg stack", 2.5],
    [/cable fly|machine chest fly/, [0.15, 0.25, 0.35], "kg per side", 2.5],
    [/face pull/, [0.15, 0.25, 0.35], "kg stack", 2.5],
    [/straight-arm/, [0.2, 0.3, 0.45], "kg stack", 2.5],
    [/leg curl|leg extension/, [0.25, 0.4, 0.55], "kg stack", 2.5],
    [/calf raise/, [0.5, 0.8, 1.1], "kg total", 5],
  ];
  const row = table.find(([re]) => re.test(n));
  const coeff = row?.[1] ?? [0.25, 0.4, 0.55];
  const unit = row?.[2] ?? "kg total";
  const jump = row?.[3] ?? 2.5;
  const round25 = (v: number) => Math.max(2.5, Math.round(v / 2.5) * 2.5);

  const lastKg = last?.sets.find((s) => s.weightKg > 0)?.weightKg ?? 0;
  if (last && lastKg > 0) {
    const topped = last.sets.every((s) => s.reps >= e.reps[1]);
    const missed = last.sets.every((s) => s.reps < e.reps[0]);
    if (topped) return { kg: round25((lastKg + jump) * recoveryFactor), unit,
      reason: `You hit ${e.reps[1]} reps on every set last time (${last.date}) — app added ${jump} kg.` };
    if (missed) return { kg: round25(lastKg * 0.9 * recoveryFactor), unit,
      reason: `Last time (${last.date}) was below ${e.reps[0]} reps — app dropped the load 10% so form stays clean.` };
    return { kg: round25(lastKg * recoveryFactor), unit,
      reason: `Same load as last time (${last.date}) — beat it by a rep and the app adds weight next session.` };
  }
  const levelIdx = p.level === "beginner" ? 0 : p.level === "intermediate" ? 1 : 2;
  let kg = p.weightKg * (coeff[levelIdx] ?? 0.4);
  if (p.sex === "female") kg *= 0.72;
  if (p.age > 50) kg *= 0.85; else if (p.age > 40) kg *= 0.92;
  if (p.goal !== "muscle") kg *= 0.95;
  if (p.ramadan) kg *= 0.9;
  return { kg: round25(kg * recoveryFactor), unit,
    reason: `App calculated this from your ${p.weightKg} kg bodyweight and ${p.level} level. Just lift it for the reps the app set — Done or Missed decides next session.` };
}

function plateBreakdown(kg: number): string | null {
  if (kg <= 20) return null;
  let perSide = (kg - 20) / 2;
  const plates: string[] = [];
  for (const plate of [20, 15, 10, 5, 2.5, 1.25]) {
    const count = Math.floor(perSide / plate + 1e-9);
    if (count > 0) { plates.push(`${count}×${plate}`); perSide -= count * plate; }
  }
  return plates.length ? `20 kg bar + per side: ${plates.join(" + ")} kg` : null;
}

/** Timed holds are prescribed in seconds, everything else in reps. */
function repUnit(e: Exercise): "reps" | "sec" {
  return /plank|hold|isometric/i.test(e.name) ? "sec" : "reps";
}

/** The app decides the reps too — one exact target per set, never a range
 *  the user has to interpret and never a number they type.
 *  First time: from level + goal. After that: beat last session by a rep,
 *  reset lower when the load/rung goes up, drop when they missed. */
function prescribedReps(
  p: Profile, e: Exercise, last: { date: string; sets: SetRow[] } | null, recoveryFactor: number,
): { reps: number; unit: "reps" | "sec"; reason: string } {
  const [lo, hi] = e.reps;
  const unit = repUnit(e);
  const step = unit === "sec" ? 5 : 1;
  const clamp = (v: number) => Math.max(Math.max(3, lo - 2 * step), Math.min(hi, v));
  if (last && last.sets.length) {
    const topped = last.sets.every((s) => s.reps >= hi);
    const missed = last.sets.every((s) => s.reps < lo);
    if (topped) return { reps: clamp(lo + step), unit,
      reason: `You topped out at ${hi} ${unit} last time — app raised the difficulty and reset reps to ${clamp(lo + step)}.` };
    if (missed) return { reps: clamp(lo), unit,
      reason: `Last time was below ${lo} ${unit} — app eased it back to ${clamp(lo)} ${unit} so every rep stays clean.` };
    const avg = Math.round(last.sets.reduce((a, s) => a + s.reps, 0) / last.sets.length);
    const next = clamp(avg + step);
    return { reps: next, unit,
      reason: `Last time you averaged ${avg} ${unit} — app set ${next} ${unit} today. One more than last time.` };
  }
  let reps = p.level === "beginner" ? lo + Math.ceil((hi - lo) * 0.25)
    : p.level === "intermediate" ? Math.round((lo + hi) / 2) : hi - step;
  if (p.goal === "lose") reps += step;
  if (p.ramadan) reps -= 2 * step;
  if (recoveryFactor < 1) reps -= step;
  reps = clamp(reps);
  return { reps, unit,
    reason: `App set ${reps} ${unit} from your ${p.level} level and ${p.goal === "lose" ? "fat-loss" : p.goal === "muscle" ? "muscle" : "fitness"} goal${p.ramadan ? ", eased for fasting" : ""}${recoveryFactor < 1 ? ", eased for low recovery" : ""}.` };
}

const inputCls =
  "w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[var(--text)]";
const labelCls = "block text-sm font-semibold text-[var(--text)] mb-1";
const cardCls = "rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4";

export function App() {
  const queryClient = useQueryClient();
  const state = useQuery({ queryKey: ["state"], queryFn: () => api.getState({}) });
  const [tab, setTab] = useState<Tab>("today");
  const [editing, setEditing] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  // Instant theme from last visit, then the saved profile choice wins.
  useEffect(() => { applyTheme(storedTheme()); }, []);
  const profileTheme = state.data?.profile?.theme;
  useEffect(() => { if (profileTheme) applyTheme(profileTheme); }, [profileTheme]);

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["state"] });
  const saveProfile = useMutation({
    mutationFn: (profile: Profile) => api.saveProfile({ profile }),
    onSuccess: () => { invalidate(); setEditing(false); },
  });
  const saveDay = useMutation({
    mutationFn: (day: Day) => api.saveDay({ day }),
    onSuccess: invalidate,
  });

  if (state.isPending) {
    return <div className="min-h-screen bg-[var(--bg)] p-6 text-[var(--text)]">Loading your plan…</div>;
  }
  if (state.error || !state.data) {
    return (
      <div className="min-h-screen bg-[var(--bg)] p-6 text-[var(--text)]">
        <p>Could not load your data. {state.error ? String(state.error) : ""}</p>
        <button className="mt-3 rounded-lg bg-[var(--accent)] px-4 py-2 font-semibold text-white"
          onClick={() => state.refetch()}>Retry</button>
      </div>
    );
  }

  const profile = state.data.profile;
  if (!profile || editing) {
    return (
      <div className="min-h-screen bg-[var(--bg)]">
        <SafeAreaTopScrim backgroundColor="var(--bg)" />
        <SetupForm
          initial={profile}
          saving={saveProfile.isPending}
          error={saveProfile.error ? String(saveProfile.error) : null}
          onCancel={profile ? () => setEditing(false) : null}
          onSave={(p) => saveProfile.mutate(p)}
        />
      </div>
    );
  }

  const today = new Date();
  const todayIdx = mondayIndex(today);
  const tKey = dateKey(today);
  const day: Day = state.data.days.find((d) => d.date === tKey) ?? {
    date: tKey, waterMl: 0, sleepH: null, soreness: null, energy: null,
    weightKg: null, meals: {}, cheatFood: null,
  };
  const updateDay = (patch: Partial<Day>) => {
    saveDay.mutate({ ...day, ...patch });
    // A fresh weigh-in recalibrates calories, protein and prescribed kg.
    if (patch.weightKg !== undefined && patch.weightKg !== null
      && patch.weightKg !== profile.weightKg) {
      saveProfile.mutate({ ...profile, weightKg: patch.weightKg });
    }
  };
  const week = weekSchedule(profile);
  const t = targets(profile);

  if (showSettings) {
    return (
      <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
        <SafeAreaTopScrim backgroundColor="var(--bg)" />
        <SettingsView
          profile={profile}
          days={state.data.days}
          facePhotoCount={state.data.facePhotos.length}
          saveError={saveProfile.error ? String(saveProfile.error) : null}
          onBack={() => setShowSettings(false)}
          onSaveProfile={(p) => saveProfile.mutate(p)}
          onEditPlan={() => { setShowSettings(false); setEditing(true); }}
          onWeighIn={(kg) => updateDay({ weightKg: kg })}
          onOpenFace={() => { setShowSettings(false); setTab("face"); }}
        />
      </div>
    );
  }

  const tabs: { key: Tab; label: string; icon: string }[] = [
    { key: "today", label: "Today", icon: "☀" },
    { key: "train", label: "Train", icon: "🏋" },
    { key: "food", label: "Food", icon: "🍽" },
    { key: "recipes", label: "Recipes", icon: "🌶" },
    { key: "face", label: "Face", icon: "😊" },
    { key: "progress", label: "Progress", icon: "📈" },
  ];

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <SafeAreaTopScrim backgroundColor="var(--bg)" />
      <main className="mx-auto max-w-3xl px-4 pb-28 pt-4">
        <div className="flex items-start justify-between gap-3">
          <img src={heroImg} alt="Athlete training with dumbbells in a gym"
            className="floaty h-14 w-14 shrink-0 rounded-full border-2 border-[var(--accent)] object-cover" />
          <div className="flex-1">
            <p className="text-xs font-black uppercase tracking-[0.3em] text-[var(--accent)]">
              Apex<span className="text-[var(--brass)]">Fit</span>
            </p>
            <p className="text-sm text-[var(--dim)]">
              {DAY_FULL[todayIdx]} · {today.toLocaleDateString(undefined, { day: "numeric", month: "long" })}
              {profile.ramadan ? " · Ramadan mode" : ""}
            </p>
            <h1 className="text-2xl font-extrabold tracking-tight">
              Assalamu alaikum{profile.name ? `, ${profile.name}` : ""}
            </h1>
          </div>
          <button
            aria-label="Open settings"
            className="shrink-0 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm font-semibold"
            onClick={() => setShowSettings(true)}
          >
            ⚙ Settings
          </button>
        </div>

        <WeekStrip profile={profile} week={week} todayIdx={todayIdx}
          onPick={(i) => { setTab("train"); sessionStorage.setItem("trainDay", String(i)); }} />

        {!profile.allergiesSet && (
          <section className="celebrate mt-4 rounded-2xl border border-[var(--brass)] bg-[var(--surface)] p-4">
            <h2 className="font-extrabold">New: allergies + diet variety 🌶</h2>
            <p className="mt-1 text-sm text-[var(--dim)]">
              Tell the app about any food allergies and whether you want your diet to
              change every day or stay the same — meals and recipes will be set up accordingly.
            </p>
            <button onClick={() => setEditing(true)}
              className="done-btn mt-3 rounded-full px-5 py-2.5 font-extrabold">
              <span className="relative z-[2]">Set up allergies & diet</span>
            </button>
          </section>
        )}

        {tab === "today" && (
          <TodayTab profile={profile} week={week} todayIdx={todayIdx} day={day}
            days={state.data.days}
            updateDay={updateDay} goTrain={() => setTab("train")} goFood={() => setTab("food")}
            goRecipes={() => setTab("recipes")} goFace={() => setTab("face")} />
        )}
        <div key={tab} className="anim-in tab-enter">
        {tab === "train" && (
          <TrainTab profile={profile} week={week} todayIdx={todayIdx} day={day}
            workouts={state.data.workouts} todayKey={tKey} />
        )}
        {tab === "food" && (
          <FoodTab profile={profile} day={day} updateDay={updateDay}
            onCountry={(c) => saveProfile.mutate({ ...profile, country: c })} />
        )}
        {tab === "recipes" && (
          <RecipesTab profile={profile}
            onToggleFavorite={(name) => saveProfile.mutate({
              ...profile,
              favoriteRecipes: profile.favoriteRecipes.includes(name)
                ? profile.favoriteRecipes.filter((f) => f !== name)
                : [...profile.favoriteRecipes, name],
            })} />
        )}
        {tab === "face" && (
          <FaceTab profile={profile} workouts={state.data.workouts}
            photos={state.data.facePhotos} days={state.data.days} todayKey={tKey} />
        )}
        {tab === "progress" && (
          <ProgressTab profile={profile} days={state.data.days} workouts={state.data.workouts} />
        )}
        </div>
        <p className="mt-8 text-center text-xs text-[var(--dim)]">
          Daily target {t.kcal} kcal · {t.protein}g protein · {(t.waterMl / 1000).toFixed(1)}L water.
          Estimates from your profile — adjust with your weekly check-in.
        </p>
      </main>

      <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-10 border-t border-[var(--border)] bg-[var(--surface)] pb-safe">
        <div className="mx-auto grid max-w-3xl grid-cols-6">
          {tabs.map((tb) => (
            <button key={tb.key} aria-label={tb.label} aria-current={tab === tb.key ? "page" : undefined}
              onClick={() => setTab(tb.key)}
              className="px-1 py-1.5">
              <span className={`nav-pill flex flex-col items-center gap-0.5 rounded-full py-1.5 text-xs font-semibold ${
                tab === tb.key ? "bg-[var(--surface2)] text-[var(--accent)]" : "text-[var(--dim)]"}`}>
                <span aria-hidden className={`text-lg leading-none transition-transform duration-300 ${tab === tb.key ? "scale-125 -translate-y-0.5" : ""}`}>{tb.icon}</span>
                {tb.label}
              </span>
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}

function WeekStrip({ profile, week, todayIdx, onPick }: {
  profile: Profile; week: (Session | null)[]; todayIdx: number; onPick: (i: number) => void;
}) {
  const dates = weekDates();
  return (
    <div className="mt-4 grid grid-cols-7 gap-1.5" role="list" aria-label="This week">
      {week.map((s, i) => {
        const isCheat = i === profile.cheatDay;
        const isToday = i === todayIdx;
        return (
          <button key={i} onClick={() => onPick(i)}
            aria-label={`${DAY_FULL[i]}: ${isCheat ? "rest and cheat day" : s ? s.title : "rest"}`}
            className={`rounded-xl border px-1 py-2 text-center ${
              isToday ? "border-[var(--accent)] ring-2 ring-[var(--accent)]" : "border-[var(--border)]"
            } ${isCheat ? "bg-[var(--chili)] text-white" : "bg-[var(--surface)]"}`}>
            <span className="block text-[11px] font-bold uppercase">{DAY_NAMES[i]}</span>
            <span className="block text-base font-extrabold leading-tight">{dates[i]?.getDate()}</span>
            <span className={`block truncate text-[10px] ${isCheat ? "text-white" : "text-[var(--dim)]"}`}>
              {isCheat ? "Cheat" : s ? s.title.replace("Home ", "") : "Rest"}
            </span>
          </button>
        );
      })}
    </div>
  );
}

function mealTotals(profile: Profile, meals: Record<string, string>) {
  const catalog = COUNTRIES[profile.country] ?? COUNTRIES.Pakistan;
  let kcal = 0, protein = 0, picked = 0;
  if (catalog) {
    for (const { key } of SLOTS) {
      const name = meals[key];
      const meal = catalog[key].find((m) => m.name === name);
      if (meal) { kcal += meal.kcal; protein += meal.protein; picked++; }
    }
  }
  return { kcal, protein, picked };
}

function Bar({ value, max, color }: { value: number; max: number; color: string }) {
  const pct = Math.min(100, max > 0 ? (value / max) * 100 : 0);
  return (
    <div className="h-2.5 overflow-hidden rounded-full bg-[var(--surface2)]" role="progressbar"
      aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100}>
      <div className="bar-fill h-full rounded-full" style={{ width: `${pct}%`, background: color }} />
    </div>
  );
}

function TodayTab({ profile, week, todayIdx, day, days, updateDay, goTrain, goFood, goRecipes, goFace }: {
  profile: Profile; week: (Session | null)[]; todayIdx: number; day: Day; days: Day[];
  updateDay: (patch: Partial<Day>) => void; goTrain: () => void; goFood: () => void;
  goRecipes: () => void; goFace: () => void;
}) {
  const session = week[todayIdx] ?? null;
  const isCheat = todayIdx === profile.cheatDay;
  const t = targets(profile);
  const menu = effectiveMeals(profile, day.meals, new Date());
  const totals = mealTotals(profile, menu);
  const rod = recipeOfDay(profile, new Date());
  const cheatName = day.cheatFood ?? profile.cheatFood;
  const cheat = CHEAT_FOODS.find((c) => c.name === cheatName);
  const [weightInput, setWeightInput] = useState("");
  const [sleepInput, setSleepInput] = useState("");

  const recoveryAdvice =
    (day.soreness !== null && day.soreness >= 4) || (day.energy !== null && day.energy <= 2) ||
    (day.sleepH !== null && day.sleepH < 6)
      ? "Recovery is low today: the app has already reduced today's prescribed kg by 10%. Sleep and protein tonight matter more than one heavy session."
      : day.soreness !== null && day.energy !== null
        ? "Recovery looks good — lift the kg and reps the app set; hit Done on every set and it adds weight for you."
        : null;

  return (
    <div className="mt-4 space-y-4">
      <section className="geo relative overflow-hidden rounded-3xl p-5">
        <img src={isCheat ? biryaniImg : session ? exerciseImage(scaledExercises(profile, session)[0]) : heroImg}
          alt={isCheat ? "A plate of chicken biryani for cheat day" : session ? `${session.title} workout` : "Athlete training in a gym"}
          className="hero-img absolute inset-0 h-full w-full object-cover opacity-45" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0b2e24] via-[#0b2e24]/55 to-transparent" aria-hidden />
        <div className="relative">
        <p className="text-xs font-bold uppercase tracking-widest text-[#d9b84a]">
          {isCheat ? "Day 7 · Rest + Cheat Day" : session ? `${session.place === "gym" ? "Gym" : "Home"} · ${profile.minutesPerDay} min` : "Rest day"}
        </p>
        <h2 className="mt-1 text-4xl font-black leading-none">
          {isCheat ? "Rest. Eat. Reset." : session ? session.title : "Recovery day"}
        </h2>
        <p className="mt-2 text-sm text-[#e8e2c8]">
          {isCheat
            ? "No workout, no guilt. Muscles grow on rest days — enjoy your cheat and come back stronger tomorrow."
            : session
              ? `${session.focus} · ${scaledExercises(profile, session).length} exercises`
              : "Walk, stretch, hydrate. Growth happens between sessions."}
        </p>
        {session && !isCheat && (
          <button onClick={goTrain}
            className="mt-4 rounded-full bg-[#d9b84a] px-5 py-2.5 font-extrabold text-[#0b2e24]">
            Start today's workout
          </button>
        )}
        </div>
      </section>

      {(() => {
        const w = weighInStatus(profile, days);
        if (!w.due || day.weightKg !== null) return null;
        return (
          <section className="celebrate rounded-2xl border border-[var(--brass)] bg-[var(--surface)] p-4" role="status">
            <h3 className="font-extrabold">⚖ Weigh-in due{w.overdueDays > 0 ? ` — ${w.overdueDays} day${w.overdueDays > 1 ? "s" : ""} overdue` : ""}</h3>
            <p className="mt-1 text-sm text-[var(--dim)]">
              {w.last
                ? `Last weigh-in: ${w.last.weightKg} kg on ${fmtDate(w.last.date)}. `
                : "No weigh-in logged yet. "}
              Step on the scale this morning (after the bathroom, before food) and enter it in the
              check-in below — ApexFit updates your calories, protein and prescribed kg from it.
              Next one {profile.weighInEveryDays === 7 ? "a week" : "two weeks"} later.
            </p>
          </section>
        );
      })()}

      <button onClick={goFace} aria-label="Open face exercises and face progress photos"
        className="meal-card fade-up-item relative block w-full overflow-hidden rounded-3xl text-left">
        <img src={faceImg} alt="Real photo of a man in profile, jawline visible" loading="lazy"
          className="thumb h-36 w-full object-cover object-[78%_18%]" />
        <span className="absolute inset-0 bg-gradient-to-r from-[#0b2e24]/90 via-[#0b2e24]/55 to-transparent" aria-hidden />
        <span className="absolute bottom-3 left-4 right-4 text-white">
          <span className="block text-xs font-bold uppercase tracking-widest text-[#d9b84a]">😊 Face training · 5 min</span>
          <span className="block text-2xl font-black leading-tight">Face exercises + progress photos</span>
          <span className="block text-sm text-white/85">Daily routine, then compare your face before / after.</span>
        </span>
      </button>

      {profile.ramadan && (
        <section className={cardCls}>
          <h3 className="font-extrabold">Ramadan mode</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
            <li><strong>Sehri:</strong> slow carbs + protein (oats/eggs/dahi, daal + roti) and 500–750ml water.</li>
            <li><strong>Iftar:</strong> dates + water, then protein-first meal; keep fried items small.</li>
            <li><strong>Training:</strong> best after Taraweeh or 1 hour before Iftar, light. Volume is already reduced one set per exercise.</li>
            <li>Hit protein between Iftar and Sehri — that protects muscle while fasting.</li>
          </ul>
        </section>
      )}

      <section className={cardCls}>
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="font-extrabold">Today's menu · {profile.country}</h3>
          <button onClick={goFood} className="shrink-0 text-sm font-bold text-[var(--accent)]">Change meals</button>
        </div>
        <p className="mt-1 text-sm text-[var(--dim)]">
          {profile.dietVariety === "varied"
            ? "🔀 Your menu changes every day so it never gets boring — tomorrow is a different line-up."
            : "📌 Same diet every day, just how you set it up. Swap any meal anytime in Food."}
          {profile.allergies.length
            ? ` Allergy-safe for: ${profile.allergies.map(allergenLabel).join(", ")}.`
            : ""}
        </p>
        <div className="mt-3 space-y-3 text-sm">
          <div>
            <div className="mb-1 flex justify-between"><span>Calories</span>
              <span><strong>{totals.kcal}</strong> / {t.kcal} kcal</span></div>
            <Bar value={totals.kcal} max={t.kcal} color="var(--accent)" />
          </div>
          <div>
            <div className="mb-1 flex justify-between"><span>Protein</span>
              <span><strong>{totals.protein}g</strong> / {t.protein}g</span></div>
            <Bar value={totals.protein} max={t.protein} color="var(--brass)" />
          </div>
          {totals.picked === 0 && (
            <p className="text-[var(--dim)]">No allergy-safe meals found for {profile.country} — check your allergy settings in ⚙ Settings.</p>
          )}
          {SLOTS.map(({ key, label }) => menu[key] ? (
            <p key={key} className="flex items-center gap-2">
              <img src={mealImage(profile.country, menu[key])} alt="" loading="lazy"
                className="h-10 w-10 shrink-0 rounded-lg object-cover" />
              <span><span className="font-semibold">{label}:</span> {menu[key]}</span>
            </p>
          ) : null)}
        </div>
      </section>

      {rod && (
        <button onClick={goRecipes} aria-label={`Recipe of the day: ${rod.name}. Open recipes`}
          className="meal-card fade-up-item relative block w-full overflow-hidden rounded-3xl text-left">
          <img src={recipeImage(rod.name)} alt={rod.name} loading="lazy"
            className="thumb h-44 w-full object-cover" />
          <span className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" aria-hidden />
          <span className="absolute bottom-3 left-4 right-4 text-white">
            <span className="block text-xs font-bold uppercase tracking-widest text-[#d9b84a]">
              🌶 Recipe of the day · new one tomorrow
            </span>
            <span className="block text-2xl font-black leading-tight">{rod.name}</span>
            <span className="block text-sm text-white/85">
              {rod.country} · {spiceDots(rod.spice)} · {rod.minutes} min · {rod.kcal} kcal · {rod.protein}g protein
            </span>
          </span>
        </button>
      )}

      <section className={cardCls}>
        <h3 className="font-extrabold">Cheat day · {DAY_FULL[profile.cheatDay]}</h3>
        <p className="mt-1 text-sm text-[var(--dim)]">
          Style: {profile.cheatStyle === "meal" ? "one cheat meal, rest of day stays on plan"
            : profile.cheatStyle === "day" ? "full cheat day" : "flexible — move it when life happens"}.
          {cheat && profile.goal === "lose"
            ? ` ${cheat.name} ≈ ${cheat.kcal} kcal, so keep the other meals near ${Math.max(800, t.kcal - cheat.kcal)} kcal total and your weekly deficit survives.`
            : cheat ? ` Favourite: ${cheat.name} ≈ ${cheat.kcal} kcal.` : ""}
        </p>
        <label className={labelCls} htmlFor="cheat-food">Cheat favourite</label>
        <select id="cheat-food" className={inputCls} value={cheatName}
          onChange={(e) => updateDay({ cheatFood: e.target.value || null })}>
          <option value="">Choose your favourite…</option>
          {CHEAT_FOODS
            .filter((c) => isAllergySafe(allergensIn(c.name, ""), profile.allergies))
            .map((c) => <option key={c.name} value={c.name}>{c.name} · ~{c.kcal} kcal</option>)}
        </select>
        {profile.allergies.length > 0 && (
          <p className="mt-1 text-xs text-[var(--dim)]">
            Cheat options containing your allergens ({profile.allergies.map(allergenLabel).join(", ")}) are hidden.
          </p>
        )}
      </section>

      <section className={cardCls}>
        <h3 className="font-extrabold">Water</h3>
        <div className="mt-2 flex items-center justify-between text-sm">
          <span><strong>{(day.waterMl / 1000).toFixed(2)}L</strong> / {(t.waterMl / 1000).toFixed(1)}L</span>
          <span className="flex gap-2">
            <button className="rounded-full bg-[var(--accent)] px-3 py-1.5 font-bold text-white"
              onClick={() => updateDay({ waterMl: Math.min(10000, day.waterMl + 250) })}>+250ml</button>
            <button className="rounded-full border border-[var(--border)] px-3 py-1.5 font-bold"
              onClick={() => updateDay({ waterMl: Math.max(0, day.waterMl - 250) })}>−250ml</button>
          </span>
        </div>
        <div className="mt-2"><Bar value={day.waterMl} max={t.waterMl} color="#2b7bbb" /></div>
      </section>

      <section className={cardCls}>
        <h3 className="font-extrabold">Morning recovery check-in</h3>
        <Scale label="Soreness (1 fresh – 5 wrecked)" value={day.soreness}
          onPick={(v) => updateDay({ soreness: v })} />
        <Scale label="Energy (1 empty – 5 charged)" value={day.energy}
          onPick={(v) => updateDay({ energy: v })} />
        <div className="mt-3 grid grid-cols-2 gap-3">
          <div>
            <label className={labelCls} htmlFor="sleep">Sleep last night (hours)</label>
            <input id="sleep" type="number" inputMode="decimal" step="0.5" min="0" max="16"
              className={inputCls} placeholder={day.sleepH !== null ? String(day.sleepH) : "7.5"}
              value={sleepInput} onChange={(e) => setSleepInput(e.target.value)} />
          </div>
          <div>
            <label className={labelCls} htmlFor="weight">Body weight (kg)</label>
            <input id="weight" type="number" inputMode="decimal" step="0.1" min="30" max="300"
              className={inputCls} placeholder={day.weightKg !== null ? String(day.weightKg) : String(profile.weightKg)}
              value={weightInput} onChange={(e) => setWeightInput(e.target.value)} />
          </div>
        </div>
        <button className="mt-3 rounded-full bg-[var(--accent)] px-4 py-2 font-bold text-white"
          onClick={() => {
            const patch: Partial<Day> = {};
            const s = parseFloat(sleepInput); if (!Number.isNaN(s)) patch.sleepH = s;
            const w = parseFloat(weightInput); if (!Number.isNaN(w)) patch.weightKg = w;
            if (Object.keys(patch).length) updateDay(patch);
          }}>
          Save check-in
        </button>
        {recoveryAdvice && <p className="mt-3 rounded-xl bg-[var(--surface2)] p-3 text-sm">{recoveryAdvice}</p>}
      </section>
    </div>
  );
}

function Scale({ label, value, onPick }: { label: string; value: number | null; onPick: (v: number) => void }) {
  return (
    <div className="mt-3">
      <p className="text-sm font-semibold">{label}</p>
      <div className="mt-1 flex gap-2">
        {[1, 2, 3, 4, 5].map((v) => (
          <button key={v} aria-label={`${label}: ${v}`} aria-pressed={value === v}
            onClick={() => onPick(v)}
            className={`h-10 w-10 rounded-full border font-extrabold ${
              value === v ? "border-[var(--accent)] bg-[var(--accent)] text-white" : "border-[var(--border)]"}`}>
            {v}
          </button>
        ))}
      </div>
    </div>
  );
}

type SetRow = { exercise: string; variant: string; weightKg: number; reps: number; done: boolean };

function lastPerformance(workouts: Workout[], exercise: string) {
  for (const w of workouts) {
    const sets = w.sets.filter((s) => s.exercise === exercise && s.done);
    if (sets.length) return { date: w.date, sets };
  }
  return null;
}

function TrainTab({ profile, week, todayIdx, day, workouts, todayKey }: {
  profile: Profile; week: (Session | null)[]; todayIdx: number; day: Day;
  workouts: Workout[]; todayKey: string;
}) {
  const recoveryFactor =
    (day.soreness !== null && day.soreness >= 4) || (day.energy !== null && day.energy <= 2) ||
    (day.sleepH !== null && day.sleepH < 6) ? 0.9 : 1;
  const stored = Number(sessionStorage.getItem("trainDay"));
  const [dayIdx, setDayIdx] = useState(
    Number.isInteger(stored) && stored >= 0 && stored <= 6 && week[stored] ? stored : todayIdx);
  const session = week[dayIdx] ?? null;
  const modeLabel = profile.mode === "gym"
    ? `Gym · ${(SPLITS[profile.split] ?? SPLITS.ppl)?.label}`
    : profile.mode === "home" ? "Home · pure bodyweight" : "Balance Mode · gym + home";

  return (
    <div className="mt-4 space-y-4">
      <div>
        <h2 className="text-xl font-extrabold">{modeLabel}</h2>
        <p className="text-sm text-[var(--dim)]">
          {profile.daysPerWeek} days/week · {profile.level} · <strong>You never choose the kg or the reps — the app sets
          every load and every exact rep target</strong> from your bodyweight, level, recovery and last session.
          Hit Done on every set and it adds weight (or climbs the bodyweight ladder) automatically.
          {recoveryFactor < 1 ? " Recovery is low today, so today's loads are already reduced 10%." : ""}
          {profile.daysPerWeek >= 5 ? " After 5–6 hard weeks take a deload week at ~60% load." : ""}
        </p>
      </div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Choose training day">
        {week.map((s, i) => (
          <button key={i} disabled={!s} onClick={() => setDayIdx(i)} aria-pressed={dayIdx === i}
            className={`rounded-full border px-3 py-1.5 text-sm font-bold disabled:opacity-40 ${
              dayIdx === i ? "border-[var(--accent)] bg-[var(--accent)] text-white" : "border-[var(--border)] bg-[var(--surface)]"}`}>
            {DAY_NAMES[i]}{s ? ` · ${s.title}` : i === profile.cheatDay ? " · Cheat" : " · Rest"}
          </button>
        ))}
      </div>
      {session ? (
        <SessionLogger key={`${dayIdx}-${session.title}`} profile={profile} session={session}
          workouts={workouts} todayKey={todayKey} isToday={dayIdx === todayIdx}
          recoveryFactor={recoveryFactor} />
      ) : (
        <section className={cardCls}>
          <h3 className="font-extrabold">{dayIdx === profile.cheatDay ? "Rest + cheat day" : "Rest day"}</h3>
          <p className="mt-1 text-sm text-[var(--dim)]">
            {dayIdx === profile.cheatDay
              ? "Enjoy it. Hydrate, walk a little, sleep well — tomorrow the split continues."
              : "Recovery is training too. Light walk and mobility only."}
          </p>
        </section>
      )}
    </div>
  );
}

function SessionLogger({ profile, session, workouts, todayKey, isToday, recoveryFactor }: {
  profile: Profile; session: Session; workouts: Workout[]; todayKey: string; isToday: boolean;
  recoveryFactor: number;
}) {
  const queryClient = useQueryClient();
  const exercises = useMemo(() => scaledExercises(profile, session), [profile, session]);
  const defaultRung = profile.level === "beginner" ? 0 : profile.level === "intermediate" ? 2 : 4;
  // App picks the bodyweight rung too: level first, then climb/drop from last time.
  const variants = useMemo<Record<string, string>>(() => {
    const v: Record<string, string> = {};
    for (const e of exercises) {
      if (!e.ladder?.length) continue;
      const last = lastPerformance(workouts, e.name);
      const lastRung = last ? e.ladder.indexOf(last.sets[0]?.variant ?? "") : -1;
      let rung = lastRung >= 0 ? lastRung : Math.min(defaultRung, e.ladder.length - 1);
      if (last && last.sets.every((s) => s.reps >= e.reps[1])) rung = Math.min(rung + 1, e.ladder.length - 1);
      if (last && last.sets.every((s) => s.reps < e.reps[0])) rung = Math.max(rung - 1, 0);
      v[e.name] = e.ladder[rung] ?? "";
    }
    return v;
  }, [exercises, workouts, defaultRung]);
  const prescriptions = useMemo(() => {
    const map: Record<string, ReturnType<typeof prescribedKg>> = {};
    for (const e of exercises) map[e.name] = prescribedKg(profile, e, lastPerformance(workouts, e.name), recoveryFactor);
    return map;
  }, [exercises, profile, workouts, recoveryFactor]);
  const repRx = useMemo(() => {
    const map: Record<string, ReturnType<typeof prescribedReps>> = {};
    for (const e of exercises) map[e.name] = prescribedReps(profile, e, lastPerformance(workouts, e.name), recoveryFactor);
    return map;
  }, [exercises, profile, workouts, recoveryFactor]);
  const [adjust, setAdjust] = useState<Record<string, { factor: number; repsDelta: number }>>({});
  const [rows, setRows] = useState<SetRow[]>(() =>
    exercises.flatMap((e) =>
      Array.from({ length: e.sets }, () => ({
        exercise: e.name, variant: "",
        weightKg: prescribedKg(profile, e, lastPerformance(workouts, e.name), recoveryFactor).kg,
        reps: prescribedReps(profile, e, lastPerformance(workouts, e.name), recoveryFactor).reps,
        done: false,
      }))));
  const [status, setStatus] = useState<Record<number, "done" | "missed">>({});
  const [expandedClip, setExpandedClip] = useState<string | null>(null);
  const [timerSignal, setTimerSignal] = useState<{ secs: number; nonce: number } | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const resolved = Object.keys(status).length;
  const missedCount = Object.values(status).filter((v) => v === "missed").length;
  const allResolved = resolved === rows.length && rows.length > 0;
  const log = useMutation({
    mutationFn: (sets: SetRow[]) =>
      api.logWorkout({ date: todayKey, title: session.title, mode: session.place, sets }),
    onSuccess: (r) => {
      queryClient.invalidateQueries({ queryKey: ["state"] });
      setMessage(`Saved. Total volume ${Math.round(r.volumeKg)} kg. Mashallah — see Progress for PRs.`);
    },
    onError: (e) => setMessage(`Could not save: ${String(e)}`),
  });

  // Feedback, not kg/rep entry: the app recalculates load AND reps itself.
  const applyFeedback = (e: Exercise, factor: number, repsDelta: number) => {
    const base = prescriptions[e.name]?.kg ?? 0;
    const kg = base > 0 ? Math.max(2.5, Math.round((base * factor) / 2.5) * 2.5) : 0;
    const target = Math.max(3, (repRx[e.name]?.reps ?? e.reps[0]) + repsDelta);
    setAdjust((a) => ({ ...a, [e.name]: { factor, repsDelta } }));
    setRows((rs) => rs.map((r, i) =>
      r.exercise === e.name && status[i] !== "missed" ? { ...r, weightKg: kg, reps: target } : r));
  };
  const markSet = (idx: number, e: Exercise, kind: "done" | "missed") => {
    const target = Math.max(3, (repRx[e.name]?.reps ?? e.reps[0]) + (adjust[e.name]?.repsDelta ?? 0));
    const unit = repRx[e.name]?.unit ?? "reps";
    setStatus((s) => {
      const next = { ...s };
      if (next[idx] === kind) delete next[idx]; else next[idx] = kind;
      return next;
    });
    setRows((rs) => rs.map((r, i) => {
      if (i !== idx) return r;
      if (status[idx] === kind) return { ...r, done: false, reps: target };
      return kind === "done"
        ? { ...r, done: true, reps: target }
        : { ...r, done: true, reps: Math.max(0, e.reps[0] - (unit === "sec" ? 10 : 2)) };
    }));
    if (status[idx] !== kind) {
      setTimerSignal({ secs: e.rest, nonce: Date.now() });
    }
  };

  let rowCursor = -1;
  return (
    <section className={cardCls}>
      <div className="zoomwrap relative -mx-4 -mt-4 mb-3 overflow-hidden rounded-t-2xl">
        <img src={exerciseImage(exercises[0])} alt={`${session.title} — ${session.focus}`}
          className="hero-img h-44 w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" aria-hidden />
        <div className="absolute bottom-3 left-4 right-4 text-white">
          <h3 className="text-3xl font-black leading-none">{session.title}</h3>
          <p className="mt-1 text-sm text-white/85">{session.focus}
            {profile.ramadan ? " · Ramadan: volume reduced, keep 2–3 reps in reserve" : ""}</p>
        </div>
      </div>
      <p className="rounded-xl bg-[var(--surface2)] p-3 text-sm">
        🤖 <strong>The app set every kg and every rep below for you.</strong> Load exactly what it
        says, hit the exact reps it says, then smash <strong>Done</strong>. Couldn't finish?
        Tap <strong>Missed</strong> and the app eases next session automatically.
        Every exercise has a <strong>real form clip</strong> of a real person doing the
        movement — tap <strong>Watch form clip</strong> for the bigger clip and steps.
        A few are labelled <strong>similar movement</strong> where no free clip of the
        exact exercise exists; the panel explains the difference.
      </p>
      <div className="mt-3">
        <div className="mb-1 flex justify-between text-sm font-bold">
          <span>Workout progress</span>
          <span>{resolved}/{rows.length} sets · {rows.length ? Math.round((resolved / rows.length) * 100) : 0}%</span>
        </div>
        <Bar value={resolved} max={rows.length} color="var(--accent)" />
      </div>
      {allResolved && (
        <p className="celebrate mt-3 rounded-2xl bg-[var(--accent)] p-4 text-center font-black text-white" role="status">
          {missedCount === 0
            ? "💪 Session complete — every set done. Save it below and the app levels up your next workout."
            : `Session logged — ${missedCount} set${missedCount > 1 ? "s" : ""} missed. Save it below and the app eases those lifts next time so you come back stronger.`}
        </p>
      )}
      <RestTimer signal={timerSignal} />
      <div className="mt-4 space-y-5">
        {exercises.map((e, ei) => {
          const last = lastPerformance(workouts, e.name);
          const toppedOut = last !== null && last.sets.every((s) => s.reps >= e.reps[1]);
          const rx = prescriptions[e.name] ?? { kg: 0, unit: "kg total", reason: "" };
          const rr = repRx[e.name] ?? { reps: e.reps[0], unit: "reps" as const, reason: "" };
          const factor = adjust[e.name]?.factor ?? 1;
          const shownReps = Math.max(3, rr.reps + (adjust[e.name]?.repsDelta ?? 0));
          const shownKg = rx.kg > 0 ? Math.max(2.5, Math.round((rx.kg * factor) / 2.5) * 2.5) : 0;
          const plates = rx.unit === "kg total" ? plateBreakdown(shownKg) : null;
          const hint = last
            ? `Last time (${last.date}): ${last.sets.map((s) => `${s.weightKg > 0 ? `${s.weightKg}kg×` : ""}${s.reps}`).join(", ")}.${toppedOut ? " Topped out — app made it harder." : ""} ${rr.reason}`
            : `${rx.reason} ${rr.reason}`;
          const startIdx = rowCursor + 1;
          rowCursor += e.sets;
          return (
            <div key={e.name} className="fade-up-item border-t border-[var(--border)] pt-3"
              style={{ animationDelay: `${ei * 70}ms` }}>
              <div className="flex gap-3">
                <button type="button"
                  aria-label={`${expandedClip === e.name ? "Hide" : "Watch"} form clip for ${e.name}`}
                  aria-expanded={expandedClip === e.name}
                  onClick={() => setExpandedClip(expandedClip === e.name ? null : e.name)}
                  className="h-[84px] w-[116px] shrink-0 overflow-hidden rounded-xl border border-[var(--border)] p-0">
                  <ExerciseClip name={e.name} variant={variants[e.name]} />
                </button>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h4 className="font-extrabold">{e.name}</h4>
                    <span className="text-sm text-[var(--dim)]">
                      {e.sets} sets · rest {e.rest}s · {e.muscle}
                    </span>
                  </div>
                  {rx.kg > 0 ? (
                    <p className="pop mt-1 inline-block rounded-full bg-[var(--accent)] px-3 py-1 font-black text-white">
                      🔒 App set: {shownKg} {rx.unit} × {shownReps} {rr.unit}
                    </p>
                  ) : (
                    <p className="pop mt-1 inline-block rounded-full bg-[var(--accent)] px-3 py-1 font-black text-white">
                      🔒 App set: {variants[e.name] || "Bodyweight"}
                      {e.ladder ? ` (level ${(e.ladder.indexOf(variants[e.name] ?? "") + 1) || 1}/${e.ladder.length})` : ""}
                      {" "}× {shownReps} {rr.unit}
                    </p>
                  )}
                  {plates && <p className="mt-1 text-xs font-semibold text-[var(--dim)]">🏋 {plates}</p>}
                  <p className="mt-1 text-sm text-[var(--accent)]">{hint}</p>
                </div>
              </div>
              <button type="button"
                aria-label={`${expandedClip === e.name ? "Hide" : "Watch"} form clip and steps for ${e.name}`}
                aria-expanded={expandedClip === e.name}
                onClick={() => setExpandedClip(expandedClip === e.name ? null : e.name)}
                className="mt-2 rounded-full border border-[var(--accent)] px-4 py-1.5 text-sm font-black text-[var(--accent)]">
                {expandedClip === e.name ? "Hide form clip" : "▶ Watch form clip"}
              </button>
              {expandedClip === e.name && (
                <FormClipPanel name={e.name} variant={variants[e.name]} />
              )}
              <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
                <span className="font-semibold text-[var(--dim)]">How does it feel?</span>
                {([[0.9, -1, "Too hard"], [1, 0, "Just right"], [1.05, 1, "Too easy"]] as [number, number, string][]).map(([f, rd, label]) => (
                  <button key={label} aria-pressed={factor === f && (adjust[e.name]?.repsDelta ?? 0) === rd}
                    aria-label={`${e.name}: ${label} — app recalculates the weight and reps`}
                    onClick={() => applyFeedback(e, f, rd)}
                    className={`rounded-full border px-3 py-1 font-bold ${
                      factor === f && (adjust[e.name]?.repsDelta ?? 0) === rd
                        ? "border-[var(--accent)] bg-[var(--accent)] text-white" : "border-[var(--border)]"}`}>
                    {label}
                  </button>
                ))}
                <span className="text-xs text-[var(--dim)]">app recalculates kg + reps</span>
              </div>
              <div className="mt-3 space-y-2">
                {Array.from({ length: e.sets }, (_, si) => {
                  const idx = startIdx + si;
                  const row = rows[idx];
                  if (!row) return null;
                  const st = status[idx];
                  return (
                    <div key={si}
                      className={`set-row flex items-center gap-2 rounded-2xl border p-2 ${
                        st === "done" ? "border-[var(--accent)] bg-[var(--surface2)]"
                        : st === "missed" ? "border-[var(--border)] opacity-70"
                        : "border-[var(--border)]"}`}>
                      <div className="w-[104px] shrink-0 pl-1">
                        <span className="block text-xs font-bold uppercase tracking-wide text-[var(--dim)]">Set {si + 1}</span>
                        <span className="block text-sm font-black"
                          aria-label={`${e.name} set ${si + 1}: app set ${row.weightKg > 0 ? `${row.weightKg} kilograms` : "bodyweight"} for ${shownReps} ${rr.unit}`}>
                          {row.weightKg > 0 ? `${row.weightKg} kg` : "Bodyweight"} × {shownReps} {rr.unit}
                        </span>
                      </div>
                      <button key={st ?? "open"} type="button"
                        aria-label={`${e.name} set ${si + 1}: ${st === "done" ? "completed, tap to undo" : `mark done, ${shownReps} ${rr.unit}`}`}
                        aria-pressed={st === "done"}
                        onClick={() => markSet(idx, e, "done")}
                        className={`done-btn flex h-12 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-2 text-sm font-black tracking-wide sm:text-base ${st === "done" ? "is-done" : st === "missed" ? "is-missed" : ""}`}>
                        {st === "done" ? (
                          <>
                            <svg className="check-svg shrink-0" width="22" height="22" viewBox="0 0 56 56" fill="none" aria-hidden>
                              <circle cx="28" cy="28" r="26" stroke="#d9b84a" strokeWidth="4" />
                              <path d="M17 29 L25 37 L40 20" stroke="#ffffff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                            <span className="relative z-[2]">Completed</span>
                            {[[-46,-26],[-18,-38],[16,-38],[46,-24],[52,8],[-52,10],[-28,30],[30,30]].map(([tx, ty], bi) => (
                              <span key={bi} className="burst-particle" aria-hidden
                                style={{ "--tx": `${tx}px`, "--ty": `${ty}px` } as CSSProperties} />
                            ))}
                          </>
                        ) : (
                          <span className="relative z-[2]">DONE · {shownReps} {rr.unit}</span>
                        )}
                      </button>
                      <button type="button"
                        aria-label={`${e.name} set ${si + 1}: couldn't finish, app will ease next session`}
                        aria-pressed={st === "missed"}
                        onClick={() => markSet(idx, e, "missed")}
                        className={`h-12 shrink-0 rounded-full border px-3 text-sm font-bold ${
                          st === "missed" ? "border-[var(--chili)] bg-[var(--chili)] text-white" : "border-[var(--border)] text-[var(--dim)]"}`}>
                        Missed
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
      <button
        className={`done-btn mt-5 w-full rounded-full py-4 text-lg font-black tracking-wide disabled:opacity-50 ${allResolved ? "shine-btn" : ""}`}
        disabled={log.isPending}
        onClick={() => {
          const sets = rows.map((r) => ({ ...r, variant: variants[r.exercise] ?? "" }));
          if (!sets.some((s) => s.done)) {
            setMessage("Tap Done on at least one set before saving.");
            return;
          }
          log.mutate(sets);
        }}>
        <span className="relative z-[2]">{log.isPending ? "Saving…" : allResolved ? "🏆 Finish & save workout" : isToday ? "Finish & save workout" : "Save as today's workout"}</span>
      </button>
      {message && <p className="pop mt-3 rounded-xl bg-[var(--surface2)] p-3 text-sm" role="status">{message}</p>}
    </section>
  );
}

function RestTimer({ signal }: { signal: { secs: number; nonce: number } | null }) {
  const [left, setLeft] = useState(0);
  const [total, setTotal] = useState(0);
  const timer = useRef<number | null>(null);
  useEffect(() => () => { if (timer.current) window.clearInterval(timer.current); }, []);
  const start = (secs: number) => {
    if (timer.current) window.clearInterval(timer.current);
    setLeft(secs);
    setTotal(secs);
    timer.current = window.setInterval(() => {
      setLeft((v) => {
        if (v <= 1) {
          if (timer.current) window.clearInterval(timer.current);
          return 0;
        }
        return v - 1;
      });
    }, 1000);
  };
  useEffect(() => {
    if (signal) start(signal.secs);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signal?.nonce]);
  return (
    <div className="mt-3">
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-sm font-bold">Rest timer</span>
      {[60, 90, 180].map((s) => (
        <button key={s} onClick={() => start(s)} aria-label={`Start ${s} second rest timer`}
          className="rounded-full border border-[var(--border)] px-3 py-1.5 text-sm font-bold">
          {s}s
        </button>
      ))}
      {left > 0 && (
        <span className="timer-live rounded-full bg-[var(--surface2)] px-3 py-1 text-lg font-black text-[var(--accent)]" role="timer">
          {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}
        </span>
      )}
      {left === 0 && <span className="text-sm text-[var(--dim)]">Starts automatically when you tap Done · heavy sets 2–3 min · pump work 60–90s</span>}
    </div>
    {left > 0 && total > 0 && (
      <div className="mt-2"><Bar value={total - left} max={total} color="var(--brass)" /></div>
    )}
    </div>
  );
}

function FoodTab({ profile, day, updateDay, onCountry }: {
  profile: Profile; day: Day; updateDay: (patch: Partial<Day>) => void;
  onCountry: (c: string) => void;
}) {
  const catalog = COUNTRIES[profile.country] ?? COUNTRIES.Pakistan;
  const t = targets(profile);
  const menu = effectiveMeals(profile, day.meals, new Date());
  const totals = mealTotals(profile, menu);
  const hiddenCount = catalog
    ? SLOTS.reduce((n, { key }) => n + catalog[key].filter(
        (m) => !isAllergySafe(mealAllergens(m), profile.allergies)).length, 0)
    : 0;
  if (!catalog) return null;
  const shuffle = () => {
    const next: Record<string, string> = {};
    for (const { key } of SLOTS) {
      const safe = safeMeals(profile, key);
      const others = safe.filter((m) => m.name !== menu[key]);
      const pool = others.length ? others : safe;
      const pick = pool[Math.floor(Math.random() * pool.length)];
      if (pick) next[key] = pick.name;
    }
    updateDay({ meals: next });
  };
  return (
    <div className="mt-4 space-y-4">
      <div className="zoomwrap relative overflow-hidden rounded-3xl">
        <img key={profile.country}
          src={mealImage(profile.country, catalog.lunch[1]?.name ?? catalog.lunch[0]?.name ?? "")}
          alt={`${profile.country} food`} className="hero-img tab-enter h-40 w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" aria-hidden />
        <h2 className="absolute bottom-3 left-4 text-2xl font-black text-white">Halal food · {profile.country}</h2>
      </div>
      <div>
        <p className="text-sm text-[var(--dim)]">
          {profile.dietVariety === "varied"
            ? "🔀 The app builds a different menu every day so your diet never gets boring. Swap any meal below, or shuffle for a surprise line-up."
            : "📌 Same diet every day, as you chose at setup. Swap any meal below for today, or switch to daily variety in ⚙ Settings."}
          {profile.allergies.length
            ? ` Meals containing ${profile.allergies.map(allergenLabel).join(", ")} are hidden (${hiddenCount} hidden) — always double-check ingredients before eating.`
            : ""}
        </p>
        {profile.dietVariety === "varied" && (
          <button onClick={shuffle}
            className="done-btn shine-btn mt-3 rounded-full px-5 py-2.5 font-extrabold">
            <span className="relative z-[2]">🔀 Shuffle today's menu</span>
          </button>
        )}
        <label className={`${labelCls} mt-3`} htmlFor="country">Country</label>
        <select id="country" className={inputCls} value={profile.country}
          onChange={(e) => onCountry(e.target.value)}>
          {Object.keys(COUNTRIES).map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>
      <section className={cardCls}>
        <div className="flex justify-between text-sm">
          <span>Today: <strong>{totals.kcal} kcal</strong> · <strong>{totals.protein}g protein</strong></span>
          <span className="text-[var(--dim)]">Target {t.kcal} · {t.protein}g</span>
        </div>
        <div className="mt-2"><Bar value={totals.kcal} max={t.kcal} color="var(--accent)" /></div>
        <div className="mt-2"><Bar value={totals.protein} max={t.protein} color="var(--brass)" /></div>
        {totals.protein >= t.protein && totals.picked > 0 && (
          <p className="mt-2 text-sm font-semibold text-[var(--accent)]">Protein target hit. That's how muscle is built.</p>
        )}
      </section>
      <section className={cardCls}>
        <h3 className="font-extrabold">
          {profile.dietVariety === "varied" ? "Your week of menus" : "Your daily menu (same all week)"}
        </h3>
        <p className="mt-1 text-sm text-[var(--dim)]">
          {profile.dietVariety === "varied"
            ? "A different breakfast, lunch, dinner and snack line-up every day — planned ahead so grocery shopping is easy."
            : "Identical every day, exactly as set up. Change it anytime in ⚙ Settings."}
        </p>
        <ul className="mt-3 space-y-2">
          {weekDates().map((d, i) => {
            const isToday = dateKey(d) === dateKey(new Date());
            const m = effectiveMeals(profile, isToday ? day.meals : {}, d);
            return (
              <li key={i} className={`rounded-xl p-3 text-sm ${isToday ? "bg-[var(--surface2)] ring-1 ring-[var(--accent)]" : "bg-[var(--surface2)]/50"}`}>
                <span className="font-extrabold">{DAY_FULL[i]}{isToday ? " · today" : ""}</span>
                <span className="mt-0.5 block text-[var(--dim)]">
                  {SLOTS.map(({ key }) => m[key]).filter(Boolean).join("  ·  ") || "No allergy-safe meals"}
                </span>
              </li>
            );
          })}
        </ul>
      </section>
      {SLOTS.map(({ key, label }) => (
        <section key={key}>
          <h3 className="mb-2 font-extrabold">{label}</h3>
          <div className="space-y-2">
            {safeMeals(profile, key).length === 0 && (
              <p className="text-sm text-[var(--dim)]">
                Every {label.toLowerCase()} option here contains one of your allergens — try another country above.
              </p>
            )}
            {safeMeals(profile, key).map((meal, mi) => {
              const selected = menu[key] === meal.name;
              return (
                <button key={meal.name} aria-pressed={selected}
                  aria-label={`Choose ${meal.name} for ${label}`}
                  onClick={() => updateDay({ meals: { ...day.meals, [key]: meal.name } })}
                  style={{ animationDelay: `${mi * 60}ms` }}
                  className={`meal-card fade-up-item flex w-full items-center gap-3 rounded-2xl border p-3 text-left ${
                    selected
                      ? "is-picked border-[var(--accent)] bg-[var(--surface2)] ring-2 ring-[var(--accent)]"
                      : "border-[var(--border)] bg-[var(--surface)]"}`}>
                  <span className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl sm:h-24 sm:w-24">
                    <img src={mealImage(profile.country, meal.name)} alt={meal.name} loading="lazy"
                      className="thumb h-full w-full object-cover" />
                    {selected && (
                      <span className="pop absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-[var(--accent)] text-sm font-black text-white" aria-hidden>✓</span>
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block">
                      <span className="font-bold">{meal.name}</span>
                      <span className="block text-sm text-[var(--dim)]">
                        {meal.kcal} kcal · {meal.protein}g protein
                      </span>
                    </span>
                    <span className="mt-0.5 block text-sm text-[var(--dim)]">
                      {meal.note} · <span aria-label={`spice level ${meal.spice} of 5`}>{spiceDots(meal.spice)}</span>
                      {selected ? " · picked for today" : ""}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      ))}
      <p className="text-xs text-[var(--dim)]">
        Portions are typical home servings; calories are estimates. Everything listed is halal by default —
        still check meat sourcing where it matters to you.
      </p>
    </div>
  );
}

function RecipesTab({ profile, onToggleFavorite }: {
  profile: Profile; onToggleFavorite: (name: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [maxSpice, setMaxSpice] = useState(5);
  const [open, setOpen] = useState<string | null>(null);
  const [country, setCountry] = useState("All");
  const [quick, setQuick] = useState(false);
  const [highProtein, setHighProtein] = useState(false);
  const [favsOnly, setFavsOnly] = useState(false);
  const safeRecipes = RECIPES.filter((r) => isAllergySafe(recipeAllergens(r), profile.allergies));
  const hiddenCount = RECIPES.length - safeRecipes.length;
  const countries = ["All", ...Object.keys(COUNTRIES)];
  const list = safeRecipes.filter((r) =>
    r.spice <= maxSpice &&
    (country === "All" || r.country === country) &&
    (!quick || r.minutes <= 30) &&
    (!highProtein || r.protein >= 40) &&
    (!favsOnly || profile.favoriteRecipes.includes(r.name)) &&
    (r.name + r.country).toLowerCase().includes(query.toLowerCase()));
  const surprise = () => {
    const pick = list[Math.floor(Math.random() * list.length)];
    if (pick) setOpen(pick.name);
  };
  return (
    <div className="mt-4 space-y-4">
      <div className="zoomwrap relative overflow-hidden rounded-3xl">
        <img src={recipeImage("High-Protein Chicken Karahi")} alt="Chicken karahi in a wok" className="hero-img h-40 w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" aria-hidden />
        <div className="absolute bottom-3 left-4 text-white">
          <h2 className="text-2xl font-black">Spicy halal recipes</h2>
          <p className="text-sm text-white/85">
            {RECIPES.length} recipes from 9 countries — real food, lighter oil, protein kept high.
            A new Recipe of the Day lands on Today every morning.
          </p>
        </div>
      </div>
      <div>
        <label className={labelCls} htmlFor="recipe-search">Search recipes</label>
        <input id="recipe-search" className={inputCls} value={query}
          placeholder="Karahi, geprek, tagine…"
          onChange={(e) => setQuery(e.target.value)} />
      </div>
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Maximum spice level">
        <span className="text-sm font-bold">Max spice</span>
        {[1, 2, 3, 4, 5].map((v) => (
          <button key={v} aria-pressed={maxSpice === v} onClick={() => setMaxSpice(v)}
            className={`rounded-full border px-3 py-1.5 text-sm font-bold ${
              maxSpice === v ? "border-[var(--chili)] bg-[var(--chili)] text-white" : "border-[var(--border)] bg-[var(--surface)]"}`}>
            {"🌶".repeat(v)}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter recipes by country">
        {countries.map((c) => (
          <button key={c} aria-pressed={country === c} onClick={() => setCountry(c)}
            className={`rounded-full border px-3 py-1.5 text-sm font-bold ${
              country === c ? "border-[var(--accent)] bg-[var(--accent)] text-white" : "border-[var(--border)] bg-[var(--surface)]"}`}>
            {c}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Recipe filters">
        {([
          [quick, setQuick, "⏱ Quick (≤30 min)"],
          [highProtein, setHighProtein, "💪 High protein (40g+)"],
          [favsOnly, setFavsOnly, "♥ My favourites"],
        ] as [boolean, (v: boolean) => void, string][]).map(([on, set, label]) => (
          <button key={label} aria-pressed={on} onClick={() => set(!on)}
            className={`rounded-full border px-3 py-1.5 text-sm font-bold ${
              on ? "border-[var(--accent)] bg-[var(--accent)] text-white" : "border-[var(--border)] bg-[var(--surface)]"}`}>
            {label}
          </button>
        ))}
        <button onClick={surprise} disabled={!list.length}
          className="done-btn rounded-full px-4 py-1.5 text-sm font-extrabold disabled:opacity-50">
          <span className="relative z-[2]">🎲 Surprise me</span>
        </button>
      </div>
      <p className="text-sm text-[var(--dim)]" role="status">
        Showing {list.length} of {safeRecipes.length} recipes
        {hiddenCount > 0
          ? ` · ${hiddenCount} hidden because they contain your allergens (${profile.allergies.map(allergenLabel).join(", ")}). Always check ingredients before cooking.`
          : "."}
      </p>
      {list.length === 0 && <p className="text-[var(--dim)]">No recipes match — raise the spice level, clear a filter, or tap ♥ on recipes to build your favourites.</p>}
      {list.map((r) => (
        <section key={r.name} className={cardCls}>
          <button className="flex w-full items-center gap-3 text-left" aria-expanded={open === r.name}
            aria-label={`${open === r.name ? "Hide" : "Show"} recipe for ${r.name}`}
            onClick={() => setOpen(open === r.name ? null : r.name)}>
            <span className="h-20 w-20 shrink-0 overflow-hidden rounded-xl sm:h-24 sm:w-24">
              <img src={recipeImage(r.name)} alt={r.name} loading="lazy" className="thumb h-full w-full object-cover" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex items-baseline justify-between gap-2">
                <span className="font-extrabold">{r.name}</span>
                <span aria-hidden>{open === r.name ? "▾" : "▸"}</span>
              </span>
              <span className="mt-0.5 block text-sm text-[var(--dim)]">
                {r.country} · {spiceDots(r.spice)} · {r.minutes} min · {r.kcal} kcal · {r.protein}g protein
              </span>
            </span>
          </button>
          <button
            aria-pressed={profile.favoriteRecipes.includes(r.name)}
            aria-label={profile.favoriteRecipes.includes(r.name)
              ? `Remove ${r.name} from favourites` : `Save ${r.name} to favourites`}
            onClick={() => onToggleFavorite(r.name)}
            className={`mt-2 rounded-full border px-3 py-1.5 text-sm font-bold ${
              profile.favoriteRecipes.includes(r.name)
                ? "border-[var(--chili)] bg-[var(--chili)] text-white"
                : "border-[var(--border)] text-[var(--dim)]"}`}>
            {profile.favoriteRecipes.includes(r.name) ? "♥ Favourite" : "♡ Save as favourite"}
          </button>
          <div className="expand-wrap" style={{ gridTemplateRows: open === r.name ? "1fr" : "0fr", opacity: open === r.name ? 1 : 0 }}>
            <div className="overflow-hidden">
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div>
                <h4 className="font-bold">Ingredients</h4>
                <ul className="mt-1 list-disc space-y-0.5 pl-5 text-sm">
                  {r.ingredients.map((i) => <li key={i}>{i}</li>)}
                </ul>
              </div>
              <div>
                <h4 className="font-bold">Method</h4>
                <ol className="mt-1 list-decimal space-y-0.5 pl-5 text-sm">
                  {r.steps.map((s) => <li key={s}>{s}</li>)}
                </ol>
              </div>
            </div>
            </div>
          </div>
        </section>
      ))}
    </div>
  );
}

function ProgressTab({ profile, days, workouts }: {
  profile: Profile; days: Day[]; workouts: Workout[];
}) {
  const queryClient = useQueryClient();
  const del = useMutation({
    mutationFn: (id: number) => api.deleteWorkout({ id }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["state"] }),
  });
  const weights = days
    .filter((d) => d.weightKg !== null)
    .sort((a, b) => a.date.localeCompare(b.date));
  const weekAgo = dateKey(new Date(Date.now() - 7 * 86400000));
  const weekVolume = workouts.filter((w) => w.date >= weekAgo)
    .reduce((s, w) => s + w.volumeKg, 0);
  const prs = new Map<string, number>();
  for (const w of workouts) {
    for (const s of w.sets) {
      if (s.done && s.weightKg > (prs.get(s.exercise) ?? 0)) prs.set(s.exercise, s.weightKg);
    }
  }
  const prList = [...prs.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8);
  const t = targets(profile);

  let chart: ReactNode = null;
  if (weights.length >= 2) {
    const vals = weights.map((w) => w.weightKg ?? 0);
    const min = Math.min(...vals) - 1, max = Math.max(...vals) + 1;
    const pts = weights.map((w, i) => {
      const x = (i / (weights.length - 1)) * 300;
      const y = 90 - (((w.weightKg ?? 0) - min) / (max - min)) * 80;
      return `${x},${y}`;
    }).join(" ");
    chart = (
      <svg viewBox="0 0 300 100" className="mt-2 w-full" role="img"
        aria-label={`Body weight from ${vals[0]} to ${vals[vals.length - 1]} kilograms`}>
        <polyline points={pts} fill="none" stroke="var(--accent)" strokeWidth="2.5" />
      </svg>
    );
  }

  return (
    <div className="mt-4 space-y-4">
      <div className="zoomwrap relative overflow-hidden rounded-3xl">
        <img src={deadliftImg} alt="Athlete deadlifting a loaded barbell" className="hero-img h-36 w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" aria-hidden />
        <h2 className="absolute bottom-3 left-4 text-2xl font-black text-white">Progress</h2>
      </div>
      <div className="grid grid-cols-3 gap-2 text-center">
        {[
          { label: "Workouts logged", value: String(workouts.filter((w) => w.title !== "Face routine").length) },
          { label: "Volume last 7 days", value: `${Math.round(weekVolume)} kg` },
          { label: "Daily target", value: `${t.kcal} kcal` },
        ].map((s) => (
          <div key={s.label} className={`${cardCls} !p-3`}>
            <p className="text-lg font-black">{s.value}</p>
            <p className="text-xs text-[var(--dim)]">{s.label}</p>
          </div>
        ))}
      </div>

      <section className={cardCls}>
        <h3 className="font-extrabold">Body weight</h3>
        {weights.length === 0 && (
          <p className="mt-1 text-sm text-[var(--dim)]">
            Log your weight in the Today check-in. Weigh in the morning, same time, and judge the weekly trend — not single days.
          </p>
        )}
        {chart}
        {weights.length > 0 && (
          <p className="mt-1 text-sm">
            Latest <strong>{weights[weights.length - 1]?.weightKg} kg</strong>
            {weights.length > 1 && (
              <> · change since first log{" "}
                <strong>{(((weights[weights.length - 1]?.weightKg ?? 0) - (weights[0]?.weightKg ?? 0))).toFixed(1)} kg</strong>
              </>
            )}
          </p>
        )}
        {(() => {
          const w = weighInStatus(profile, days);
          return (
            <p className="mt-2 rounded-xl bg-[var(--surface2)] p-3 text-sm" role="status">
              ⚖ <strong>{w.due ? "Weigh-in due now" : `Next weigh-in: ${w.nextKey ? fmtDate(w.nextKey) : ""}`}</strong>
              {" "}· every {profile.weighInEveryDays === 7 ? "week" : "2 weeks"}
              {w.last ? ` · last ${w.last.weightKg} kg on ${fmtDate(w.last.date)}` : " · none logged yet"}.
              Change the schedule in ⚙ Settings.
            </p>
          );
        })()}
        <p className="mt-2 text-sm text-[var(--dim)]">
          Weekly check-in rule: {profile.goal === "lose"
            ? "not losing ~0.5 kg/week for 2 weeks? Cut 150 kcal or add 2,000 daily steps."
            : profile.goal === "muscle"
              ? "not gaining ~0.25 kg/week for 2 weeks? Add 150 kcal, mostly carbs around training."
              : "weight stable and lifts rising? You're recomping — keep going."}
        </p>
      </section>

      <section className={cardCls}>
        <h3 className="font-extrabold">Personal records</h3>
        {prList.length === 0
          ? <p className="mt-1 text-sm text-[var(--dim)]">Log a gym workout and your best lifts appear here.</p>
          : (
            <ul className="mt-2 space-y-1 text-sm">
              {prList.map(([name, kg]) => (
                <li key={name} className="flex justify-between">
                  <span>{name}</span><strong>{kg} kg</strong>
                </li>
              ))}
            </ul>
          )}
      </section>

      <section className={cardCls}>
        <h3 className="font-extrabold">Workout history</h3>
        {workouts.length === 0 && (
          <p className="mt-1 text-sm text-[var(--dim)]">Nothing logged yet — your first session starts the streak.</p>
        )}
        <ul className="mt-2 space-y-2">
          {workouts.slice(0, 20).map((w) => (
            <li key={w.id} className="flex items-center justify-between gap-2 text-sm">
              <span>
                <strong>{w.title}</strong> · {w.date} · {w.sets.filter((s) => s.done).length} sets
                {w.volumeKg > 0 ? ` · ${Math.round(w.volumeKg)} kg volume` : ""}
              </span>
              <button aria-label={`Delete ${w.title} workout from ${w.date}`}
                className="shrink-0 rounded-full border border-[var(--border)] px-3 py-1 font-semibold"
                onClick={() => del.mutate(w.id)}>
                Delete
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

const FACE_EXERCISES: {
  name: string; icon: string; sets: number; base: number; unit: "reps" | "sec";
  target: string; how: string;
}[] = [
  { name: "Chin tucks", icon: "🧲", sets: 2, base: 10, unit: "reps", target: "Neck posture · under-chin area",
    how: "Sit tall, look straight ahead. Glide your chin straight back (make a double chin), hold 3 seconds, release slowly. No tilting down." },
  { name: "Jaw release", icon: "🦁", sets: 2, base: 10, unit: "reps", target: "Jaw mobility · tension release",
    how: "Open your mouth slowly as wide as is comfortable, then close slowly. Smooth and controlled — never force it or push through clicking/pain." },
  { name: "Cheek lifts", icon: "😁", sets: 2, base: 12, unit: "reps", target: "Cheeks · smile muscles",
    how: "Smile wide, then lift your cheeks up toward your eyes as if squinting happily. Hold 5 seconds, relax fully between reps." },
  { name: "Brow raise & relax", icon: "🤨", sets: 2, base: 10, unit: "reps", target: "Forehead · brow area",
    how: "Raise your eyebrows as high as you can, hold 5 seconds, then let everything drop and relax. Keep your head still." },
  { name: "Tongue press", icon: "👅", sets: 2, base: 10, unit: "reps", target: "Under-chin · tongue posture",
    how: "Press your whole tongue flat against the roof of your mouth, hold 5 seconds while breathing through your nose, then relax." },
  { name: "Neck side stretch", icon: "🦒", sets: 2, base: 30, unit: "sec", target: "Neck · jawline posture",
    how: "Tilt one ear toward the same shoulder until you feel a gentle stretch. Hold, breathe, then switch sides. Shoulders stay down." },
];

/** Shrink a picked photo client-side so uploads stay fast. */
async function resizePhoto(file: File): Promise<{ dataBase64: string; mimeType: string }> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = () => reject(new Error("Could not read that photo — try a JPG or PNG."));
      i.src = url;
    });
    const scale = Math.min(1, 900 / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
    const ctx2d = canvas.getContext("2d");
    if (!ctx2d) throw new Error("Could not process that photo on this device.");
    ctx2d.drawImage(img, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", 0.85));
    if (!blob) throw new Error("Could not process that photo on this device.");
    return await fileToBase64(blob);
  } finally {
    URL.revokeObjectURL(url);
  }
}

function FaceTab({ profile, workouts, photos, days, todayKey }: {
  profile: Profile; workouts: Workout[]; photos: FacePhoto[]; days: Day[]; todayKey: string;
}) {
  const queryClient = useQueryClient();
  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["state"] });
  const levelBonus = profile.level === "advanced" ? 4 : profile.level === "intermediate" ? 2 : 0;
  const prescribed = FACE_EXERCISES.map((e) => ({
    ...e,
    amount: e.base + (e.unit === "sec" ? levelBonus * 5 : levelBonus),
  }));
  const [doneSet, setDoneSet] = useState<Record<string, boolean>>({});
  const [expandedFaceClip, setExpandedFaceClip] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const doneCount = prescribed.filter((e) => doneSet[e.name]).length;
  const faceSessions = workouts.filter((w) => w.title === "Face routine");
  const doneToday = faceSessions.some((w) => w.date === todayKey);

  const logRoutine = useMutation({
    mutationFn: () => api.logWorkout({
      date: todayKey, title: "Face routine", mode: "face",
      sets: prescribed.map((e) => ({
        exercise: e.name, variant: "", weightKg: 0, reps: e.amount,
        done: Boolean(doneSet[e.name]),
      })),
    }),
    onSuccess: () => {
      invalidate();
      setMessage("Face routine saved. Small daily work + overall fat loss, sleep and water is what changes a face over weeks.");
    },
    onError: (e) => setMessage(`Could not save: ${String(e)}`),
  });

  const [note, setNote] = useState("");
  const [photoMsg, setPhotoMsg] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<number | null>(null);
  const addPhoto = useMutation({
    mutationFn: (args: { dataBase64: string; mimeType: "image/jpeg" | "image/png" | "image/webp" }) =>
      api.addFacePhoto({ date: todayKey, note: note.trim(), ...args }),
    onSuccess: () => {
      invalidate();
      setNote("");
      setPhotoMsg("Face photo saved. Take the next one in the same light and angle to compare fairly.");
    },
    onError: (e) => setPhotoMsg(`Could not save photo: ${String(e)}`),
  });
  const deletePhoto = useMutation({
    mutationFn: (id: number) => api.deleteFacePhoto({ id }),
    onSuccess: () => { invalidate(); setConfirmDelete(null); },
    onError: (e) => setPhotoMsg(`Could not delete photo: ${String(e)}`),
  });
  const onPickPhoto = async (file: File | undefined) => {
    if (!file) return;
    setPhotoMsg(null);
    try {
      const { dataBase64, mimeType } = await resizePhoto(file);
      if (mimeType !== "image/jpeg" && mimeType !== "image/png" && mimeType !== "image/webp") {
        setPhotoMsg("That photo format is not supported — try a JPG or PNG.");
        return;
      }
      addPhoto.mutate({ dataBase64, mimeType });
    } catch (e) {
      setPhotoMsg(e instanceof Error ? e.message : "Could not read that photo.");
    }
  };

  // Before / after compare: oldest vs newest by default, either side changeable.
  const chronological = [...photos].sort((a, b) =>
    a.date.localeCompare(b.date) || a.id - b.id);
  const [beforeId, setBeforeId] = useState<number | null>(null);
  const [afterId, setAfterId] = useState<number | null>(null);
  const [wipe, setWipe] = useState(50);
  const before = chronological.find((p) => p.id === beforeId) ?? chronological[0] ?? null;
  const after = chronological.find((p) => p.id === afterId)
    ?? chronological[chronological.length - 1] ?? null;
  const weightNear = (date: string): number | null => {
    const logged = days
      .filter((d) => d.weightKg !== null && d.date <= date)
      .sort((a, b) => b.date.localeCompare(a.date));
    return logged[0]?.weightKg ?? null;
  };
  const daysBetween = before && after
    ? Math.round((new Date(`${after.date}T00:00:00`).getTime()
      - new Date(`${before.date}T00:00:00`).getTime()) / 86400000)
    : 0;

  return (
    <div className="mt-4 space-y-4">
      <section className="geo relative overflow-hidden rounded-3xl p-5">
        <img src={faceImg} alt="Real photo of a man in profile, jawline visible"
          className="hero-img absolute inset-0 h-full w-full object-cover object-[78%_18%] opacity-70" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0b2e24] via-[#0b2e24]/70 to-transparent" aria-hidden />
        <div className="relative max-w-[70%]">
          <p className="text-xs font-bold uppercase tracking-widest text-[#d9b84a]">😊 Face training · ~5 min</p>
          <h2 className="mt-1 text-3xl font-black leading-none">Train your face too</h2>
          <p className="mt-2 text-sm text-[#e8e2c8]">
            The app sets every rep for your {profile.level} level. Every exercise has a real
            form clip to watch first. Do it daily, tap Done on each exercise, and
            track your face photos below to see the difference.
          </p>
          <p className="mt-2 text-sm font-bold text-[#d9b84a]" role="status">
            {doneToday
              ? `✓ Done today · ${faceSessions.length} face session${faceSessions.length === 1 ? "" : "s"} total`
              : faceSessions.length
                ? `${faceSessions.length} face session${faceSessions.length === 1 ? "" : "s"} logged · last ${faceSessions[0]?.date}`
                : "First session today — let's go"}
          </p>
        </div>
      </section>

      <section className={cardCls}>
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="font-extrabold">Today's face routine</h3>
          <span className="text-sm font-bold text-[var(--dim)]">{doneCount}/{prescribed.length} done</span>
        </div>
        <div className="mt-2"><Bar value={doneCount} max={prescribed.length} color="var(--accent)" /></div>
        <div className="mt-3 space-y-3">
          {prescribed.map((e, i) => {
            const done = Boolean(doneSet[e.name]);
            return (
              <div key={e.name} className={`set-row fade-up-item rounded-2xl border p-3 ${
                done ? "border-[var(--accent)] bg-[var(--surface2)]" : "border-[var(--border)]"}`}
                style={{ animationDelay: `${i * 60}ms` }}>
                <div className="flex items-start gap-3">
                  <button type="button"
                    aria-label={`${expandedFaceClip === e.name ? "Hide" : "Watch"} form clip for ${e.name}`}
                    aria-expanded={expandedFaceClip === e.name}
                    onClick={() => setExpandedFaceClip(expandedFaceClip === e.name ? null : e.name)}
                    className="h-[76px] w-[104px] shrink-0 overflow-hidden rounded-xl border border-[var(--border)] p-0">
                    <ExerciseClip name={e.name} />
                  </button>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h4 className="font-extrabold">{e.name}</h4>
                      <span className="pop rounded-full bg-[var(--accent)] px-2.5 py-0.5 text-sm font-black text-white">
                        🔒 App set: {e.sets} × {e.amount} {e.unit}
                      </span>
                    </div>
                    <p className="text-xs font-bold uppercase tracking-wide text-[var(--dim)]">{e.target}</p>
                    <p className="mt-1 text-sm text-[var(--dim)]">{e.how}</p>
                    <button type="button"
                      aria-label={`${expandedFaceClip === e.name ? "Hide" : "Watch"} form clip and steps for ${e.name}`}
                      aria-expanded={expandedFaceClip === e.name}
                      onClick={() => setExpandedFaceClip(expandedFaceClip === e.name ? null : e.name)}
                      className="mt-2 rounded-full border border-[var(--accent)] px-3 py-1 text-sm font-black text-[var(--accent)]">
                      {expandedFaceClip === e.name ? "Hide form clip" : "▶ Watch form clip"}
                    </button>
                  </div>
                </div>
                {expandedFaceClip === e.name && <FormClipPanel name={e.name} />}
                <button type="button" aria-pressed={done}
                  aria-label={`${e.name}: ${done ? "completed, tap to undo" : `mark done, ${e.sets} sets of ${e.amount} ${e.unit}`}`}
                  onClick={() => setDoneSet((s) => ({ ...s, [e.name]: !s[e.name] }))}
                  className={`done-btn mt-3 flex h-11 w-full items-center justify-center gap-1.5 rounded-full text-sm font-black tracking-wide ${done ? "is-done" : ""}`}>
                  {done ? (
                    <>
                      <svg className="check-svg shrink-0" width="20" height="20" viewBox="0 0 56 56" fill="none" aria-hidden>
                        <circle cx="28" cy="28" r="26" stroke="#d9b84a" strokeWidth="4" />
                        <path d="M17 29 L25 37 L40 20" stroke="#ffffff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      <span className="relative z-[2]">Completed</span>
                    </>
                  ) : (
                    <span className="relative z-[2]">DONE · {e.sets} × {e.amount} {e.unit}</span>
                  )}
                </button>
              </div>
            );
          })}
        </div>
        <button
          className={`done-btn mt-4 w-full rounded-full py-3.5 font-black disabled:opacity-50 ${doneCount === prescribed.length ? "shine-btn" : ""}`}
          disabled={logRoutine.isPending}
          onClick={() => {
            if (doneCount === 0) {
              setMessage("Tap Done on at least one face exercise before saving.");
              return;
            }
            logRoutine.mutate();
          }}>
          <span className="relative z-[2]">
            {logRoutine.isPending ? "Saving…"
              : doneCount === prescribed.length ? "🏆 Finish & save face routine"
              : "Finish & save face routine"}
          </span>
        </button>
        {message && <p className="pop mt-3 rounded-xl bg-[var(--surface2)] p-3 text-sm" role="status">{message}</p>}
        <p className="mt-3 text-xs text-[var(--dim)]">
          Honest note: face exercises help muscle tone, posture and jaw comfort, but visible
          face shape change mostly comes from overall body fat, sleep, water and salt — that's
          what your training, diet and weigh-ins are already doing. Stop any exercise that causes
          jaw pain, clicking or dizziness.
        </p>
      </section>

      <section className={cardCls} aria-label="Face progress pictures">
        <h3 className="font-extrabold">📸 Face pictures — see the difference</h3>
        <p className="mt-1 text-sm text-[var(--dim)]">
          Take one every {profile.weighInEveryDays === 7 ? "week" : "2 weeks"}, same time as your
          weigh-in. Same light, same angle, same distance, neutral expression — then the
          before / after slider below shows the real change. Photos stay saved in ApexFit.
        </p>
        <label className={`${labelCls} mt-3`} htmlFor="face-note">Note (optional)</label>
        <input id="face-note" className={inputCls} value={note} {...FIELDS.addFacePhoto.note}
          placeholder="e.g. Week 1, morning, no pump"
          onChange={(e) => setNote(e.target.value)} />
        <label className="done-btn shine-btn mt-3 flex cursor-pointer items-center justify-center rounded-full py-3.5 font-black">
          <span className="relative z-[2]">
            {addPhoto.isPending ? "Saving photo…" : "📸 Add today's face photo"}
          </span>
          <input type="file" accept="image/*" className="sr-only"
            aria-label="Add today's face photo"
            disabled={addPhoto.isPending}
            onChange={(e) => { void onPickPhoto(e.target.files?.[0]); e.target.value = ""; }} />
        </label>
        {photoMsg && <p className="pop mt-2 text-sm font-semibold" role="status">{photoMsg}</p>}

        {photos.length === 0 && (
          <p className="mt-3 rounded-xl bg-[var(--surface2)] p-3 text-sm text-[var(--dim)]">
            No face photos yet. Add your first one today — future you will thank you when
            the before / after comparison starts showing the change.
          </p>
        )}

        {before && after && before.id !== after.id && (
          <div className="mt-4">
            <h4 className="font-extrabold">Before / after</h4>
            <p className="mt-0.5 text-sm text-[var(--dim)]">
              {fmtDate(before.date)}{weightNear(before.date) ? ` · ${weightNear(before.date)} kg` : ""}
              {" → "}{fmtDate(after.date)}{weightNear(after.date) ? ` · ${weightNear(after.date)} kg` : ""}
              {daysBetween > 0 ? ` · ${daysBetween} days apart` : ""}
            </p>
            <div className="relative mt-2 aspect-[3/4] overflow-hidden rounded-3xl bg-[var(--surface2)]">
              <img src={after.url} alt={`Face photo after, ${fmtDate(after.date)}`}
                className="absolute inset-0 h-full w-full object-cover" />
              <img src={before.url} alt={`Face photo before, ${fmtDate(before.date)}`}
                className="absolute inset-0 h-full w-full object-cover"
                style={{ clipPath: `inset(0 ${100 - wipe}% 0 0)` }} />
              <div aria-hidden className="absolute inset-y-0 w-1 bg-[#d9b84a] shadow"
                style={{ left: `calc(${wipe}% - 2px)` }} />
              <span className="absolute left-3 top-3 rounded-full bg-black/60 px-2.5 py-1 text-xs font-black text-white">
                BEFORE · {fmtDate(before.date)}
              </span>
              <span className="absolute right-3 top-3 rounded-full bg-black/60 px-2.5 py-1 text-xs font-black text-white">
                AFTER · {fmtDate(after.date)}
              </span>
            </div>
            <label className={`${labelCls} mt-2`} htmlFor="face-wipe">
              Slide to compare before and after
            </label>
            <input id="face-wipe" type="range" min={0} max={100} value={wipe}
              className="w-full accent-[var(--accent)]"
              onChange={(e) => setWipe(parseInt(e.target.value))} />
            <div className="mt-2 grid grid-cols-2 gap-2">
              <div>
                <label className={labelCls} htmlFor="face-before">Before photo</label>
                <select id="face-before" className={inputCls} value={before.id}
                  onChange={(e) => setBeforeId(parseInt(e.target.value))}>
                  {chronological.map((p) => (
                    <option key={p.id} value={p.id}>{fmtDate(p.date)}{p.note ? ` · ${p.note}` : ""}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelCls} htmlFor="face-after">After photo</label>
                <select id="face-after" className={inputCls} value={after.id}
                  onChange={(e) => setAfterId(parseInt(e.target.value))}>
                  {chronological.map((p) => (
                    <option key={p.id} value={p.id}>{fmtDate(p.date)}{p.note ? ` · ${p.note}` : ""}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        )}

        {photos.length > 0 && (
          <div className="mt-4 grid grid-cols-3 gap-2">
            {photos.map((p) => (
              <figure key={p.id} className="fade-up-item overflow-hidden rounded-2xl border border-[var(--border)]">
                <img src={p.url} alt={`Face progress photo, ${fmtDate(p.date)}`} loading="lazy"
                  className="aspect-[3/4] w-full object-cover" />
                <figcaption className="p-2 text-xs">
                  <span className="block font-extrabold">{fmtDate(p.date)}</span>
                  {weightNear(p.date) && <span className="block text-[var(--dim)]">{weightNear(p.date)} kg</span>}
                  {p.note && <span className="block truncate text-[var(--dim)]">{p.note}</span>}
                  {confirmDelete === p.id ? (
                    <span className="mt-1 flex gap-1">
                      <button aria-label={`Confirm delete face photo from ${fmtDate(p.date)}`}
                        className="rounded-full bg-[var(--chili)] px-2 py-1 font-bold text-white"
                        onClick={() => deletePhoto.mutate(p.id)}>Delete</button>
                      <button aria-label="Cancel delete"
                        className="rounded-full border border-[var(--border)] px-2 py-1 font-bold"
                        onClick={() => setConfirmDelete(null)}>Keep</button>
                    </span>
                  ) : (
                    <button aria-label={`Delete face photo from ${fmtDate(p.date)}`}
                      className="mt-1 rounded-full border border-[var(--border)] px-2 py-1 font-bold"
                      onClick={() => setConfirmDelete(p.id)}>
                      Delete
                    </button>
                  )}
                </figcaption>
              </figure>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function SettingsView({ profile, days, facePhotoCount, saveError, onBack, onSaveProfile, onEditPlan, onWeighIn, onOpenFace }: {
  profile: Profile; days: Day[]; facePhotoCount: number; saveError: string | null;
  onBack: () => void; onSaveProfile: (p: Profile) => void; onEditPlan: () => void;
  onWeighIn: (kg: number) => void; onOpenFace: () => void;
}) {
  const w = weighInStatus(profile, days);
  const [weightInput, setWeightInput] = useState("");
  const [weightMsg, setWeightMsg] = useState<string | null>(null);
  const patch = (p: Partial<Profile>) => onSaveProfile({ ...profile, ...p });

  const segBtn = (active: boolean) =>
    `flex-1 rounded-full px-3 py-2.5 text-sm font-extrabold transition-all ${
      active ? "bg-[var(--accent)] text-white shadow" : "text-[var(--dim)]"}`;

  return (
    <main className="mx-auto max-w-3xl px-4 pb-16 pt-4">
      <div className="flex items-center gap-3">
        <button onClick={onBack} aria-label="Back from settings"
          className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-2 font-bold">
          ← Back
        </button>
        <div>
          <p className="text-xs font-black uppercase tracking-[0.3em] text-[var(--accent)]">
            Apex<span className="text-[var(--brass)]">Fit</span>
          </p>
          <h1 className="text-2xl font-extrabold tracking-tight">Settings</h1>
        </div>
      </div>
      {saveError && (
        <p className="mt-3 rounded-xl bg-[var(--surface2)] p-3 text-sm font-semibold" role="alert">
          Could not save: {saveError}
        </p>
      )}

      <div className="anim-in tab-enter mt-4 space-y-4">
        <section className={cardCls} aria-label="Appearance">
          <h2 className="font-extrabold">🎨 Appearance</h2>
          <p className="mt-1 text-sm text-[var(--dim)]">
            Pick how ApexFit looks. System follows your phone's dark / light setting automatically.
          </p>
          <div className="mt-3 flex rounded-full border border-[var(--border)] bg-[var(--surface2)] p-1"
            role="group" aria-label="Theme">
            {([
              ["light", "☀ Light"],
              ["dark", "🌙 Dark"],
              ["system", "◐ System"],
            ] as [Profile["theme"], string][]).map(([v, label]) => (
              <button key={v} aria-pressed={profile.theme === v}
                aria-label={`Theme: ${label.replace(/^\S+ /, "")}`}
                className={segBtn(profile.theme === v)}
                onClick={() => { applyTheme(v); patch({ theme: v }); }}>
                {label}
              </button>
            ))}
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2" aria-hidden>
            <div className="rounded-xl border border-[#cfdcc9] bg-[#edf1ea] p-3">
              <div className="h-2 w-2/3 rounded bg-[#10241b]" />
              <div className="mt-2 h-2 w-1/2 rounded bg-[#5b6f62]" />
              <div className="mt-3 h-6 w-20 rounded-full bg-[#14663f]" />
              <p className="mt-2 text-xs font-bold text-[#10241b]">Light preview</p>
            </div>
            <div className="rounded-xl border border-[#24483a] bg-[#081a13] p-3">
              <div className="h-2 w-2/3 rounded bg-[#f0edda]" />
              <div className="mt-2 h-2 w-1/2 rounded bg-[#a3b8a6]" />
              <div className="mt-3 h-6 w-20 rounded-full bg-[#46c07d]" />
              <p className="mt-2 text-xs font-bold text-[#f0edda]">Dark preview</p>
            </div>
          </div>
          <p className="mt-2 text-sm text-[var(--dim)]" role="status">
            Now using: <strong className="text-[var(--text)]">
              {profile.theme === "system" ? "System preference" : profile.theme === "dark" ? "Dark mode" : "Light mode"}
            </strong>
          </p>
        </section>

        <section className={cardCls} aria-label="Weight check-in schedule">
          <h2 className="font-extrabold">⚖ Weight check-in</h2>
          <p className="mt-1 text-sm text-[var(--dim)]">
            ApexFit reminds you to weigh in again on this schedule and recalibrates your
            calories, protein and prescribed kg from the new weight.
          </p>
          <div className="mt-3 flex rounded-full border border-[var(--border)] bg-[var(--surface2)] p-1"
            role="group" aria-label="Weigh-in frequency">
            {([[7, "Every week"], [14, "Every 2 weeks"]] as [7 | 14, string][]).map(([v, label]) => (
              <button key={v} aria-pressed={profile.weighInEveryDays === v}
                aria-label={`Weigh in ${label.toLowerCase()}`}
                className={segBtn(profile.weighInEveryDays === v)}
                onClick={() => patch({ weighInEveryDays: v })}>
                {label}
              </button>
            ))}
          </div>
          <p className="mt-3 rounded-xl bg-[var(--surface2)] p-3 text-sm" role="status">
            {w.last
              ? <>Last weigh-in: <strong>{w.last.weightKg} kg</strong> on {fmtDate(w.last.date)}.{" "}
                  {w.due
                    ? <strong>Due now{w.overdueDays > 0 ? ` (${w.overdueDays} day${w.overdueDays > 1 ? "s" : ""} overdue)` : ""}.</strong>
                    : <>Next: <strong>{w.nextKey ? fmtDate(w.nextKey) : ""}</strong>.</>}</>
              : <><strong>No weigh-in logged yet</strong> — your first one starts the schedule.</>}
          </p>
          <div className="mt-3 flex items-end gap-2">
            <div className="flex-1">
              <label className={labelCls} htmlFor="settings-weight">Weigh in now (kg)</label>
              <input id="settings-weight" type="number" inputMode="decimal" step="0.1" min="30" max="300"
                className={inputCls} placeholder={String(profile.weightKg)}
                value={weightInput} onChange={(e) => setWeightInput(e.target.value)} />
            </div>
            <button className="done-btn shrink-0 rounded-full px-5 py-2.5 font-extrabold"
              onClick={() => {
                const kg = parseFloat(weightInput);
                if (!(kg >= 30 && kg <= 300)) {
                  setWeightMsg("Enter a weight between 30 and 300 kg.");
                  return;
                }
                onWeighIn(kg);
                setWeightInput("");
                setWeightMsg(`Saved ${kg} kg. Next weigh-in in ${profile.weighInEveryDays === 7 ? "1 week" : "2 weeks"}.`);
              }}>
              <span className="relative z-[2]">Save weight</span>
            </button>
          </div>
          {weightMsg && <p className="pop mt-2 text-sm font-semibold" role="status">{weightMsg}</p>}
          <p className="mt-2 text-xs text-[var(--dim)]">
            Tip: same time each weigh-in — morning, after the bathroom, before food. Judge the trend, not one day.
          </p>
        </section>

        <section className={cardCls} aria-label="Plan settings">
          <h2 className="font-extrabold">🏋 Your plan</h2>
          <dl className="mt-2 space-y-1.5 text-sm">
            {[
              ["Mode", profile.mode === "gym" ? `Gym · ${(SPLITS[profile.split] ?? SPLITS.ppl)?.label}`
                : profile.mode === "home" ? "Home · pure bodyweight" : "Balance Mode · gym + home"],
              ["Training", `${profile.daysPerWeek} days/week · ${profile.minutesPerDay} min · ${profile.level}`],
              ["Goal", profile.goal === "lose" ? "Lose fat" : profile.goal === "muscle" ? "Build muscle" : "Get fit / maintain"],
              ["Food country", profile.country],
              ["Rest + cheat day", DAY_FULL[profile.cheatDay] ?? ""],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-3">
                <dt className="text-[var(--dim)]">{k}</dt>
                <dd className="text-right font-bold">{v}</dd>
              </div>
            ))}
          </dl>

          <p className="mt-4 text-sm font-bold">Diet variety</p>
          <div className="mt-1 flex rounded-full border border-[var(--border)] bg-[var(--surface2)] p-1"
            role="group" aria-label="Diet variety">
            {([
              ["varied", "🔀 Change daily"],
              ["same", "📌 Same daily"],
            ] as [Profile["dietVariety"], string][]).map(([v, label]) => (
              <button key={v} aria-pressed={profile.dietVariety === v}
                aria-label={`Diet: ${label.replace(/^\S+ /, "")}`}
                className={segBtn(profile.dietVariety === v)}
                onClick={() => patch({ dietVariety: v })}>
                {label}
              </button>
            ))}
          </div>

          <label className="mt-4 flex items-center justify-between gap-3 font-bold">
            <span>🌙 Ramadan / fasting mode
              <span className="block text-sm font-normal text-[var(--dim)]">
                Lighter volume, Sehri / Iftar guidance on Today.
              </span>
            </span>
            <input type="checkbox" className="h-6 w-6 shrink-0" checked={profile.ramadan}
              aria-label="Ramadan fasting mode"
              onChange={(e) => patch({ ramadan: e.target.checked })} />
          </label>

          <p className="mt-4 text-sm font-bold">Food allergies</p>
          <p className="mt-0.5 text-sm text-[var(--dim)]">
            Meals, recipes and cheat options containing these stay hidden.
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button aria-pressed={profile.allergies.length === 0}
              onClick={() => patch({ allergies: [], allergiesSet: true })}
              className={`rounded-full border px-3 py-1.5 text-sm font-bold ${
                profile.allergies.length === 0
                  ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                  : "border-[var(--border)]"}`}>
              ✓ No allergies
            </button>
            {ALLERGENS.map((a) => {
              const on = profile.allergies.includes(a.key);
              return (
                <button key={a.key} aria-pressed={on} aria-label={`Allergy: ${a.label}`}
                  onClick={() => patch({
                    allergies: on
                      ? profile.allergies.filter((x) => x !== a.key)
                      : [...profile.allergies, a.key],
                    allergiesSet: true,
                  })}
                  className={`rounded-full border px-3 py-1.5 text-sm font-bold ${
                    on ? "border-[var(--chili)] bg-[var(--chili)] text-white" : "border-[var(--border)]"}`}>
                  {on ? "🚫 " : ""}{a.label}
                </button>
              );
            })}
          </div>

          <button onClick={onEditPlan}
            className="done-btn mt-5 w-full rounded-full py-3 font-extrabold">
            <span className="relative z-[2]">Edit full plan (goal, split, country…)</span>
          </button>
        </section>

        <section className={cardCls} aria-label="Face training">
          <div className="flex items-center gap-3">
            <img src={faceImg} alt="" className="h-16 w-16 shrink-0 rounded-2xl object-cover object-[84%_16%]" />
            <div className="min-w-0 flex-1">
              <h2 className="font-extrabold">😊 Face training & photos</h2>
              <p className="text-sm text-[var(--dim)]">
                5-minute daily face routine and before / after face pictures
                ({facePhotoCount} saved) so you can see the difference over time.
              </p>
            </div>
          </div>
          <button onClick={onOpenFace}
            className="mt-3 w-full rounded-full border border-[var(--accent)] py-2.5 font-extrabold text-[var(--accent)]">
            Open Face tab
          </button>
        </section>

        <section className="geo overflow-hidden rounded-3xl p-5" aria-label="About ApexFit">
          <p className="text-3xl font-black tracking-tight">
            Apex<span className="text-[#d9b84a]">Fit</span>
          </p>
          <p className="mt-1 text-sm text-[#e8e2c8]">
            Train hard. Eat halal. Rest on Day 7. Gym, home bodyweight and Balance Mode,
            food from your country, spicy recipes, Ramadan mode — and the app sets every
            kg and every rep for you.
          </p>
          <p className="mt-3 text-xs text-[#c9c2a4]">
            General fitness guidance, not medical advice. Your profile, logs and face
            photos stay saved in ApexFit on this device account.
          </p>
        </section>
      </div>
    </main>
  );
}

function SetupForm({ initial, saving, error, onCancel, onSave }: {
  initial: Profile | null; saving: boolean; error: string | null;
  onCancel: (() => void) | null; onSave: (p: Profile) => void;
}) {
  const [name, setName] = useState(initial?.name ?? "");
  const [sex, setSex] = useState<Profile["sex"]>(initial?.sex ?? "male");
  const [age, setAge] = useState(initial ? String(initial.age) : "");
  const [weight, setWeight] = useState(initial ? String(initial.weightKg) : "");
  const [height, setHeight] = useState(initial ? String(initial.heightCm) : "");
  const [goal, setGoal] = useState<Profile["goal"]>(initial?.goal ?? "muscle");
  const [level, setLevel] = useState<Profile["level"]>(initial?.level ?? "intermediate");
  const [mode, setMode] = useState<Profile["mode"]>(initial?.mode ?? "gym");
  const [days, setDays] = useState(initial?.daysPerWeek ?? 6);
  const [split, setSplit] = useState<Profile["split"]>(initial?.split ?? "ppl");
  const [country, setCountry] = useState(initial?.country ?? "Pakistan");
  const [cheatDay, setCheatDay] = useState(initial?.cheatDay ?? 6);
  const [cheatStyle, setCheatStyle] = useState<Profile["cheatStyle"]>(initial?.cheatStyle ?? "meal");
  const [ramadan, setRamadan] = useState(initial?.ramadan ?? false);
  const [minutes, setMinutes] = useState(initial?.minutesPerDay ?? 60);
  const [dietVariety, setDietVariety] = useState<Profile["dietVariety"]>(initial?.dietVariety ?? "varied");
  const [allergies, setAllergies] = useState<Allergen[]>(initial?.allergies ?? []);
  const [weighIn, setWeighIn] = useState<7 | 14>(initial?.weighInEveryDays ?? 7);
  const [formError, setFormError] = useState<string | null>(null);

  const submit = () => {
    const a = parseInt(age), w = parseFloat(weight), h = parseFloat(height);
    if (!(a >= 12 && a <= 90)) { setFormError("Enter your age (12–90)."); return; }
    if (!(w >= 30 && w <= 300)) { setFormError("Enter your weight in kg (30–300)."); return; }
    if (!(h >= 120 && h <= 230)) { setFormError("Enter your height in cm (120–230)."); return; }
    setFormError(null);
    onSave({
      name: name.trim(), sex, age: a, weightKg: w, heightCm: h, goal, level, mode,
      daysPerWeek: days, split, country, cheatDay, cheatStyle,
      cheatFood: initial?.cheatFood ?? "", ramadan, minutesPerDay: minutes,
      dietVariety, allergies, allergiesSet: true,
      favoriteRecipes: initial?.favoriteRecipes ?? [],
      theme: initial?.theme ?? storedTheme(),
      weighInEveryDays: weighIn,
    });
  };

  return (
    <main className="mx-auto max-w-2xl px-4 pb-16 pt-6 text-[var(--text)]">
      <section className="geo relative overflow-hidden rounded-3xl p-5">
        <img src={heroImg} alt="Athlete training with dumbbells in a gym"
          className="hero-img absolute inset-0 h-full w-full object-cover opacity-50" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0b2e24] via-[#0b2e24]/55 to-transparent" aria-hidden />
        <div className="relative">
          <p className="text-xs font-black uppercase tracking-[0.35em] text-[#d9b84a]">
            ApexFit
          </p>
          <h1 className="mt-1 text-3xl font-black leading-tight">
            {initial ? "Your ApexFit plan" : "Train hard. Eat halal. Rest on Day 7."}
          </h1>
          <p className="mt-2 text-sm text-[#e8e2c8]">
            Gym, pure bodyweight home, or Balance Mode — with real progressive overload,
            food from your country, spicy recipes, Ramadan mode, and a proper cheat day.
            <strong> You never choose the kg or the reps: the app sets both for you.</strong>
          </p>
        </div>
      </section>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <label className={labelCls} htmlFor="f-name">Your name (optional)</label>
          <input id="f-name" className={inputCls} value={name} {...FIELDS.saveProfile.profile.name}
            onChange={(e) => setName(e.target.value)} placeholder="e.g. Ahmed" />
        </div>
        <div>
          <label className={labelCls} htmlFor="f-sex">Sex (for calorie maths)</label>
          <select id="f-sex" className={inputCls} value={sex}
            onChange={(e) => setSex(e.target.value as Profile["sex"])}>
            <option value="male">Male</option>
            <option value="female">Female</option>
          </select>
        </div>
        <div>
          <label className={labelCls} htmlFor="f-age">Age</label>
          <input id="f-age" type="number" inputMode="numeric" className={inputCls} value={age} {...FIELDS.saveProfile.profile.age}
            onChange={(e) => setAge(e.target.value)} placeholder="25" />
        </div>
        <div>
          <label className={labelCls} htmlFor="f-weight">Weight (kg)</label>
          <input id="f-weight" type="number" inputMode="decimal" className={inputCls}
            value={weight} {...FIELDS.saveProfile.profile.weightKg} onChange={(e) => setWeight(e.target.value)} placeholder="75" />
        </div>
        <div>
          <label className={labelCls} htmlFor="f-height">Height (cm)</label>
          <input id="f-height" type="number" inputMode="numeric" className={inputCls} {...FIELDS.saveProfile.profile.heightCm}
            value={height} onChange={(e) => setHeight(e.target.value)} placeholder="175" />
        </div>
        <div>
          <label className={labelCls} htmlFor="f-goal">Goal</label>
          <select id="f-goal" className={inputCls} value={goal}
            onChange={(e) => setGoal(e.target.value as Profile["goal"])}>
            <option value="lose">Lose fat</option>
            <option value="muscle">Build muscle</option>
            <option value="fit">Get fit / maintain</option>
          </select>
        </div>
        <div>
          <label className={labelCls} htmlFor="f-level">Experience level</label>
          <select id="f-level" className={inputCls} value={level}
            onChange={(e) => setLevel(e.target.value as Profile["level"])}>
            <option value="beginner">Beginner (under 1 year)</option>
            <option value="intermediate">Intermediate (1–3 years)</option>
            <option value="advanced">Advanced (3+ years)</option>
          </select>
        </div>
        <div>
          <label className={labelCls} htmlFor="f-country">Food country</label>
          <select id="f-country" className={inputCls} value={country}
            onChange={(e) => setCountry(e.target.value)}>
            {Object.keys(COUNTRIES).map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      </div>

      <fieldset className="mt-5">
        <legend className="font-extrabold">Training mode</legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-3">
          {([
            ["gym", "Gym only", "Barbell, dumbbell, machines"],
            ["home", "Home bodyweight", "Zero equipment, progression ladders"],
            ["balance", "Balance Mode", "Gym heavy days + home volume days"],
          ] as [Profile["mode"], string, string][]).map(([v, label, desc]) => (
            <button key={v} aria-pressed={mode === v} onClick={() => setMode(v)}
              className={`rounded-2xl border p-3 text-left ${
                mode === v ? "border-[var(--accent)] bg-[var(--surface2)] ring-1 ring-[var(--accent)]"
                  : "border-[var(--border)] bg-[var(--surface)]"}`}>
              <span className="block font-extrabold">{label}</span>
              <span className="block text-sm text-[var(--dim)]">{desc}</span>
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="mt-5">
        <legend className="font-extrabold">Your diet — same every day, or change daily?</legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {([
            ["varied", "🔀 Change my diet daily", "A different breakfast, lunch, dinner and snack line-up every day — never boring. The app rotates it for you."],
            ["same", "📌 Same diet every day", "One fixed menu daily. Simple shopping, zero decisions — swap a meal anytime you want."],
          ] as [Profile["dietVariety"], string, string][]).map(([v, label, desc]) => (
            <button key={v} aria-pressed={dietVariety === v} onClick={() => setDietVariety(v)}
              className={`rounded-2xl border p-3 text-left ${
                dietVariety === v ? "border-[var(--accent)] bg-[var(--surface2)] ring-1 ring-[var(--accent)]"
                  : "border-[var(--border)] bg-[var(--surface)]"}`}>
              <span className="block font-extrabold">{label}</span>
              <span className="block text-sm text-[var(--dim)]">{desc}</span>
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="mt-5">
        <legend className="font-extrabold">Any food allergies?</legend>
        <p className="mt-1 text-sm text-[var(--dim)]">
          Tap everything you must avoid. Meals, recipes and cheat options containing
          them will be hidden from your plan. Still always check ingredients before eating.
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          <button aria-pressed={allergies.length === 0} onClick={() => setAllergies([])}
            className={`rounded-full border px-4 py-2 font-bold ${
              allergies.length === 0 ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                : "border-[var(--border)] bg-[var(--surface)]"}`}>
            ✓ No allergies
          </button>
          {ALLERGENS.map((a) => {
            const on = allergies.includes(a.key);
            return (
              <button key={a.key} aria-pressed={on}
                aria-label={`Allergy: ${a.label}`}
                onClick={() => setAllergies(on ? allergies.filter((x) => x !== a.key) : [...allergies, a.key])}
                className={`rounded-full border px-4 py-2 font-bold ${
                  on ? "border-[var(--chili)] bg-[var(--chili)] text-white"
                    : "border-[var(--border)] bg-[var(--surface)]"}`}>
                {on ? "🚫 " : ""}{a.label}
              </button>
            );
          })}
        </div>
        {allergies.length > 0 && (
          <p className="pop mt-2 rounded-xl bg-[var(--surface2)] p-3 text-sm" role="status">
            Got it — your plan will avoid: <strong>{allergies.map(allergenLabel).join(", ")}</strong>.
          </p>
        )}
      </fieldset>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <label className={labelCls} htmlFor="f-days">Training days per week</label>
          <select id="f-days" className={inputCls} value={days}
            onChange={(e) => setDays(parseInt(e.target.value))}>
            {[2, 3, 4, 5, 6].map((d) => (
              <option key={d} value={d}>{d} days{d === 6 ? " (serious mode)" : ""}</option>
            ))}
          </select>
        </div>
        {mode === "gym" && (
          <div>
            <label className={labelCls} htmlFor="f-split">Gym split</label>
            <select id="f-split" className={inputCls} value={split}
              onChange={(e) => setSplit(e.target.value as Profile["split"])}>
              {Object.entries(SPLITS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
            </select>
          </div>
        )}
        <div>
          <label className={labelCls} htmlFor="f-minutes">Minutes per workout</label>
          <select id="f-minutes" className={inputCls} value={minutes}
            onChange={(e) => setMinutes(parseInt(e.target.value))}>
            {[20, 30, 45, 60, 75, 90].map((m) => <option key={m} value={m}>{m} minutes</option>)}
          </select>
        </div>
        <div>
          <label className={labelCls} htmlFor="f-cheatday">Day 7 — rest + cheat day</label>
          <select id="f-cheatday" className={inputCls} value={cheatDay}
            onChange={(e) => setCheatDay(parseInt(e.target.value))}>
            {DAY_FULL.map((d, i) => <option key={d} value={i}>{d}</option>)}
          </select>
        </div>
        <div>
          <label className={labelCls} htmlFor="f-cheatstyle">Cheat style</label>
          <select id="f-cheatstyle" className={inputCls} value={cheatStyle}
            onChange={(e) => setCheatStyle(e.target.value as Profile["cheatStyle"])}>
            <option value="meal">One cheat meal</option>
            <option value="day">Full cheat day</option>
            <option value="flexible">Flexible (weddings, dawats)</option>
          </select>
        </div>
        <div>
          <label className={labelCls} htmlFor="f-weighin">⚖ Weigh-in reminder</label>
          <select id="f-weighin" className={inputCls} value={weighIn}
            onChange={(e) => setWeighIn(parseInt(e.target.value) === 14 ? 14 : 7)}>
            <option value={7}>Every week</option>
            <option value={14}>Every 2 weeks</option>
          </select>
        </div>
        <label className="flex items-center gap-2 self-end pb-2 font-semibold">
          <input type="checkbox" className="h-5 w-5" checked={ramadan}
            onChange={(e) => setRamadan(e.target.checked)} />
          Ramadan / fasting mode
        </label>
      </div>

      {(formError || error) && (
        <p className="mt-4 rounded-xl bg-[var(--surface2)] p-3 text-sm font-semibold" role="alert">
          {formError ?? error}
        </p>
      )}
      <div className="mt-6 flex gap-3">
        <button onClick={submit} disabled={saving}
          className="flex-1 rounded-full bg-[var(--accent)] py-3 font-extrabold text-white disabled:opacity-50">
          {saving ? "Building your plan…" : initial ? "Save plan" : "Build my plan"}
        </button>
        {onCancel && (
          <button onClick={onCancel}
            className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-5 py-3 font-bold">
            Cancel
          </button>
        )}
      </div>
      <p className="mt-4 text-xs text-[var(--dim)]">
        This is general fitness guidance, not medical advice. Train around prayer times as your
        schedule allows, and see a doctor before starting if you have injuries or health conditions.
        This version runs as a web app inside Muse — there is no APK file yet; ask Muse about
        wrapping it for Android when you're ready to publish.
      </p>
    </main>
  );
}
