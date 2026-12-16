// Reference catalogs: workout splits, bodyweight progressions, halal meals by
// country, and spicy recipes. These are options the user picks from — never
// presented as the user's own records. Kcal/protein are typical-portion estimates.

export type Meal = { name: string; kcal: number; protein: number; spice: number; note: string };
export type Slot = "breakfast" | "lunch" | "dinner" | "snack";
export const SLOTS: { key: Slot; label: string }[] = [
  { key: "breakfast", label: "Breakfast" },
  { key: "lunch", label: "Lunch" },
  { key: "dinner", label: "Dinner" },
  { key: "snack", label: "Snacks" },
];

type M = [string, number, number, number, string];
const meals = (rows: M[]): Meal[] =>
  rows.map(([name, kcal, protein, spice, note]) => ({ name, kcal, protein, spice, note }));

export const COUNTRIES: Record<string, Record<Slot, Meal[]>> = {
  Pakistan: {
    breakfast: meals([
      ["Anda paratha + chai", 520, 16, 1, "1 paratha, 2 eggs, doodh patti"],
      ["Oats + boiled eggs + banana", 450, 24, 0, "High-protein start"],
      ["Chana chaat bowl", 420, 18, 3, "Chickpeas, onion, imli, chaat masala"],
    ]),
    lunch: meals([
      ["Daal + 2 roti + salad", 580, 24, 2, "Masoor or moong daal, light oil"],
      ["Chicken karahi + roti", 650, 45, 4, "Desi ghee light, extra green chillies"],
      ["Chicken biryani (1 plate)", 720, 38, 4, "Raita on the side"],
    ]),
    dinner: meals([
      ["Grilled chicken tikka + roti", 560, 48, 3, "Charcoal style, mint chutney"],
      ["Beef keema + matar + roti", 640, 42, 3, "Lean keema, peas"],
      ["Daal + sabzi + 1 roti", 480, 20, 2, "Light night option"],
    ]),
    snack: meals([
      ["Roasted chana (1 cup)", 210, 11, 2, "Pocket-friendly protein"],
      ["Greek yogurt / dahi bowl", 160, 15, 0, "Add fruit or honey"],
      ["Fruit chaat", 180, 3, 2, "Seasonal fruit, chaat masala"],
    ]),
  },
  Indonesia: {
    breakfast: meals([
      ["Bubur ayam", 420, 22, 2, "Chicken rice porridge, sambal"],
      ["Nasi goreng telur", 580, 20, 3, "Egg fried rice, kecap manis light"],
      ["Telur rebus + roti + pisang", 400, 22, 0, "Simple high-protein"],
    ]),
    lunch: meals([
      ["Ayam geprek + nasi", 680, 42, 5, "Smashed chicken, sambal bawang"],
      ["Rendang sapi + nasi", 720, 40, 3, "Slow-cooked beef, sayur"],
      ["Soto ayam + nasi", 540, 34, 2, "Turmeric chicken soup"],
    ]),
    dinner: meals([
      ["Ikan bakar + nasi + sambal", 560, 40, 4, "Grilled fish, lalapan"],
      ["Ayam bakar + nasi merah", 600, 44, 3, "Brown rice swap"],
      ["Tempe orek + nasi + telur", 550, 28, 2, "Budget protein"],
    ]),
    snack: meals([
      ["Pisang goreng (2 pcs)", 240, 3, 0, "Air-fryer version lighter"],
      ["Kacang rebus", 190, 9, 0, "Boiled peanuts"],
      ["Es buah / fruit cup", 150, 2, 0, "Fresh fruit, light syrup"],
    ]),
  },
  Malaysia: {
    breakfast: meals([
      ["Nasi lemak + telur", 600, 18, 3, "Sambal, ikan bilis, kacang"],
      ["Roti canai + dhal", 520, 14, 2, "One roti, extra dhal"],
      ["Mee goreng mamak (small)", 560, 20, 3, "Add extra egg"],
    ]),
    lunch: meals([
      ["Nasi ayam", 640, 42, 2, "Chicken rice, chilli sauce"],
      ["Ayam masak merah + nasi", 680, 40, 4, "Spicy tomato chicken"],
      ["Ikan asam pedas + nasi", 580, 38, 5, "Sour-spicy fish stew"],
    ]),
    dinner: meals([
      ["Satay ayam (8 sticks) + nasi impit", 560, 44, 2, "Peanut sauce light"],
      ["Sup ayam + nasi", 500, 36, 1, "Clear chicken soup"],
      ["Tauhu + sayur goreng + nasi", 520, 24, 2, "Tofu stir-fry"],
    ]),
    snack: meals([
      ["Kuih (2 pcs)", 200, 3, 0, "Pick steamed over fried"],
      ["Jagung rebus", 160, 5, 0, "Boiled corn"],
      ["Buah potong", 120, 2, 0, "Cut fruit pack"],
    ]),
  },
  Bangladesh: {
    breakfast: meals([
      ["Paratha + dim bhaji", 520, 16, 2, "Egg fry, aloo bhaji"],
      ["Khichuri + dim", 560, 20, 2, "Rice-lentil, boiled egg"],
      ["Chola + muri", 380, 14, 3, "Chickpeas with puffed rice"],
    ]),
    lunch: meals([
      ["Bhaat + daal + murgi", 680, 40, 3, "Chicken curry, rice, lentils"],
      ["Ilish / rui mach + bhaat", 620, 38, 2, "Fish curry, shorshe"],
      ["Beef bhuna + bhaat", 720, 42, 4, "Slow beef, green chilli"],
    ]),
    dinner: meals([
      ["Ruti + murgi jhol", 540, 38, 3, "Light chicken curry"],
      ["Daal + shobji + ruti", 460, 19, 2, "Vegetable + lentil"],
      ["Dim curry + bhaat (small)", 560, 24, 3, "Egg curry"],
    ]),
    snack: meals([
      ["Jhal muri", 220, 6, 4, "Spicy puffed rice"],
      ["Singara (2 pcs)", 260, 5, 2, "Baked version lighter"],
      ["Tok doi cup", 140, 9, 0, "Sour yogurt"],
    ]),
  },
  Turkey: {
    breakfast: meals([
      ["Menemen + ekmek", 480, 20, 2, "Eggs, tomato, peppers"],
      ["Kahvaltı plate (light)", 520, 24, 0, "Cheese, olives, egg, cucumber"],
      ["Yulaf + yoğurt + meyve", 420, 18, 0, "Oats, yogurt, fruit"],
    ]),
    lunch: meals([
      ["Tavuk şiş + pilav", 640, 46, 2, "Chicken skewers, bulgur"],
      ["Kuru fasulye + pilav", 620, 24, 1, "Beans and rice"],
      ["Adana kebab + lavaş", 700, 42, 4, "Spicy minced kebab"],
    ]),
    dinner: meals([
      ["Izgara köfte + salata", 560, 40, 2, "Grilled meatballs"],
      ["Mercimek çorbası + ekmek", 420, 18, 1, "Lentil soup"],
      ["Balık ızgara + roka", 520, 42, 1, "Grilled fish, greens"],
    ]),
    snack: meals([
      ["Ayran + simit (half)", 240, 9, 0, "Yogurt drink, sesame bread"],
      ["Kavrulmuş nohut", 200, 10, 2, "Roasted chickpeas"],
      ["Meyve + ceviz", 210, 5, 0, "Fruit and walnuts"],
    ]),
  },
  "Saudi / UAE": {
    breakfast: meals([
      ["Foul + tamees", 520, 20, 1, "Fava beans, olive oil"],
      ["Shakshuka + khubz", 480, 22, 2, "Eggs in spiced tomato"],
      ["Labneh + eggs + khubz", 460, 24, 0, "High-protein plate"],
    ]),
    lunch: meals([
      ["Chicken mandi", 720, 44, 2, "Smoked rice and chicken"],
      ["Chicken shawarma plate", 640, 46, 2, "Garlic sauce light"],
      ["Machboos laham", 740, 42, 3, "Spiced rice, lamb"],
    ]),
    dinner: meals([
      ["Grilled hammour + rice", 560, 42, 1, "Local fish, salad"],
      ["Chicken tikka + khubz", 540, 48, 3, "Charcoal chicken"],
      ["Lentil soup + salad + khubz", 440, 18, 1, "Light evening"],
    ]),
    snack: meals([
      ["Dates (5) + laban", 220, 7, 0, "Classic energy"],
      ["Hummus + cucumber", 190, 8, 0, "Skip extra bread"],
      ["Mixed nuts (small handful)", 180, 6, 0, "Unsalted"],
    ]),
  },
  India: {
    breakfast: meals([
      ["Poha + peanuts", 420, 11, 2, "Flattened rice, curry leaves"],
      ["Idli sambar (4 pcs)", 440, 14, 2, "Steamed, lentil sambar"],
      ["Egg bhurji + toast", 460, 24, 3, "Spiced scrambled eggs"],
    ]),
    lunch: meals([
      ["Rajma chawal", 640, 24, 3, "Kidney beans, rice"],
      ["Chicken curry + roti", 660, 44, 4, "Home-style, light oil"],
      ["Chole + jeera rice", 620, 22, 3, "Chickpea curry"],
    ]),
    dinner: meals([
      ["Paneer bhurji + roti", 560, 30, 3, "Cottage cheese scramble"],
      ["Dal tadka + sabzi + roti", 520, 21, 2, "Light and filling"],
      ["Fish curry + rice (small)", 580, 38, 4, "Coastal style"],
    ]),
    snack: meals([
      ["Roasted makhana", 150, 5, 2, "Fox nuts, chaat masala"],
      ["Sprout chaat", 180, 10, 3, "Moong sprouts, lemon"],
      ["Masala chai + biscuits (2)", 190, 4, 1, "Keep biscuits at two"],
    ]),
  },
  Egypt: {
    breakfast: meals([
      ["Foul medames + baladi bread", 520, 20, 1, "Fava beans, tahini light"],
      ["Ta'ameya sandwich", 540, 16, 1, "Falafel, salad, tahini"],
      ["Eggs + gibna + bread", 480, 24, 0, "Cheese and eggs"],
    ]),
    lunch: meals([
      ["Koshari (medium)", 700, 22, 3, "Rice, lentils, pasta, daqqa"],
      ["Grilled chicken + rice", 640, 46, 1, "Half chicken, salad"],
      ["Molokhia + chicken + rice", 620, 40, 1, "Jute leaf soup"],
    ]),
    dinner: meals([
      ["Kofta + baladi bread + salad", 580, 38, 2, "Grilled minced beef"],
      ["Lentil soup + bread", 440, 18, 1, "Shorbet ads"],
      ["Tuna salad plate", 460, 36, 1, "Beans, onion, lemon"],
    ]),
    snack: meals([
      ["Roasted corn", 170, 5, 0, "Street-style, no butter"],
      ["Termis (lupini beans)", 190, 14, 1, "High-protein snack"],
      ["Fruit salad", 160, 2, 0, "Seasonal"],
    ]),
  },
  Morocco: {
    breakfast: meals([
      ["Msemen + honey + mint tea", 520, 10, 0, "One msemen, light honey"],
      ["Bissara + bread", 460, 18, 1, "Fava bean soup, olive oil"],
      ["Eggs + olives + khobz", 470, 22, 0, "Simple plate"],
    ]),
    lunch: meals([
      ["Chicken tagine + bread", 660, 44, 2, "Preserved lemon, olives"],
      ["Couscous + vegetables + chicken", 700, 38, 2, "Friday classic, portion aware"],
      ["Harira + dates + egg", 540, 24, 2, "Tomato-lentil soup"],
    ]),
    dinner: meals([
      ["Grilled sardines + salad", 520, 40, 2, "Chermoula marinade"],
      ["Beef kefta tagine", 600, 40, 3, "Spiced meatballs, egg"],
      ["Vegetable tagine + bread", 500, 16, 2, "Light option"],
    ]),
    snack: meals([
      ["Roasted almonds (small)", 170, 6, 0, "Unsalted"],
      ["Orange + cinnamon", 110, 2, 0, "Classic dessert"],
      ["Raib yogurt cup", 150, 8, 0, "Plain if possible"],
    ]),
  },
};

