// Real filmed form clips for every exercise in ApexFit.
//
// History: animated stick-figure clips shipped 2026-12-07 (user: looked
// weird, wanted real faces), then real still photos (user: "Photos don't
// help it should be a clip doing it"). Every exercise (53 gym/home + 6 face)
// now has a short looping filmed clip of a real person doing the movement,
// owned bytes in client/src/assets/clips/ (see exerciseVideos.ts and
// DATA-PLAN.md for sources; the still photo is the poster frame). Clips play
// muted on loop only while on screen and respect prefers-reduced-motion.

import { useEffect, useRef, useState } from "react";
import { EXERCISE_IMAGES } from "./exerciseImages";
import { EXERCISE_VIDEOS } from "./exerciseVideos";

// Guide content: "step 1|step 2|step 3", "watch out", optional tempo.
type GuideTuple = [string, string, string?];
const GUIDES: Record<string, GuideTuple> = {
  "Barbell bench press": ["Lie on the bench, feet flat, grip just wider than shoulders|Lower the bar to mid-chest, elbows about 45\u00b0 from your body|Press up and slightly back until arms are straight", "Bouncing the bar off your chest or flaring elbows straight out."],
  "Incline dumbbell press": ["Set the bench to 30\u201345\u00b0, dumbbells at upper-chest height|Lower until you feel a stretch across your upper chest|Press up and together without clanking the dumbbells", "Setting the bench too steep turns it into a shoulder press."],
  "Seated shoulder press": ["Sit tall, dumbbells at ear height, palms forward|Press straight up until arms are nearly straight|Lower slowly back to ear height", "Arching your lower back to push the weight up."],
  "Cable lateral raise": ["Stand side-on to the cable, handle in the far hand|Raise your arm out to the side to shoulder height, slight elbow bend|Lower slowly \u2014 don't let the stack slam", "Shrugging or swinging your whole body to lift it."],
  "Rope triceps pushdown": ["Elbows pinned to your ribs, rope at chest height|Push down until arms are straight, split the rope at the bottom|Let it rise slowly to chest height", "Letting elbows drift forward turns it into a chest exercise."],
  "Deadlift": ["Bar over mid-foot, grip outside your knees, flat back|Push the floor away, bar slides up your legs|Stand tall, squeeze glutes \u2014 then hinge back down", "Rounding your back or jerking the bar off the floor."],
  "Lat pulldown": ["Grip wide, sit tall, chest up|Pull the bar to your upper chest, elbows down and back|Let it rise until arms are straight and lats stretch", "Leaning far back and using momentum."],
  "Barbell row": ["Hinge to about 45\u00b0, flat back, bar hanging below chest|Pull the bar to your lower ribs, squeeze shoulder blades|Lower under control to straight arms", "Standing up straighter every rep to cheat the weight."],
  "Face pull": ["Rope at face height, step back, arms straight|Pull the rope to your forehead, elbows high and wide|Return slowly to straight arms", "Using heavy weight and leaning back \u2014 keep it light and strict."],
  "Barbell curl": ["Stand tall, elbows at your sides, underhand grip|Curl the bar to shoulder height without swinging|Lower slowly to straight arms", "Swinging your hips or letting elbows travel forward."],
  "Barbell squat": ["Bar on upper back, feet shoulder-width, brace your core|Sit down between your heels, knees tracking over toes|Drive up through your whole foot to standing", "Knees caving in or heels lifting off the floor."],
  "Romanian deadlift": ["Soft knees, bar against your thighs|Push hips back, bar slides down to just below knees|Snap hips forward to stand, squeeze glutes", "Bending the knees a lot \u2014 this is a hip hinge, not a squat."],
  "Leg press": ["Feet shoulder-width on the platform, back flat on the pad|Lower until knees reach about 90\u00b0|Press through your whole foot \u2014 don't lock knees hard", "Letting your lower back round off the pad at the bottom."],
  "Walking lunge": ["Dumbbells by your sides, step forward long|Drop straight down until both knees are near 90\u00b0|Drive through the front foot into the next step", "Front knee caving in or taking tiny steps."],
  "Standing calf raise": ["Balls of your feet on the edge, heels dropped low|Rise as high as possible onto your toes, pause 1 second|Lower slowly into a full stretch", "Bouncing quickly with a tiny range of motion."],
  "Overhead press": ["Bar at collarbone, grip just outside shoulders, glutes tight|Press up, moving your head slightly back then through|Finish with bar over mid-foot, arms straight", "Leaning back like a standing bench press."],
  "Incline barbell press": ["Bench at 30\u201345\u00b0, grip just wider than shoulders|Lower the bar to your upper chest|Press up until arms are straight", "Touching the bar too low, near your stomach."],
  "Machine chest fly": ["Seat set so handles are at chest height, slight elbow bend|Bring handles together in front of your chest, squeeze|Open slowly until you feel a chest stretch", "Straightening the arms fully \u2014 keep the soft bend."],
  "Dumbbell lateral raise": ["Dumbbells by your sides, slight elbow bend, lean forward a touch|Raise out to shoulder height, pinkies slightly up|Lower slowly \u2014 2 seconds down", "Going too heavy and shrugging it up with your traps."],
  "Overhead cable extension": ["Face away from the cable, rope behind your head, elbows by ears|Extend arms overhead until straight|Lower slowly behind your head for a deep stretch", "Elbows flaring wide instead of pointing forward."],
  "Pull-up / assisted pull-up": ["Hang with straight arms, grip just wider than shoulders|Pull your chest to the bar, elbows down|Lower slowly to a full hang", "Half reps \u2014 start from straight arms every time."],
  "Chest-supported row": ["Chest on the incline pad, dumbbells hanging straight down|Row to your ribs, squeeze shoulder blades together|Lower slowly to straight arms", "Lifting your chest off the pad to heave the weight."],
  "Straight-arm pulldown": ["Step back, slight hinge, arms straight at shoulder height|Push the bar down to your thighs in an arc|Let it rise slowly until lats stretch", "Bending the elbows turns it into a pushdown."],
  "Rear delt fly": ["Chest on an incline bench (or hinge forward), dumbbells under your chest|Raise arms out to the sides, thumbs slightly down|Lower slowly without swinging", "Using your back and momentum instead of rear delts."],
  "Incline dumbbell curl": ["Sit on an incline bench, arms hanging behind your body|Curl up without letting elbows drift forward|Lower slowly into the full stretch", "Elbows swinging forward at the top."],
  "Hip thrust": ["Upper back on a bench, bar over your hips, feet flat|Drive hips up until thighs are parallel, chin tucked|Lower slowly, keep tension on glutes", "Over-arching your lower back at the top."],
  "Hack squat / front squat": ["Torso upright, feet shoulder-width|Sit down deep, knees tracking over toes|Drive up through your whole foot", "Letting your chest collapse forward."],
  "Lying leg curl": ["Lie face down, pad just above your heels, hips pressed into the bench|Curl heels toward your glutes|Lower slowly to straight legs", "Hips lifting off the bench to cheat."],
  "Leg extension": ["Pad on your lower shins, back flat against the seat|Extend until legs are straight, squeeze quads 1 second|Lower slowly without dropping the stack", "Kicking with momentum instead of controlled reps."],
  "Seated calf raise": ["Pad on your knees, balls of feet on the edge, heels low|Rise as high as possible, pause at the top|Lower slowly into a deep stretch", "Short, bouncy reps \u2014 full range is everything here."],
  "Cable fly": ["Handles at shoulder height, step forward into a split stance|Bring hands together in front of your chest in a wide arc|Squeeze 1 second, open slowly to a stretch", "Bending and straightening elbows like a press."],
  "Hammer curl": ["Dumbbells by your sides, palms facing each other|Curl up keeping palms facing in the whole way|Lower slowly to straight arms", "Swinging the dumbbells up with your shoulders."],
  "Plank": ["Forearms down, elbows under shoulders, body in one straight line|Squeeze glutes and brace your abs like you're about to be poked|Breathe steadily \u2014 hips neither sagging nor piked up", "Holding your breath or letting hips sag.", "Hold steady"],
  "Push-up progression": ["Hands under shoulders, body in one straight line|Lower until chest is just above the floor, elbows ~45\u00b0|Push the floor away to straight arms", "Hips sagging or only doing half reps."],
  "Pike push-up progression": ["Hips high in an upside-down V, hands shoulder-width|Lower the top of your head toward the floor between your hands|Press back up to straight arms", "Turning it into a normal push-up \u2014 hips stay high."],
  "Chair dip progression": ["Hands on a sturdy chair edge behind you, fingers forward|Lower until upper arms are about parallel to the floor|Press up through your palms to straight arms", "Shrugging shoulders up to your ears."],
  "Plank progression": ["Forearms down, elbows under shoulders, body in one straight line|Squeeze glutes and brace your abs hard|Breathe steadily for the whole hold", "Hips sagging or butt sticking up.", "Hold steady"],
  "Squat progression": ["Feet shoulder-width, arms reaching forward for balance|Sit down between your heels as deep as you comfortably can|Stand tall, squeezing glutes at the top", "Heels lifting or knees collapsing inward."],
  "Glute bridge progression": ["Lie on your back, feet flat close to your glutes|Drive hips up until knees, hips and shoulders form a line|Squeeze glutes 1 second, lower slowly", "Pushing through your toes instead of your heels."],
  "Reverse lunge": ["Stand tall, step one leg straight back|Drop down until both knees are near 90\u00b0, torso upright|Push through the front foot to stand", "Front knee caving in or leaning far forward."],
  "Calf raise progression": ["Hold a wall for balance, heels dropped low off a step if you have one|Rise as high as possible onto your toes, pause|Lower slowly into a full stretch", "Bouncing \u2014 slow and full range beats fast."],
  "Dead bug": ["Lie on your back, arms up, knees bent 90\u00b0 over hips|Slowly extend opposite arm and leg, lower back pressed to floor|Return and switch sides", "Lower back arching off the floor.", "Slow and controlled"],
  "Table row progression": ["Lie under a sturdy table, grip the edge, body straight|Pull your chest up to the table edge|Lower slowly to straight arms", "Hips sagging \u2014 keep one straight line head to heels."],
  "Towel row / isometric pull": ["Loop a towel around a door handle or post, lean back with straight arms|Pull your chest toward your hands, squeezing shoulder blades|Hold the squeeze, then lean back slowly", "Shrugging instead of pulling with your back.", "Hold the squeeze"],
  "Superman pull": ["Lie face down, arms reaching forward|Lifts chest and thighs slightly, pull elbows back to your ribs|Squeeze your back, then reach forward and lower", "Cranking your neck up \u2014 look at the floor."],
  "Hollow hold progression": ["Lie on your back, press lower back into the floor|Lift shoulders and legs, arms by your ears, body like a banana|Hold and breathe without your back arching", "Lower back lifting off the floor \u2014 bend knees to make it easier.", "Hold steady"],
  "Side plank": ["On one forearm, elbow under shoulder, feet stacked|Lift hips until your body is one straight diagonal line|Hold, breathing steadily, then switch sides", "Hips rolling forward or dropping.", "Hold steady"],
  "Mountain climber": ["Push-up position, hands under shoulders, body straight|Drive knees to your chest one at a time, fast|Keep hips low and level the whole set", "Hips bouncing up into a pike.", "Fast but controlled"],
  "Burpee progression": ["Drop into a squat, hands on the floor|Jump or step feet back to a plank, then back in|Explode up into a jump, arms overhead", "Landing stiff-legged \u2014 land soft, straight into the next rep.", "Full-body pace"],
  "High knees": ["Run on the spot, driving knees up to hip height|Pump your arms like sprinting|Stay light on the balls of your feet", "Leaning back \u2014 stay tall.", "Fast feet"],
  "Bear crawl": ["Hands and feet down, knees hovering just off the floor, flat back|Step opposite hand and foot forward together|Keep hips low and level, small steps", "Hips swaying side to side."],
  "World's greatest stretch": ["Deep lunge, front foot flat, both hands inside the front foot|Rotate and reach one arm to the ceiling, eyes follow the hand|Return, switch sides after your reps", "Rushing \u2014 breathe into each position.", "Slow stretch"],
  "Deep squat hold": ["Feet shoulder-width, sink into your deepest comfortable squat|Heels down if you can, chest tall, elbows push knees out|Hold and breathe, relaxing deeper each breath", "Forcing depth with pain \u2014 ease into it.", "Hold and breathe"],
  "Chin tucks": ["Sit tall, eyes straight ahead|Glide your chin straight back like making a double chin|Hold 3 seconds, release slowly", "Tilting your head down instead of gliding back."],
  "Jaw release": ["Relax your face and shoulders|Open your mouth slowly as wide as is comfortable|Close slowly with control", "Forcing it or pushing through clicking or pain."],
  "Cheek lifts": ["Smile wide|Lift your cheeks up toward your eyes like a happy squint|Hold 5 seconds, relax fully between reps", "Scrunching your whole face instead of lifting cheeks."],
  "Brow raise & relax": ["Keep your head still, face relaxed|Raise eyebrows as high as you can, hold 5 seconds|Let everything drop and fully relax", "Moving your head instead of just the brows."],
  "Tongue press": ["Close your lips, breathe through your nose|Press your whole tongue flat against the roof of your mouth|Hold 5 seconds, then relax", "Clenching your jaw while pressing."],
  "Neck side stretch": ["Sit tall, shoulders down|Tilt one ear toward the same shoulder until a gentle stretch|Hold and breathe, then switch sides", "Lifting the shoulder up to meet the ear.", "Gentle hold"],
};

