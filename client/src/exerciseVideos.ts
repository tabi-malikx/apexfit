// Real filmed form clips for every exercise (53 gym/home + 6 face),
// trimmed to a short looping rep segment and owned as local bytes under
// assets/clips/. Sources: YMove free exercise videos (royalty-free),
// Mixkit, Coverr, MIT OpenCourseWare (CC BY-NC-SA), Wikimedia Commons
// (CC), S-TIER and StepInside exercise demos. Full source URLs are in
// DATA-PLAN.md. Where the exact exercise
// had no free filmed clip, `note` says what the clip shows instead.

import v0 from "./assets/clips/barbell-bench-press.mp4";
import v1 from "./assets/clips/incline-dumbbell-press.mp4";
import v2 from "./assets/clips/seated-shoulder-press.mp4";
import v3 from "./assets/clips/cable-lateral-raise.mp4";
import v4 from "./assets/clips/rope-triceps-pushdown.mp4";
import v5 from "./assets/clips/deadlift.mp4";
import v6 from "./assets/clips/lat-pulldown.mp4";
import v7 from "./assets/clips/barbell-row.mp4";
import v8 from "./assets/clips/face-pull.mp4";
import v9 from "./assets/clips/barbell-curl.mp4";
import v10 from "./assets/clips/barbell-squat.mp4";
import v11 from "./assets/clips/romanian-deadlift.mp4";
import v12 from "./assets/clips/leg-press.mp4";
import v13 from "./assets/clips/walking-lunge.mp4";
import v14 from "./assets/clips/standing-calf-raise.mp4";
import v15 from "./assets/clips/overhead-press.mp4";
import v16 from "./assets/clips/incline-barbell-press.mp4";
import v17 from "./assets/clips/machine-chest-fly.mp4";
import v18 from "./assets/clips/dumbbell-lateral-raise.mp4";
import v19 from "./assets/clips/overhead-cable-extension.mp4";
import v20 from "./assets/clips/pull-up-assisted-pull-up.mp4";
import v21 from "./assets/clips/chest-supported-row.mp4";
import v22 from "./assets/clips/straight-arm-pulldown.mp4";
import v23 from "./assets/clips/rear-delt-fly.mp4";
import v24 from "./assets/clips/incline-dumbbell-curl.mp4";
import v25 from "./assets/clips/hip-thrust.mp4";
import v26 from "./assets/clips/hack-squat-front-squat.mp4";
import v27 from "./assets/clips/lying-leg-curl.mp4";
import v28 from "./assets/clips/leg-extension.mp4";
import v29 from "./assets/clips/seated-calf-raise.mp4";
import v30 from "./assets/clips/cable-fly.mp4";
import v31 from "./assets/clips/hammer-curl.mp4";
import v32 from "./assets/clips/plank.mp4";
import v33 from "./assets/clips/push-up-progression.mp4";
import v34 from "./assets/clips/pike-push-up-progression.mp4";
import v35 from "./assets/clips/chair-dip-progression.mp4";
import v36 from "./assets/clips/plank-progression.mp4";
import v37 from "./assets/clips/squat-progression.mp4";
import v38 from "./assets/clips/glute-bridge-progression.mp4";
import v39 from "./assets/clips/reverse-lunge.mp4";
import v40 from "./assets/clips/calf-raise-progression.mp4";
import v41 from "./assets/clips/dead-bug.mp4";
import v42 from "./assets/clips/table-row-progression.mp4";
import v43 from "./assets/clips/towel-row-isometric-pull.mp4";
import v44 from "./assets/clips/superman-pull.mp4";
import v45 from "./assets/clips/hollow-hold-progression.mp4";
import v46 from "./assets/clips/side-plank.mp4";
import v47 from "./assets/clips/mountain-climber.mp4";
import v48 from "./assets/clips/burpee-progression.mp4";
import v49 from "./assets/clips/high-knees.mp4";
import v50 from "./assets/clips/bear-crawl.mp4";
import v51 from "./assets/clips/world-s-greatest-stretch.mp4";
import v52 from "./assets/clips/deep-squat-hold.mp4";
import v53 from "./assets/clips/chin-tucks.mp4";
import v54 from "./assets/clips/jaw-release.mp4";
import v55 from "./assets/clips/cheek-lifts.mp4";
import v56 from "./assets/clips/brow-raise-relax.mp4";
import v57 from "./assets/clips/tongue-press.mp4";
import v58 from "./assets/clips/neck-side-stretch.mp4";

export type ExerciseVideo = { src: string; credit: string; note?: string };