export const CHEAT_FOODS: { name: string; kcal: number }[] = [
  { name: "Chicken biryani (full plate)", kcal: 900 },
  { name: "Nihari + naan", kcal: 950 },
  { name: "Zinger burger + fries", kcal: 1050 },
  { name: "Pizza (half medium)", kcal: 900 },
  { name: "Shawarma platter", kcal: 850 },
  { name: "Gol gappay (12 pcs)", kcal: 420 },
  { name: "Loaded fries", kcal: 780 },
  { name: "Ayam geprek + extra sambal", kcal: 850 },
  { name: "Nasi lemak special", kcal: 950 },
  { name: "Kunafa slice", kcal: 480 },
];

// ---- Workouts ----
export type Exercise = {
  name: string;
  sets: number;
  reps: [number, number];
  rest: number; // seconds
  muscle: string;
  ladder?: string[]; // bodyweight progression rungs, easiest first
};
export type Session = { title: string; focus: string; place: "gym" | "home"; exercises: Exercise[] };

const ex = (
  name: string,
  sets: number,
  lo: number,
  hi: number,
  rest: number,
  muscle: string,
  ladder?: string[],
): Exercise => ({ name, sets, reps: [lo, hi], rest, muscle, ladder });

export const GYM_SESSIONS: Record<string, Session> = {
  pushA: { title: "Push A", focus: "Chest · Shoulders · Triceps", place: "gym", exercises: [
    ex("Barbell bench press", 4, 5, 8, 180, "Chest"),
    ex("Incline dumbbell press", 3, 8, 12, 120, "Chest"),
    ex("Seated shoulder press", 3, 8, 10, 120, "Shoulders"),
    ex("Cable lateral raise", 3, 12, 15, 60, "Shoulders"),
    ex("Rope triceps pushdown", 3, 10, 15, 60, "Triceps"),
  ]},
  pullA: { title: "Pull A", focus: "Back · Biceps · Rear delts", place: "gym", exercises: [
    ex("Deadlift", 3, 4, 6, 240, "Back"),
    ex("Lat pulldown", 3, 8, 12, 120, "Back"),
    ex("Barbell row", 3, 8, 10, 120, "Back"),
    ex("Face pull", 3, 12, 15, 60, "Rear delts"),
    ex("Barbell curl", 3, 8, 12, 60, "Biceps"),
  ]},
  legsA: { title: "Legs A", focus: "Quads · Glutes · Calves", place: "gym", exercises: [
    ex("Barbell squat", 4, 5, 8, 240, "Quads"),
    ex("Romanian deadlift", 3, 8, 10, 150, "Hamstrings"),
    ex("Leg press", 3, 10, 12, 120, "Quads"),
    ex("Walking lunge", 2, 10, 12, 90, "Glutes"),
    ex("Standing calf raise", 4, 10, 15, 60, "Calves"),
  ]},
  pushB: { title: "Push B", focus: "Shoulders first · Chest · Triceps", place: "gym", exercises: [
    ex("Overhead press", 4, 5, 8, 180, "Shoulders"),
    ex("Incline barbell press", 3, 6, 10, 150, "Chest"),
    ex("Machine chest fly", 3, 10, 15, 60, "Chest"),
    ex("Dumbbell lateral raise", 4, 12, 20, 60, "Shoulders"),
    ex("Overhead cable extension", 3, 10, 15, 60, "Triceps"),
  ]},
  pullB: { title: "Pull B", focus: "Lats · Upper back · Biceps", place: "gym", exercises: [
    ex("Pull-up / assisted pull-up", 4, 6, 10, 150, "Back"),
    ex("Chest-supported row", 3, 8, 12, 120, "Back"),
    ex("Straight-arm pulldown", 3, 12, 15, 60, "Lats"),
    ex("Rear delt fly", 3, 12, 15, 60, "Rear delts"),
    ex("Incline dumbbell curl", 3, 10, 12, 60, "Biceps"),
  ]},
  legsB: { title: "Legs B", focus: "Hamstrings · Glutes · Quads", place: "gym", exercises: [
    ex("Hip thrust", 4, 8, 10, 150, "Glutes"),
    ex("Hack squat / front squat", 3, 6, 10, 180, "Quads"),
    ex("Lying leg curl", 3, 10, 15, 60, "Hamstrings"),
    ex("Leg extension", 3, 12, 15, 60, "Quads"),
    ex("Seated calf raise", 4, 12, 15, 60, "Calves"),
  ]},
  chestBack: { title: "Chest + Back", focus: "Arnold split · superset friendly", place: "gym", exercises: [
    ex("Barbell bench press", 4, 6, 10, 150, "Chest"),
    ex("Barbell row", 4, 6, 10, 150, "Back"),
    ex("Incline dumbbell press", 3, 8, 12, 90, "Chest"),
    ex("Lat pulldown", 3, 8, 12, 90, "Back"),
    ex("Cable fly", 3, 12, 15, 60, "Chest"),
    ex("Straight-arm pulldown", 3, 12, 15, 60, "Lats"),
  ]},
  shouldersArms: { title: "Shoulders + Arms", focus: "Arnold split", place: "gym", exercises: [
    ex("Overhead press", 4, 6, 10, 150, "Shoulders"),
    ex("Dumbbell lateral raise", 4, 12, 20, 60, "Shoulders"),
    ex("Barbell curl", 3, 8, 12, 60, "Biceps"),
    ex("Rope triceps pushdown", 3, 10, 15, 60, "Triceps"),
    ex("Hammer curl", 3, 10, 12, 60, "Biceps"),
    ex("Overhead cable extension", 3, 10, 15, 60, "Triceps"),
  ]},
  upperA: { title: "Upper A", focus: "Chest · Back · Arms", place: "gym", exercises: [
    ex("Barbell bench press", 4, 5, 8, 180, "Chest"),
    ex("Barbell row", 4, 6, 10, 150, "Back"),
    ex("Seated shoulder press", 3, 8, 10, 120, "Shoulders"),
    ex("Lat pulldown", 3, 8, 12, 90, "Back"),
    ex("Barbell curl", 2, 8, 12, 60, "Biceps"),
    ex("Rope triceps pushdown", 2, 10, 15, 60, "Triceps"),
  ]},
  lowerA: { title: "Lower A", focus: "Squat pattern · Posterior chain", place: "gym", exercises: [
    ex("Barbell squat", 4, 5, 8, 240, "Quads"),
    ex("Romanian deadlift", 3, 8, 10, 150, "Hamstrings"),
    ex("Leg press", 3, 10, 12, 120, "Quads"),
    ex("Lying leg curl", 3, 10, 15, 60, "Hamstrings"),
    ex("Standing calf raise", 4, 10, 15, 60, "Calves"),
  ]},
  upperB: { title: "Upper B", focus: "Shoulders · Lats · Arms", place: "gym", exercises: [
    ex("Overhead press", 4, 5, 8, 180, "Shoulders"),
    ex("Pull-up / assisted pull-up", 4, 6, 10, 150, "Back"),
    ex("Incline dumbbell press", 3, 8, 12, 120, "Chest"),
    ex("Chest-supported row", 3, 8, 12, 90, "Back"),
    ex("Dumbbell lateral raise", 3, 12, 20, 60, "Shoulders"),
    ex("Incline dumbbell curl", 2, 10, 12, 60, "Biceps"),
  ]},
  lowerB: { title: "Lower B", focus: "Hinge · Glutes · Quads", place: "gym", exercises: [
    ex("Deadlift", 3, 4, 6, 240, "Back"),
    ex("Hip thrust", 3, 8, 10, 150, "Glutes"),
    ex("Hack squat / front squat", 3, 6, 10, 180, "Quads"),
    ex("Walking lunge", 2, 10, 12, 90, "Glutes"),
    ex("Seated calf raise", 4, 12, 15, 60, "Calves"),
  ]},
  fullA: { title: "Full Body A", focus: "Squat · Push · Pull", place: "gym", exercises: [
    ex("Barbell squat", 3, 5, 8, 240, "Quads"),
    ex("Barbell bench press", 3, 5, 8, 180, "Chest"),
    ex("Barbell row", 3, 6, 10, 150, "Back"),
    ex("Romanian deadlift", 2, 8, 10, 150, "Hamstrings"),
    ex("Plank", 3, 30, 60, 60, "Core"),
  ]},
  fullB: { title: "Full Body B", focus: "Hinge · Press · Lats", place: "gym", exercises: [
    ex("Deadlift", 3, 4, 6, 240, "Back"),
    ex("Overhead press", 3, 5, 8, 180, "Shoulders"),
    ex("Lat pulldown", 3, 8, 12, 120, "Back"),
    ex("Leg press", 3, 10, 12, 120, "Quads"),
    ex("Barbell curl", 2, 8, 12, 60, "Biceps"),
  ]},
  fullC: { title: "Full Body C", focus: "Volume day", place: "gym", exercises: [
    ex("Hack squat / front squat", 3, 6, 10, 180, "Quads"),
    ex("Incline dumbbell press", 3, 8, 12, 120, "Chest"),
    ex("Chest-supported row", 3, 8, 12, 90, "Back"),
    ex("Hip thrust", 3, 8, 10, 150, "Glutes"),
    ex("Rope triceps pushdown", 2, 10, 15, 60, "Triceps"),
  ]},
};