export type ExerciseGuide = { steps: string[]; tip: string; tempo: string };

export function exerciseGuide(name: string): ExerciseGuide | null {
  const g = GUIDES[name];
  if (!g) return null;
  const [steps, tip, tempo] = g;
  return {
    steps: steps.split("|"), tip,
    tempo: tempo ?? "2 sec down · 1 sec squeeze · controlled up",
  };
}

function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() =>
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, []);
  return reduced;
}

/** Short looping filmed clip of a real person doing the exercise. Plays
 *  muted only while on screen; the real form photo is the poster frame. */
export function ExerciseClip({ name, variant, large = false }: {
  name: string; variant?: string; large?: boolean;
}) {
  const guide = exerciseGuide(name);
  const video = EXERCISE_VIDEOS[name];
  const poster = EXERCISE_IMAGES[name];
  const reduced = useReducedMotion();
  const ref = useRef<HTMLVideoElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [userPaused, setUserPaused] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || reduced || userPaused) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            void el.play().catch(() => { /* poster stays */ });
          } else {
            el.pause();
          }
        }
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reduced, userPaused]);

  if (!guide || !video) return null;
  const label = variant && variant !== name ? variant : name;
  return (
    <div className={`relative overflow-hidden rounded-xl bg-black ${large ? "h-full w-full" : "h-full w-full"}`}>
      <video ref={ref} src={video.src} poster={poster}
        muted loop playsInline preload="metadata"
        aria-label={`Video clip of a real person doing ${label}`}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        className={`block h-full w-full ${large ? "object-contain" : "object-cover"}`} />
      <span className={`absolute left-1.5 top-1.5 rounded-full bg-black/55 font-black uppercase tracking-wide text-white ${large ? "px-2.5 py-1 text-[11px]" : "px-1.5 py-0.5 text-[9px]"}`}>
        {video.note ? "▶ similar movement" : "▶ form clip"}
      </span>
      {large && (
        <button type="button"
          onClick={() => {
            const el = ref.current;
            if (!el) return;
            if (el.paused) { setUserPaused(false); void el.play().catch(() => {}); }
            else { setUserPaused(true); el.pause(); }
          }}
          aria-label={`${playing ? "Pause" : "Play"} form clip for ${name}`}
          aria-pressed={playing}
          className="absolute bottom-2 right-2 flex h-10 w-10 items-center justify-center rounded-full bg-black/60 text-base text-white">
          {playing ? "❚❚" : "▶"}
        </button>
      )}
    </div>
  );
}