export const EXERCISE_VIDEOS: Record<string, ExerciseVideo> = {
  "Barbell bench press": { src: v0, credit: "YMove free exercise videos" },
  "Incline dumbbell press": { src: v1, credit: "Wikimedia Commons" },
  "Seated shoulder press": { src: v2, credit: "Wikimedia Commons" },
  "Cable lateral raise": { src: v3, credit: "YMove free exercise videos" },
  "Rope triceps pushdown": { src: v4, credit: "YMove free exercise videos" },
  "Deadlift": { src: v5, credit: "YMove free exercise videos" },
  "Lat pulldown": { src: v6, credit: "YMove free exercise videos" },
  "Barbell row": { src: v7, credit: "Wikimedia Commons" },
  "Face pull": { src: v8, credit: "YMove free exercise videos" },
  "Barbell curl": { src: v9, credit: "Wikimedia Commons" },
  "Barbell squat": { src: v10, credit: "YMove free exercise videos" },
  "Romanian deadlift": { src: v11, credit: "MIT OpenCourseWare" },
  "Leg press": { src: v12, credit: "YMove free exercise videos" },
  "Walking lunge": { src: v13, credit: "MIT OpenCourseWare" },
  "Standing calf raise": { src: v14, credit: "MIT OpenCourseWare" },
  "Overhead press": { src: v15, credit: "Wikimedia Commons (CDC)", note: "Clip shows the machine version \u2014 same overhead pressing movement." },
  "Incline barbell press": { src: v16, credit: "MIT OpenCourseWare" },
  "Machine chest fly": { src: v17, credit: "MIT OpenCourseWare" },
  "Dumbbell lateral raise": { src: v18, credit: "YMove free exercise videos" },
  "Overhead cable extension": { src: v19, credit: "YMove free exercise videos" },
  "Pull-up / assisted pull-up": { src: v20, credit: "Mixkit" },
  "Chest-supported row": { src: v21, credit: "YMove free exercise videos", note: "Clip shows a one-arm dumbbell row \u2014 same rowing movement, chest on the pad for yours." },
  "Straight-arm pulldown": { src: v22, credit: "Mixkit", note: "Clip shows the cable arm arc \u2014 keep your arms straight and push the bar to your thighs." },
  "Rear delt fly": { src: v23, credit: "S-TIER exercise database" },
  "Incline dumbbell curl": { src: v24, credit: "MIT OpenCourseWare", note: "Clip shows a seated dumbbell curl \u2014 yours is on an incline bench, arms hanging behind you." },
  "Hip thrust": { src: v25, credit: "S-TIER exercise database" },
  "Hack squat / front squat": { src: v26, credit: "MIT OpenCourseWare" },
  "Lying leg curl": { src: v27, credit: "YMove free exercise videos" },
  "Leg extension": { src: v28, credit: "YMove free exercise videos" },
  "Seated calf raise": { src: v29, credit: "MIT OpenCourseWare" },
  "Cable fly": { src: v30, credit: "YMove free exercise videos" },
  "Hammer curl": { src: v31, credit: "YMove free exercise videos" },
  "Plank": { src: v32, credit: "Mixkit" },
  "Push-up progression": { src: v33, credit: "Mixkit" },
  "Pike push-up progression": { src: v34, credit: "Mixkit", note: "Clip shows the hips-high pike position \u2014 lower your head between your hands from there." },
  "Chair dip progression": { src: v35, credit: "Mixkit", note: "Clip shows the pressing movement \u2014 yours is hands on a chair edge behind you." },
  "Plank progression": { src: v36, credit: "Mixkit" },
  "Squat progression": { src: v37, credit: "Mixkit" },
  "Glute bridge progression": { src: v38, credit: "Mixkit" },
  "Reverse lunge": { src: v39, credit: "Mixkit" },
  "Calf raise progression": { src: v40, credit: "MIT OpenCourseWare" },
  "Dead bug": { src: v41, credit: "Mixkit", note: "Clip shows floor core work \u2014 yours is opposite arm and leg extending slowly." },
  "Table row progression": { src: v42, credit: "StepInside" },
  "Towel row / isometric pull": { src: v43, credit: "YMove free exercise videos", note: "Clip shows a seated cable row \u2014 same pulling movement with your towel." },
  "Superman pull": { src: v44, credit: "Wikimedia Commons (CDC)" },
  "Hollow hold progression": { src: v45, credit: "StepInside" },
  "Side plank": { src: v46, credit: "Mixkit" },
  "Mountain climber": { src: v47, credit: "Mixkit" },
  "Burpee progression": { src: v48, credit: "Wikimedia Commons" },
  "High knees": { src: v49, credit: "Mixkit" },
  "Bear crawl": { src: v50, credit: "Coverr", note: "Clip shows the hands-and-feet crawl position \u2014 step opposite hand and foot, knees hovering." },
  "World's greatest stretch": { src: v51, credit: "Mixkit", note: "Clip shows a lunge stretch flow \u2014 add the overhead reach and rotation from the steps." },
  "Deep squat hold": { src: v52, credit: "YMove free exercise videos", note: "Clip shows a goblet squat \u2014 sink to the bottom and hold there." },
  "Chin tucks": { src: v53, credit: "Mixkit", note: "Clip shows gentle neck movement \u2014 glide your chin straight back as in the steps." },
  "Jaw release": { src: v54, credit: "Mixkit" },
  "Cheek lifts": { src: v55, credit: "Mixkit" },
  "Brow raise & relax": { src: v56, credit: "Mixkit" },
  "Tongue press": { src: v57, credit: "Mixkit", note: "Lips closed, breathing through your nose \u2014 the tongue press happens inside your mouth." },
  "Neck side stretch": { src: v58, credit: "Mixkit" },
};