export const HOME_SESSIONS: Record<string, Session> = {
  homePush: { title: "Home Push", focus: "Chest · Shoulders · Triceps · bodyweight", place: "home", exercises: [
    ex("Push-up progression", 4, 6, 15, 90, "Chest", ["Wall push-up", "Knee push-up", "Push-up", "Diamond push-up", "Archer push-up", "Pseudo-planche push-up"]),
    ex("Pike push-up progression", 3, 5, 12, 90, "Shoulders", ["Pike hold", "Pike push-up", "Elevated pike push-up", "Wall handstand push-up (partial)"]),
    ex("Chair dip progression", 3, 6, 15, 60, "Triceps", ["Bench dip (feet down)", "Bench dip (legs straight)", "Feet-elevated dip"]),
    ex("Plank progression", 3, 20, 60, 60, "Core", ["Knee plank", "Plank", "Long-lever plank", "Plank shoulder tap"]),
  ]},
  homeLegs: { title: "Home Legs + Core", focus: "Quads · Glutes · bodyweight", place: "home", exercises: [
    ex("Squat progression", 4, 8, 20, 90, "Quads", ["Chair squat", "Bodyweight squat", "Jump squat", "Bulgarian split squat", "Assisted pistol squat", "Pistol squat"]),
    ex("Glute bridge progression", 3, 10, 20, 60, "Glutes", ["Glute bridge", "Single-leg glute bridge", "Hip thrust (sofa)"]),
    ex("Reverse lunge", 3, 8, 14, 60, "Glutes", ["Static lunge", "Reverse lunge", "Jump lunge"]),
    ex("Calf raise progression", 3, 12, 25, 45, "Calves", ["Two-leg calf raise", "Single-leg calf raise", "Deficit single-leg calf raise"]),
    ex("Dead bug", 3, 8, 14, 45, "Core"),
  ]},
  homePull: { title: "Home Pull + Core", focus: "Back · Biceps · no equipment", place: "home", exercises: [
    ex("Table row progression", 4, 6, 15, 90, "Back", ["Doorframe row", "Table row (knees bent)", "Table row (legs straight)", "Feet-elevated table row"]),
    ex("Towel row / isometric pull", 3, 20, 40, 60, "Back"),
    ex("Superman pull", 3, 10, 16, 60, "Back"),
    ex("Hollow hold progression", 3, 15, 45, 60, "Core", ["Tuck hollow hold", "Hollow hold", "Hollow rock"]),
    ex("Side plank", 3, 20, 45, 45, "Core"),
  ]},
  homeFull: { title: "Home Full Body", focus: "Everything · conditioning finish", place: "home", exercises: [
    ex("Push-up progression", 3, 6, 15, 90, "Chest", ["Wall push-up", "Knee push-up", "Push-up", "Diamond push-up", "Archer push-up"]),
    ex("Squat progression", 3, 8, 20, 90, "Quads", ["Chair squat", "Bodyweight squat", "Jump squat", "Bulgarian split squat", "Pistol squat"]),
    ex("Table row progression", 3, 6, 15, 90, "Back", ["Doorframe row", "Table row (knees bent)", "Table row (legs straight)", "Feet-elevated table row"]),
    ex("Mountain climber", 3, 20, 40, 60, "Conditioning"),
    ex("Plank progression", 3, 20, 60, 60, "Core", ["Knee plank", "Plank", "Long-lever plank"]),
  ]},
  homeCond: { title: "Home Conditioning + Mobility", focus: "Cardio · mobility · light day", place: "home", exercises: [
    ex("Burpee progression", 4, 6, 12, 90, "Conditioning", ["Step-back burpee", "Burpee", "Burpee + tuck jump"]),
    ex("High knees", 3, 30, 45, 60, "Conditioning"),
    ex("Bear crawl", 3, 20, 40, 60, "Full body"),
    ex("World's greatest stretch", 2, 4, 6, 30, "Mobility"),
    ex("Deep squat hold", 2, 30, 60, 30, "Mobility"),
  ]},
};