/** Expanded "how to do it" panel: big form clip + steps + tip + tempo. */
export function FormClipPanel({ name, variant }: { name: string; variant?: string }) {
  const guide = exerciseGuide(name);
  const video = EXERCISE_VIDEOS[name];
  if (!guide) return null;
  return (
    <div className="pop mt-3 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
      <div className="aspect-[4/3] w-full">
        <ExerciseClip name={name} variant={variant} large />
      </div>
      <div className="p-3">
        <p className="font-extrabold">
          How to do {variant && variant !== name ? variant : name}
          <span className="ml-2 rounded-full bg-[var(--surface2)] px-2 py-0.5 text-xs font-bold text-[var(--accent)]">
            ⏱ {guide.tempo}
          </span>
        </p>
        {video?.note && (
          <p className="mt-1 text-sm text-[var(--dim)]">{video.note}</p>
        )}
        {variant && variant !== name && (
          <p className="mt-1 text-sm text-[var(--dim)]">
            Your app-picked level is <strong>{variant}</strong> — same movement as the clip,
            with the hand / body position your level name describes.
          </p>
        )}
        <ol className="mt-2 space-y-1.5">
          {guide.steps.map((step, i) => (
            <li key={i} className="flex gap-2 text-sm">
              <span aria-hidden className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-xs font-black text-white">
                {i + 1}
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
        <p className="mt-2 rounded-xl bg-[var(--surface2)] p-2.5 text-sm">
          ⚠️ <strong>Watch out:</strong> {guide.tip}
        </p>
        {video && (
          <p className="mt-2 text-[11px] text-[var(--dim)]">Clip: {video.credit}</p>
        )}
      </div>
    </div>
  );
}