export const SPLITS: Record<string, { label: string; sequence: string[] }> = {
  ppl: { label: "Push / Pull / Legs ×2", sequence: ["pushA", "pullA", "legsA", "pushB", "pullB", "legsB"] },
  arnold: { label: "Arnold Split", sequence: ["chestBack", "shouldersArms", "legsA", "chestBack", "shouldersArms", "legsB"] },
  upperlower: { label: "Upper / Lower", sequence: ["upperA", "lowerA", "upperB", "lowerB", "upperA", "lowerB"] },
  fullbody: { label: "Full Body", sequence: ["fullA", "fullB", "fullC", "fullA", "fullB", "fullC"] },
};

export const HOME_SEQUENCE = ["homePush", "homeLegs", "homePull", "homeFull", "homePush", "homeCond"];
// Balance Mode: gym heavy days alternate with home volume days.
export const BALANCE_SEQUENCE: { place: "gym" | "home"; key: string }[] = [
  { place: "gym", key: "upperA" },
  { place: "home", key: "homeLegs" },
  { place: "gym", key: "lowerA" },
  { place: "home", key: "homePush" },
  { place: "gym", key: "fullC" },
  { place: "home", key: "homeCond" },
];

export type Recipe = {
  name: string; country: string; spice: number; minutes: number; kcal: number; protein: number;
  ingredients: string[]; steps: string[];
};

export const RECIPES: Recipe[] = [
  { name: "High-Protein Chicken Karahi", country: "Pakistan", spice: 4, minutes: 30, kcal: 520, protein: 52,
    ingredients: ["500g chicken (bone-in)", "4 tomatoes, chopped", "2 tbsp oil (not ghee)", "1 tbsp ginger-garlic", "4 green chillies", "1 tsp black pepper, 1 tsp garam masala", "Fresh coriander, julienned ginger"],
    steps: ["Sear chicken in oil on high heat 6–7 min until golden.", "Add tomatoes + ginger-garlic, cover and cook 10 min until tomatoes melt.", "Uncover, bhuno on high until oil separates.", "Add chillies, pepper, garam masala; garnish and serve with 1–2 roti."] },
  { name: "Air-Fryer Chapli Kabab", country: "Pakistan", spice: 4, minutes: 25, kcal: 420, protein: 38,
    ingredients: ["500g lean beef mince", "1 onion, finely chopped & squeezed", "2 tomatoes, deseeded", "2 green chillies", "1 tbsp coriander seeds, crushed", "1 tsp anardana, salt, chilli flakes", "1 egg"],
    steps: ["Mix everything, rest 15 min.", "Shape flat patties, press a tomato slice on top.", "Air-fry 200°C, 10–12 min, flip once.", "Serve with mint raita and salad."] },
  { name: "Light Daal Tadka", country: "Pakistan", spice: 3, minutes: 35, kcal: 380, protein: 19,
    ingredients: ["1 cup masoor daal", "1 onion, 1 tomato", "1 tsp turmeric, 1 tsp cumin", "2 dried red chillies", "1 tbsp oil for tadka", "Garlic slices, curry leaves"],
    steps: ["Boil daal with turmeric until soft, whisk smooth.", "Fry onion + tomato into masala, stir into daal.", "Tadka: oil, garlic, chillies, cumin — pour over.", "Finish with lemon and coriander."] },
  { name: "Ayam Geprek Sambal Bawang", country: "Indonesia", spice: 5, minutes: 30, kcal: 610, protein: 44,
    ingredients: ["2 chicken thighs, boneless", "Flour + cornflour coating", "10 bird's eye chillies", "3 garlic cloves", "Salt, sugar pinch, hot oil 2 tbsp", "Rice + cucumber"],
    steps: ["Coat and fry/air-fry chicken until crisp.", "Pound chillies + garlic + salt into sambal.", "Pour hot oil over sambal.", "Smash chicken into sambal, serve over rice."] },
  { name: "Soto Ayam Bening", country: "Indonesia", spice: 2, minutes: 45, kcal: 480, protein: 36,
    ingredients: ["400g chicken breast", "Turmeric, lemongrass, galangal", "Garlic, shallots, candlenut", "Bean sprouts, cabbage, boiled egg", "Lime, sambal, fried shallots"],
    steps: ["Simmer chicken with aromatics 25 min, shred.", "Strain and season the broth.", "Bowl: sprouts, cabbage, chicken, egg; pour broth.", "Finish with lime and sambal to taste."] },
  { name: "Ikan Asam Pedas", country: "Malaysia", spice: 5, minutes: 30, kcal: 500, protein: 40,
    ingredients: ["500g mackerel or tenggiri", "Dried chillies, shallots, garlic paste", "Tamarind water", "Okra, tomato", "Kesum leaves, turmeric"],
    steps: ["Fry chilli paste until oil splits.", "Add tamarind water, simmer 5 min.", "Add fish + okra, cook 8 min.", "Serve with rice, portion-aware."] },
  { name: "Beef Bhuna (Light Oil)", country: "Bangladesh", spice: 4, minutes: 60, kcal: 580, protein: 46,
    ingredients: ["600g lean beef cubes", "2 onions, sliced", "Ginger-garlic, green chillies", "Cumin, coriander, garam masala", "2 tbsp mustard oil", "Whole spices: bay, cardamom, cinnamon"],
    steps: ["Marinate beef with spices 30 min.", "Cook low with onions, no water, 45 min.", "Bhuno on high until dark and glossy.", "Finish with green chillies."] },
  { name: "Adana-Style Chicken Kebab", country: "Turkey", spice: 4, minutes: 35, kcal: 520, protein: 48,
    ingredients: ["500g chicken mince", "1 red pepper, finely chopped", "1 tsp pul biber, 1 tsp paprika", "Parsley, salt, black pepper", "Lavaş or bulgur to serve"],
    steps: ["Mix mince with pepper + spices, chill 20 min.", "Mould onto skewers or shape logs.", "Grill 10–12 min turning often.", "Serve with sumac onions and salad."] },
  { name: "Chicken Shawarma Plate (Home)", country: "Saudi / UAE", spice: 2, minutes: 40, kcal: 590, protein: 50,
    ingredients: ["500g chicken thigh strips", "Yogurt, lemon, garlic", "Cumin, paprika, turmeric, cinnamon", "Garlic sauce light (yogurt-based)", "Pickles, salad, rice or khubz"],
    steps: ["Marinate chicken 30 min (or overnight).", "Sear in hot pan until edges char.", "Slice thin, rest 5 min.", "Plate with salad, pickles, light garlic sauce."] },
  { name: "Egg Bhurji Masala", country: "India", spice: 3, minutes: 15, kcal: 380, protein: 24,
    ingredients: ["4 eggs", "1 onion, 1 tomato, green chilli", "Turmeric, garam masala, pav bhaji masala pinch", "1 tsp oil/butter", "Coriander"],
    steps: ["Fry onion, chilli, tomato until soft.", "Add spices, then beaten eggs.", "Scramble soft, don't overcook.", "Serve with toast or roti."] },
  { name: "Koshari, Protein-Boosted", country: "Egypt", spice: 3, minutes: 45, kcal: 640, protein: 30,
    ingredients: ["Rice + brown lentils", "Small pasta", "Chickpeas (extra)", "Crispy onions (air-fried)", "Tomato-garlic sauce, daqqa vinegar-chilli"],
    steps: ["Cook lentils, rice, pasta separately.", "Simmer spiced tomato sauce.", "Layer rice, lentils, pasta, chickpeas.", "Top with sauce, onions, daqqa."] },
  { name: "Chicken Tagine, Preserved Lemon", country: "Morocco", spice: 2, minutes: 50, kcal: 560, protein: 46,
    ingredients: ["600g chicken pieces", "2 onions, garlic, ginger", "Turmeric, saffron pinch, cinnamon", "Preserved lemon, green olives", "Coriander + parsley"],
    steps: ["Marinate chicken with spices 20 min.", "Simmer with onions 35 min, little water.", "Add lemon + olives, cook 10 min more.", "Reduce sauce until glossy; serve with bread."] },
  // ---- Added 2026-12-07: two more recipes per country (30 total) ----
  { name: "Chicken Tikka Masala (Light)", country: "Pakistan", spice: 3, minutes: 35, kcal: 540, protein: 48,
    ingredients: ["500g chicken breast cubes", "150g Greek yogurt", "2 tsp tikka masala, 1 tsp paprika", "400g tomato passata", "1 onion, ginger-garlic", "2 tbsp light cream", "Coriander"],
    steps: ["Marinate chicken in yogurt + spices 20 min.", "Char under grill/air-fryer 10 min.", "Simmer onion, ginger-garlic, passata 10 min.", "Stir in chicken + cream, simmer 5 min. Serve with rice or roti."] },
  { name: "Spicy Palak Chicken", country: "Pakistan", spice: 4, minutes: 40, kcal: 480, protein: 46,
    ingredients: ["500g chicken pieces", "400g spinach (palak)", "1 onion, 2 tomatoes", "3 green chillies, ginger-garlic", "1 tsp cumin, 1 tsp garam masala", "1 tbsp oil"],
    steps: ["Blanch spinach, blend coarse.", "Bhuno onion, tomato, spices into masala.", "Add chicken, cook 15 min until done.", "Stir in spinach, cook 5 min more; finish with garam masala."] },
  { name: "Ayam Bakar Madu", country: "Indonesia", spice: 2, minutes: 45, kcal: 560, protein: 44,
    ingredients: ["4 chicken thighs", "2 tbsp honey (madu)", "3 tbsp kecap manis (sweet soy sauce)", "Garlic, shallots, coriander seed", "Lime, sambal to serve"],
    steps: ["Simmer chicken in spiced kecap 20 min.", "Grill/broil, basting with honey glaze, until caramelised.", "Rest 5 min.", "Serve with rice, lalapan and sambal."] },
  { name: "Gado-Gado Protein Bowl", country: "Indonesia", spice: 3, minutes: 25, kcal: 520, protein: 30,
    ingredients: ["Tempeh + tofu cubes", "2 boiled eggs", "Bean sprouts, cabbage, long beans, cucumber", "3 tbsp peanut butter + chilli + lime (peanut sauce)", "Rice cakes or rice"],
    steps: ["Blanch vegetables, keep crunchy.", "Air-fry tempeh and tofu until golden.", "Whisk peanut sauce with warm water, chilli, lime.", "Bowl everything, quarter eggs on top, pour sauce."] },
  { name: "Ayam Percik", country: "Malaysia", spice: 3, minutes: 45, kcal: 580, protein: 46,
    ingredients: ["4 chicken thighs", "200ml light coconut milk", "Shallots, garlic, ginger, lemongrass", "Dried chillies, turmeric", "Tamarind, salt, pinch sugar"],
    steps: ["Blend aromatics, simmer with coconut milk into sauce.", "Marinate chicken in half the sauce 20 min.", "Grill, basting with remaining sauce, 18–20 min.", "Serve with rice and cucumber."] },
  { name: "Tom Yam Ayam", country: "Malaysia", spice: 5, minutes: 25, kcal: 420, protein: 38,
    ingredients: ["400g chicken strips", "Tom yam paste, lemongrass, galangal", "Mushrooms, tomato, baby corn", "Lime juice, fish sauce light", "Bird's eye chillies, coriander"],
    steps: ["Boil water with lemongrass, galangal, paste.", "Add chicken + mushrooms, simmer 8 min.", "Add tomato, corn; season with lime.", "Finish with chillies and coriander; rice optional."] },
  { name: "Chicken Rezala (Light)", country: "Bangladesh", spice: 2, minutes: 45, kcal: 540, protein: 44,
    ingredients: ["600g chicken pieces", "150g yogurt", "2 onions, blended", "Ginger-garlic, green chillies", "Cardamom, cinnamon, bay, white pepper", "1 tbsp oil, few cashews blended (optional)"],
    steps: ["Marinate chicken in yogurt + spices 30 min.", "Cook onion paste in oil until sweet, no browning.", "Add chicken with marinade, simmer 25 min.", "Sauce stays pale and rich; serve with pulao or ruti."] },
  { name: "Shorshe Ilish", country: "Bangladesh", spice: 3, minutes: 25, kcal: 560, protein: 40,
    ingredients: ["4 ilish (hilsa fish) steaks", "3 tbsp mustard paste (shorshe)", "Turmeric, green chillies", "2 tbsp mustard oil", "Salt, pinch sugar"],
    steps: ["Coat fish in mustard paste, turmeric, salt.", "Steam or simmer covered 12 min with chillies.", "Drizzle raw mustard oil on top.", "Serve with plain bhaat — the mustard is the star."] },
  { name: "Tavuk Sote", country: "Turkey", spice: 2, minutes: 30, kcal: 500, protein: 46,
    ingredients: ["500g chicken breast cubes", "1 onion, 2 peppers, 2 tomatoes", "Garlic, 1 tsp pul biber, oregano", "1 tbsp olive oil", "Parsley"],
    steps: ["Sear chicken hot and fast, set aside.", "Soften onion and peppers in same pan.", "Add tomatoes + spices, simmer 8 min.", "Return chicken 3 min; serve with bulgur or salad."] },
  { name: "Lahmacun (Light)", country: "Turkey", spice: 3, minutes: 40, kcal: 520, protein: 34,
    ingredients: ["2 thin flatbreads / large tortillas (flour)", "300g lean beef mince", "1 tomato, 1 pepper, 1 onion, blended", "Parsley, pul biber, cumin", "Lemon, salad to roll"],
    steps: ["Mix mince with blended veg + spices into a paste.", "Spread thin over flatbreads.", "Bake 220°C, 8–10 min until crisp edges.", "Top with salad, squeeze lemon, roll up."] },
  { name: "Chicken Kabsa", country: "Saudi / UAE", spice: 2, minutes: 55, kcal: 680, protein: 46,
    ingredients: ["600g chicken pieces", "2 cups basmati rice", "1 onion, 2 tomatoes, carrot", "Kabsa spices: cardamom, cloves, cinnamon, black lime", "Raisins + toasted almonds to garnish"],
    steps: ["Brown chicken with onion and whole spices.", "Add tomato, water; simmer chicken 25 min.", "Cook rice in the broth, chicken on top, 20 min.", "Garnish with raisins and almonds; serve with salad."] },
  { name: "Fattoush + Grilled Chicken", country: "Saudi / UAE", spice: 1, minutes: 25, kcal: 480, protein: 42,
    ingredients: ["300g grilled chicken strips", "Cucumber, tomato, radish, lettuce, mint", "1 toasted pita, broken (wheat)", "Sumac, lemon, 1 tbsp olive oil", "Pomegranate molasses drizzle"],
    steps: ["Chop salad chunky, keep it crisp.", "Whisk lemon, oil, sumac dressing.", "Toss salad + pita + chicken.", "Drizzle molasses and serve immediately."] },
  { name: "Chicken Chettinad", country: "India", spice: 5, minutes: 45, kcal: 560, protein: 48,
    ingredients: ["600g chicken pieces", "Black pepper, fennel, star anise, kalpasi", "2 onions, 2 tomatoes, curry leaves", "Ginger-garlic, dried red chillies", "1 tbsp oil, grated coconut 2 tbsp"],
    steps: ["Dry-roast and grind Chettinad spices.", "Fry onion, curry leaves, tomato into masala.", "Add chicken + ground spices, cook 20 min.", "Finish with coconut; fiery — serve with rice."] },
  { name: "Palak Paneer", country: "India", spice: 2, minutes: 30, kcal: 480, protein: 28,
    ingredients: ["250g paneer cubes", "400g spinach", "1 onion, 1 tomato, ginger-garlic", "Cumin, garam masala, green chilli", "2 tbsp cream or yogurt"],
    steps: ["Blanch and blend spinach.", "Make onion-tomato masala with spices.", "Stir in spinach, simmer 5 min.", "Add paneer + cream, warm through; serve with roti."] },
  { name: "Chicken Fattah (Light)", country: "Egypt", spice: 2, minutes: 50, kcal: 620, protein: 44,
    ingredients: ["500g chicken pieces", "2 cups rice", "1 baladi bread, toasted crisp (wheat)", "Garlic, vinegar, tomato sauce", "150g yogurt-garlic sauce", "Toasted nuts to garnish"],
    steps: ["Boil chicken with aromatics; keep the broth.", "Cook rice in broth.", "Layer crisp bread, rice, shredded chicken.", "Top with garlic-vinegar tomato sauce + yogurt sauce."] },
  { name: "Kofta + Tahini Plate", country: "Egypt", spice: 2, minutes: 35, kcal: 580, protein: 42,
    ingredients: ["500g lean beef mince", "1 onion grated, parsley", "Cumin, coriander, black pepper", "3 tbsp tahini + lemon + garlic sauce", "Salad, baladi bread"],
    steps: ["Mix mince with onion + spices, chill 15 min.", "Shape fingers, grill 10–12 min.", "Whisk tahini sauce loose with lemon and water.", "Plate kofta over salad, sauce on top."] },
  { name: "Harira Soup", country: "Morocco", spice: 2, minutes: 50, kcal: 460, protein: 26,
    ingredients: ["200g beef or chicken cubes", "Chickpeas + brown lentils", "Tomatoes, celery, onion", "Ginger, cinnamon, turmeric", "Coriander + parsley, lemon, flour slurry 1 tbsp"],
    steps: ["Simmer meat, chickpeas, lentils 30 min.", "Add tomato base + spices, cook 15 min.", "Thicken lightly with flour slurry (tedouira).", "Finish with herbs and lemon; dates on the side."] },
  { name: "Fish Chermoula", country: "Morocco", spice: 3, minutes: 35, kcal: 500, protein: 42,
    ingredients: ["600g white fish fillets", "Coriander + parsley, garlic", "Cumin, paprika, chilli, lemon", "2 tbsp olive oil", "Tomato + pepper slices"],
    steps: ["Blend chermoula marinade, coat fish 20 min.", "Layer over tomato and pepper in a dish.", "Bake 200°C, 18–20 min.", "Serve with bread or couscous and salad."] },
];

// ---- Allergies (added 2026-12-07) ----
// Detection scans meal/recipe name + note/ingredients for allergen terms
// (including local-language words like anda/telur/dim for egg), plus explicit
// overrides for ingredients a name doesn't reveal (satay peanut sauce, etc.).
// It is a filter to help setup, not a guarantee — the UI tells users to still
// check ingredients, and recipes always show their full ingredient list.
export type Allergen =
  | "egg" | "dairy" | "peanut" | "tree_nut" | "gluten" | "soy" | "fish" | "shellfish" | "sesame";

export const ALLERGENS: { key: Allergen; label: string; terms: string[] }[] = [
  { key: "egg", label: "Egg", terms: ["egg", "anda", "dim", "telur", "menemen", "shakshuka", "mayo"] },
  { key: "dairy", label: "Milk / dairy", terms: ["milk", "cheese", "paneer", "dahi", "yogurt", "yoğurt", "labneh", "gibna", "raib", "tok doi", "ayran", "laban", "butter", "ghee", "cream", "raita", "lassi", "doodh", "chai"] },
  { key: "peanut", label: "Peanuts", terms: ["peanut", "kacang", "satay"] },
  { key: "tree_nut", label: "Tree nuts", terms: ["almond", "walnut", "ceviz", "cashew", "pistachio", "hazelnut", "mixed nuts", " nuts"] },
  { key: "gluten", label: "Gluten / wheat", terms: ["roti", "ruti", "paratha", "naan", "bread", "khubz", "ekmek", "lavaş", "lavash", "simit", "tamees", "canai", "toast", "biscuit", "pasta", "noodle", "msemen", "flour", "bulgur", "couscous", "sandwich", "singara", "pita", "mee "] },
  { key: "soy", label: "Soy", terms: ["soy", "tempe", "tauhu", "tofu", "kecap", "edamame"] },
  { key: "fish", label: "Fish", terms: ["fish", "ikan", "mach", "ilish", "sardine", "hammour", "tuna", "mackerel", "tenggiri", "balık", "anchov"] },
  { key: "shellfish", label: "Shellfish", terms: ["prawn", "shrimp", "crab", "squid", "lobster", "clam", "mussel", "oyster", "shellfish"] },
  { key: "sesame", label: "Sesame", terms: ["sesame", "tahini", "hummus", "simit"] },
];

const ALLERGEN_OVERRIDES: Record<string, Allergen[]> = {
  "Bubur ayam": ["egg", "soy"],
  "Ayam geprek + nasi": ["gluten", "egg"],
  "Soto ayam + nasi": ["egg"],
  "Pisang goreng (2 pcs)": ["gluten"],
  "Es buah / fruit cup": ["dairy"],
  "Roti canai + dhal": ["dairy"],
  "Mee goreng mamak (small)": ["egg", "soy"],
  "Nasi ayam": ["soy"],
  "Kuih (2 pcs)": ["gluten", "dairy", "egg"],
  "Jhal muri": ["peanut"],
  "Kahvaltı plate (light)": ["gluten"],
  "Izgara köfte + salata": ["gluten"],
  "Foul + tamees": ["sesame"],
  "Chicken shawarma plate": ["egg"],
  "Chicken mandi": ["tree_nut"],
  "Mixed nuts (small handful)": ["peanut"],
  "Foul medames + baladi bread": ["sesame"],
  "Ta'ameya sandwich": ["sesame"],
  "Tuna salad plate": ["egg"],
  "Msemen + honey + mint tea": ["dairy"],
  "Grilled chicken tikka + roti": ["dairy"],
  "Ayam Geprek Sambal Bawang": ["egg"],
  "Zinger burger + fries": ["gluten", "egg"],
  "Pizza (half medium)": ["gluten", "dairy"],
  "Kunafa slice": ["gluten", "dairy", "tree_nut"],
  "Nihari + naan": ["gluten"],
  "Chicken biryani (full plate)": ["dairy"],
  "Nasi lemak special": ["egg", "peanut", "fish"],
  "Loaded fries": ["dairy"],
  "Shawarma platter": ["egg"],
};

export function allergensIn(name: string, text: string): Allergen[] {
  const hay = `${name} ${text}`.toLowerCase();
  const found = new Set<Allergen>(ALLERGEN_OVERRIDES[name] ?? []);
  for (const a of ALLERGENS) {
    if (a.terms.some((t) => hay.includes(t))) found.add(a.key);
  }
  return [...found];
}
export const mealAllergens = (m: Meal): Allergen[] => allergensIn(m.name, m.note);
export const recipeAllergens = (r: Recipe): Allergen[] =>
  allergensIn(r.name, r.ingredients.join(" "));
export const isAllergySafe = (contains: Allergen[], userAllergies: readonly string[]): boolean =>
  !contains.some((c) => userAllergies.includes(c));
export const allergenLabel = (key: string): string =>
  ALLERGENS.find((a) => a.key === key)?.label ?? key;
