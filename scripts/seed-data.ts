/**
 * Demo data for Crystal People Lite: 1 manager, 20 employees, ~6 months of reviews.
 * Everything here is made up. The data is deterministic, so re-running the seed gives the same result.
 *
 * Every comment is unique and written for the person's role. A few employees have hand-written
 * "story" histories so every feature has something to show:
 *   ravi   – explicit asks month to month, plus one comment that contradicts its scores (Oct)
 *   arjun  – attendance declining over the last three months
 *   sneha  – vague comments with nothing to act on
 *   vikram – the same comment copy-pasted two months running (Oct, Nov)
 *   rahul  – asks followed through, scores improving
 * November also has planted cases for the scoring-consistency check (NOVEMBER_PLANTS).
 */

export type Scores = [outputQuality: number, attendance: number, teamwork: number];

export type SeedEmployee = {
  username: string;
  name: string;
  role: string;
  department: string;
};

export type SeedReview = {
  username: string;
  month: string; // YYYY-MM-01
  scores: Scores;
  comment: string;
};

export const MANAGER: SeedEmployee = {
  username: "anita",
  name: "Anita Desai",
  role: "Operations Manager",
  department: "Operations",
};

export const EMPLOYEES: SeedEmployee[] = [
  {
    username: "ravi",
    name: "Ravi Kumar",
    role: "Cold Room Operator",
    department: "Warehouse Operations",
  },
  {
    username: "priya",
    name: "Priya Sharma",
    role: "Quality Inspector",
    department: "Quality & Compliance",
  },
  {
    username: "arjun",
    name: "Arjun Mehta",
    role: "Forklift Operator",
    department: "Warehouse Operations",
  },
  { username: "sneha", name: "Sneha Iyer", role: "Dispatch Coordinator", department: "Logistics" },
  {
    username: "vikram",
    name: "Vikram Singh",
    role: "Reefer Truck Driver",
    department: "Logistics",
  },
  {
    username: "meera",
    name: "Meera Nair",
    role: "Inventory Controller",
    department: "Warehouse Operations",
  },
  {
    username: "rahul",
    name: "Rahul Verma",
    role: "Maintenance Technician",
    department: "Maintenance",
  },
  {
    username: "kavya",
    name: "Kavya Reddy",
    role: "Temperature Monitoring Analyst",
    department: "Quality & Compliance",
  },
  {
    username: "imran",
    name: "Imran Shaikh",
    role: "Shift Supervisor",
    department: "Warehouse Operations",
  },
  {
    username: "deepa",
    name: "Deepa Joshi",
    role: "Customer Service Executive",
    department: "Customer Service",
  },
  {
    username: "suresh",
    name: "Suresh Patil",
    role: "Warehouse Associate",
    department: "Warehouse Operations",
  },
  { username: "ananya", name: "Ananya Das", role: "Logistics Planner", department: "Logistics" },
  {
    username: "karan",
    name: "Karan Malhotra",
    role: "Forklift Operator",
    department: "Warehouse Operations",
  },
  {
    username: "fatima",
    name: "Fatima Khan",
    role: "Quality Inspector",
    department: "Quality & Compliance",
  },
  { username: "manoj", name: "Manoj Yadav", role: "Reefer Truck Driver", department: "Logistics" },
  {
    username: "pooja",
    name: "Pooja Gupta",
    role: "Inventory Controller",
    department: "Warehouse Operations",
  },
  {
    username: "nikhil",
    name: "Nikhil Rao",
    role: "Maintenance Technician",
    department: "Maintenance",
  },
  {
    username: "lakshmi",
    name: "Lakshmi Menon",
    role: "Customer Service Executive",
    department: "Customer Service",
  },
  {
    username: "aditya",
    name: "Aditya Kulkarni",
    role: "Cold Room Operator",
    department: "Warehouse Operations",
  },
  { username: "farhan", name: "Farhan Ali", role: "Dispatch Coordinator", department: "Logistics" },
];

/** Six full months of history. */
export const HISTORY_MONTHS = [
  "2026-06-01",
  "2026-07-01",
  "2026-08-01",
  "2026-09-01",
  "2026-10-01",
  "2026-11-01",
];

/** The latest month is only partly reviewed, so the manager dashboard shows a mix of done and pending. */
export const PARTIAL_MONTH = "2026-12-01";
export const PARTIAL_MONTH_DONE = ["priya", "meera", "kavya", "imran"];

// ---------------------------------------------------------------------------
// Hand-written story histories (one entry per HISTORY_MONTHS month)
// ---------------------------------------------------------------------------

type Story = { scores: Scores; comment: string }[];

export const STORIES: Record<string, Story> = {
  ravi: [
    {
      scores: [4, 4, 3],
      comment:
        "Ravi keeps the cold room well organised and his temperature logs are accurate. Attendance was good. He tends to keep to himself at handover. For next month: brief the incoming shift on any temperature alarms before leaving.",
    },
    {
      scores: [4, 5, 3],
      comment:
        "Good accuracy again, no stock exposed out of range. Full attendance. Handover briefings started but were short and missed one alarm event. For next month: use the handover checklist for every shift.",
    },
    {
      scores: [4, 4, 4],
      comment:
        "Accurate work and reliable attendance. Used the handover checklist every shift and the night team said it helped. For next month: help train the new joiner on the cold-room SOP.",
    },
    {
      scores: [5, 4, 4],
      comment:
        "Zero picking errors and clean temperature logs all month. Helped train Aditya on the cold-room SOP. One late arrival.",
    },
    {
      scores: [4, 3, 2],
      comment: "Ravi is a great team player and always helps everyone.",
    },
    {
      scores: [4, 4, 3],
      comment:
        "Output stayed accurate and attendance was back to normal. There was friction with the dispatch team over loading order on two days; he needs to raise issues with the supervisor instead of arguing on the floor. For next month: agree the loading sequence with dispatch at the start of each shift.",
    },
  ],
  arjun: [
    {
      scores: [4, 5, 4],
      comment:
        "Safe and accurate forklift work, no damaged pallets. Perfect attendance. Helps others with putaway during peaks.",
    },
    {
      scores: [4, 5, 4],
      comment:
        "Another solid month: no incidents, on time for every shift and supportive of the team.",
    },
    {
      scores: [4, 4, 4],
      comment:
        "Good, safe driving and accurate putaway. One late start. Works well with the shift.",
    },
    {
      scores: [4, 3, 4],
      comment:
        "Work quality steady. Arrived late on three shifts this month. Still helpful to colleagues. For next month: be on time for every shift.",
    },
    {
      scores: [3, 2, 3],
      comment:
        "Two pallets were put away in the wrong zone. Late five times and one absence without notice, so the previous shift had to stay back. Quieter with the team than usual.",
    },
    {
      scores: [3, 2, 3],
      comment:
        "Late four times again this month. Putaway accuracy slipped slightly. We need to talk about what is causing the late starts.",
    },
  ],
  sneha: [
    { scores: [4, 4, 4], comment: "Good month, keep it up." },
    { scores: [3, 4, 4], comment: "Fine overall." },
    { scores: [4, 4, 3], comment: "Doing well. Keep going." },
    { scores: [3, 3, 3], comment: "Average month." },
    { scores: [4, 4, 4], comment: "Good work." },
    { scores: [3, 4, 3], comment: "Needs to be more proactive." },
  ],
  vikram: [
    {
      scores: [3, 4, 4],
      comment:
        "Deliveries on time, but two reefer temperature printouts were missing at handover. Good attendance. Gets along well with the dispatch team.",
    },
    {
      scores: [4, 4, 4],
      comment:
        "All temperature printouts handed in. Deliveries on time and good attendance. Cooperative with dispatch and customers.",
    },
    {
      scores: [4, 5, 4],
      comment:
        "Clean month: on-time deliveries, complete printouts and full attendance. Helped a new driver learn the route.",
    },
    {
      scores: [4, 4, 3],
      comment:
        "Deliveries on time. One customer complaint about not calling ahead before arrival. Good attendance.",
    },
    {
      scores: [4, 4, 4],
      comment:
        "Vikram did his deliveries on time and his reefer logs were complete. Attendance was good and he works well with dispatch.",
    },
    {
      scores: [4, 4, 4],
      comment:
        "Vikram did his deliveries on time and his reefer logs were complete. Attendance was good and he works well with dispatch.",
    },
  ],
  rahul: [
    {
      scores: [2, 4, 3],
      comment:
        "Two compressor faults were closed without root-cause notes, and one repeated within a week. Attendance fine. For next month: write a root-cause note for every fault you close.",
    },
    {
      scores: [3, 4, 3],
      comment:
        "Root-cause notes written for most faults, one missing. No repeat breakdowns. For next month: complete preventive maintenance checks on all cold rooms by the 15th.",
    },
    {
      scores: [4, 4, 4],
      comment:
        "All preventive checks done by the 12th and root-cause notes complete. Shared fault patterns with the shift supervisors.",
    },
    {
      scores: [4, 5, 4],
      comment:
        "Fast response to the dock door sensor failure. Perfect attendance. Trained the night team on basic alarm resets.",
    },
    {
      scores: [5, 4, 4],
      comment:
        "Zero unplanned cold-room downtime this month. His maintenance records are now the best in the team.",
    },
    {
      scores: [5, 4, 5],
      comment:
        "Excellent month. Led the defrost-cycle fix with the vendor and kept everyone informed throughout.",
    },
  ],
};

// ---------------------------------------------------------------------------
// Generated histories for everyone else
// ---------------------------------------------------------------------------

/** Starting scores and total change across the months, per employee. */
export const PROFILES: Record<string, { base: Scores; trend: Scores }> = {
  priya: { base: [4, 4, 3], trend: [1, 0, 2] },
  meera: { base: [4, 5, 4], trend: [0, 0, 0] },
  kavya: { base: [3, 4, 4], trend: [2, 0, 0] },
  imran: { base: [4, 4, 4], trend: [0, 0, 1] },
  deepa: { base: [3, 3, 4], trend: [1, 1, 0] },
  suresh: { base: [3, 4, 3], trend: [0, -1, 0] },
  ananya: { base: [5, 4, 4], trend: [0, 0, 0] },
  karan: { base: [3, 3, 3], trend: [1, 1, 1] },
  fatima: { base: [4, 5, 3], trend: [0, 0, 1] },
  manoj: { base: [4, 3, 4], trend: [-1, 0, 0] },
  pooja: { base: [3, 4, 4], trend: [1, 0, 0] },
  nikhil: { base: [4, 4, 2], trend: [0, 0, 2] },
  lakshmi: { base: [4, 4, 5], trend: [0, 0, 0] },
  aditya: { base: [2, 4, 3], trend: [2, 0, 1] },
  farhan: { base: [3, 4, 3], trend: [0, 0, -1] },
};

/** Small month-to-month wobble so generated histories don't look like straight lines. */
const WOBBLE = [0, 0, 0, 1, 0, 0, 0, -1, 0, 0, 0];

type Band = "low" | "mid" | "high";
type Pools = Record<Band, string[]>;

const clamp = (n: number) => Math.min(5, Math.max(1, Math.round(n)));
const band = (score: number): Band => (score <= 2 ? "low" : score === 3 ? "mid" : "high");

/**
 * Scores for months 0..monthIndex, built month by month: follow the profile's trend plus a little
 * wobble, but never move more than 1 point from the previous month (real scores rarely jump).
 */
function scoreSeries(username: string, employeeIndex: number, monthIndex: number): Scores[] {
  const { base, trend } = PROFILES[username];
  const steps = HISTORY_MONTHS.length - 1;
  const series: Scores[] = [];

  for (let m = 0; m <= monthIndex; m++) {
    const scores = base.map((b, d) => {
      const wobble = WOBBLE[(employeeIndex * 3 + m * 2 + d * 5) % WOBBLE.length];
      const target = clamp(b + (trend[d] * Math.min(m, steps)) / steps + wobble);
      const prev = series[m - 1]?.[d];
      return prev === undefined ? target : clamp(Math.min(prev + 1, Math.max(prev - 1, target)));
    }) as Scores;
    series.push(scores);
  }

  return series;
}

// ---------------------------------------------------------------------------
// Comment writing: role-specific output sentences, shared attendance and teamwork sentences.
// Placeholders: {n} {n2} small counts, {w} {w2} week numbers, {day}, {colleague}, {event},
// {month} (month name), {skill} and {topic} (per role).
// ---------------------------------------------------------------------------

type Family =
  | "coldroom"
  | "forklift"
  | "quality"
  | "dispatch"
  | "driver"
  | "inventory"
  | "maintenance"
  | "service"
  | "supervisor";

const FAMILY_BY_ROLE: Record<string, Family> = {
  "Cold Room Operator": "coldroom",
  "Warehouse Associate": "coldroom",
  "Forklift Operator": "forklift",
  "Quality Inspector": "quality",
  "Temperature Monitoring Analyst": "quality",
  "Dispatch Coordinator": "dispatch",
  "Logistics Planner": "dispatch",
  "Reefer Truck Driver": "driver",
  "Inventory Controller": "inventory",
  "Maintenance Technician": "maintenance",
  "Customer Service Executive": "service",
  "Shift Supervisor": "supervisor",
};

const ROLE: Record<Family, { output: Pools; skill: string[]; topic: string[]; ask: string }> = {
  coldroom: {
    ask: "For next month: check FEFO order on every rack before the first pick.",
    skill: ["the cold-room SOP", "FEFO rotation", "the temperature log sheet"],
    topic: ["rack allocation", "break timings", "who logs the 2 a.m. reading"],
    output: {
      high: [
        "Kept every cold-room zone between 2 and 8 °C and logged each reading on time.",
        "No picking errors across about {n}00 cold-room orders.",
        "FEFO rotation was spot on, with no expiry write-offs in {month}.",
        "Temperature logs were complete for every shift and the {month} audit found nothing.",
        "Caught a failing door seal in week {w} before any stock went out of range.",
      ],
      mid: [
        "{n} labelling errors were caught at dispatch before they left the dock.",
        "Logs were complete, but readings on {n} night shifts were entered late.",
        "One pallet sat outside the cold room for about 20 minutes during the week {w} rush.",
        "Picking was accurate, though FEFO rotation was missed on one rack in week {w}.",
      ],
      low: [
        "{n} picking errors reached customers and had to be reworked.",
        "Temperature logs had gaps on {n} days, which is a compliance risk.",
        "Stock was left on the dock out of range twice in week {w}.",
        "The {month} audit found {n} expired cartons that should have gone out first.",
      ],
    },
  },
  forklift: {
    ask: "For next month: do the pre-shift truck check every shift and log it.",
    skill: [
      "reach-truck putaway",
      "the pallet inspection checklist",
      "safe stacking in the freezer",
    ],
    topic: ["aisle priority", "charging-bay slots", "the putaway sequence"],
    output: {
      high: [
        "Safe, accurate putaway: no damaged pallets and no wrong-zone placements.",
        "Moved the week {w} inbound surge without a single incident.",
        "Daily truck checks were done every shift and logged properly.",
        "Freezer putaway was accurate all month, which kept picking fast.",
      ],
      mid: [
        "{n} pallets were put away in the wrong zone and had to be moved.",
        "Putaway was mostly accurate, but the pre-shift truck check was skipped twice.",
        "One minor rack bump in week {w}; no damage, but it was reported late.",
        "Steady work, although putaway slowed down noticeably on night shifts.",
      ],
      low: [
        "Damaged {n} pallets in the freezer aisle this month.",
        "{n} wrong-zone putaways caused picking delays the next morning.",
        "Skipped the daily truck check on most shifts in week {w}.",
        "A near-miss at the loading dock in week {w} was not reported until the next day.",
      ],
    },
  },
  quality: {
    ask: "For next month: sign off every report on the day of inspection.",
    skill: ["data-logger downloads", "the deviation report template", "probe calibration"],
    topic: ["release sign-off", "how deviations are graded", "sampling frequency"],
    output: {
      high: [
        "Closed {n} deviation reports within 24 hours, all with clear root causes.",
        "Every inbound shipment in {month} was inspected and signed off on time.",
        "Spotted a drifting probe in week {w} before it affected any release.",
        "Inspection records were complete and the customer audit passed with no findings.",
      ],
      mid: [
        "Inspections were thorough, but {n} reports were signed off a day late.",
        "Two deviation reports needed rework because the root cause was unclear.",
        "Logger data was reviewed, though the week {w} downloads were done late.",
        "Release checks were accurate but slowed dispatch on {n} mornings.",
      ],
      low: [
        "{n} shipments were released before the temperature data was reviewed.",
        "Deviation reports were left open for over a week on {n} occasions.",
        "Missed an excursion on a vaccine shipment in week {w} that a customer later reported.",
        "Inspection records were incomplete for most of {month}.",
      ],
    },
  },
  dispatch: {
    ask: "For next month: have the loading plan ready before each shift starts.",
    skill: ["the route planning sheet", "the loading sequence board", "carrier booking"],
    topic: ["loading order", "slot bookings", "late-order cut-offs"],
    output: {
      high: [
        "{n}8 of {n}9 dispatches left on schedule, and the one delay was flagged early.",
        "Route plans were ready before every shift, with no missed delivery windows.",
        "Handled the week {w} order spike without a single missed slot.",
        "Dispatch paperwork was complete for every truck in {month}.",
      ],
      mid: [
        "{n} trucks left late because loading plans changed at the last minute.",
        "Planning was solid, though two route sheets had wrong customer addresses.",
        "Slots were booked on time, but week {w} needed a lot of re-planning.",
        "Most dispatches were on time; {n} customers were not told about delays.",
      ],
      low: [
        "{n} delivery windows were missed because trucks were not booked in time.",
        "Loading plans were not ready on {n} mornings, so drivers waited at the dock.",
        "Sent a load to the wrong customer in week {w}.",
        "Dispatch records for {month} had gaps that the auditor flagged.",
      ],
    },
  },
  driver: {
    ask: "For next month: pre-cool the reefer before every load and call customers ahead.",
    skill: [
      "the reefer pre-cooling routine",
      "the new delivery route",
      "the temperature printout process",
    ],
    topic: ["route changes", "call-ahead times", "who unloads at the customer"],
    output: {
      high: [
        "All {n}0 deliveries on time with complete reefer printouts.",
        "No temperature breaches all month and the reefer was pre-cooled before every load.",
        "Two customers thanked us for the careful unloading in week {w}.",
        "Delivery paperwork came back complete and signed every day.",
      ],
      mid: [
        "{n} deliveries were late, mostly from traffic, but the customer was not called.",
        "Printouts were handed in, though {n} were missing a customer signature.",
        "Pre-cooling was skipped once in week {w}; the load stayed in range.",
        "On-time delivery was good, but fuel logs were incomplete.",
      ],
      low: [
        "{n} loads arrived above temperature because the reefer was not pre-cooled.",
        "Temperature printouts were missing for {n} deliveries.",
        "A customer refused a load in week {w} after a temperature excursion.",
        "Took an unapproved route twice and missed delivery windows.",
      ],
    },
  },
  inventory: {
    ask: "For next month: get every stock adjustment approved before posting it.",
    skill: ["cycle counting", "the WMS adjustment screen", "the expiry report"],
    topic: ["count schedules", "who approves adjustments", "bin labelling"],
    output: {
      high: [
        "Cycle counts matched the system at 99.{n}% accuracy.",
        "Found and fixed {n} mislabelled bins before they caused picking errors.",
        "The month-end stock report was on time and needed no corrections.",
        "Expiry reports went out every Monday, so nothing went to waste in {month}.",
      ],
      mid: [
        "Counts were accurate, but {n} adjustments were posted without approval.",
        "The month-end report was a day late in {month}.",
        "Most bins were counted on schedule; the freezer zone slipped in week {w}.",
        "Accuracy was fine, though variances were explained only when asked.",
      ],
      low: [
        "Stock accuracy dropped to 9{n}% and {n2} variances are still unexplained.",
        "Cycle counts were skipped for most of week {w}.",
        "Posted {n} large adjustments without investigating the cause.",
        "The expiry report was not sent for {n} weeks, and stock had to be written off.",
      ],
    },
  },
  maintenance: {
    ask: "For next month: write a root-cause note for every fault you close.",
    skill: ["compressor fault-finding", "the defrost cycle settings", "alarm resets"],
    topic: ["job priority", "spare-part orders", "call-out rotas"],
    output: {
      high: [
        "Responded to every cold-room alarm within 15 minutes.",
        "All preventive maintenance was done by the 1{n}th, with notes for each job.",
        "Fixed a recurring dock-door sensor fault in week {w} that had been open for months.",
        "No unplanned cold-room downtime in {month}.",
      ],
      mid: [
        "Jobs were done well, but {n} preventive checks slipped to the next week.",
        "Fault notes were brief and missed the root cause on {n} jobs.",
        "A compressor fault in week {w} took longer than expected to diagnose.",
        "Response times were good, though spare parts were ordered late twice.",
      ],
      low: [
        "{n} faults were closed without a fix and came back within days.",
        "Preventive maintenance was not done for {n} cold rooms.",
        "A freezer was down for {n} hours in week {w} because the call-out was missed.",
        "Maintenance records were not updated for most of {month}.",
      ],
    },
  },
  service: {
    ask: "For next month: log every complaint on the same day.",
    skill: ["the complaint log", "the order-tracking screen", "escalation templates"],
    topic: ["escalation rules", "call coverage", "who owns a complaint"],
    output: {
      high: [
        "Resolved {n}0 customer queries with no repeat calls.",
        "Every complaint was logged and closed within two days.",
        "A key account praised the updates during the week {w} delays.",
        "Order-status updates went out before customers had to ask.",
      ],
      mid: [
        "Queries were handled politely, but {n} complaints stayed open over a week.",
        "Responses were accurate, though callbacks were missed on {n} days.",
        "Handled the week {w} rush, but some updates went out late.",
        "Complaint notes were brief and hard to follow for the next shift.",
      ],
      low: [
        "{n} complaints were not logged, and one customer escalated to the director.",
        "Customers were given wrong delivery times on {n} occasions.",
        "Missed callbacks to a key account for most of week {w}.",
        "The complaint backlog doubled in {month}.",
      ],
    },
  },
  supervisor: {
    ask: "For next month: publish the rota by Thursday every week.",
    skill: ["shift planning", "the incident report form", "the handover meeting"],
    topic: ["shift rotas", "overtime approvals", "task allocation"],
    output: {
      high: [
        "Shifts were fully staffed and every handover meeting started on time.",
        "The team hit all dispatch cut-offs in {month}.",
        "Incident reports were complete and closed within 48 hours.",
        "Planned the week {w} peak well; no overtime was needed.",
      ],
      mid: [
        "Shifts ran well, but rotas were published late on {n} weeks.",
        "Incident reports were done, though {n} were missing actions.",
        "Handover meetings were often rushed in week {w}.",
        "Cut-offs were met, but at the cost of unplanned overtime.",
      ],
      low: [
        "{n} shifts ran short because the rota was not covered in time.",
        "Incident reports were not filed for {n} near-misses.",
        "Handover meetings were skipped for most of week {w}.",
        "Overtime ran well over budget in {month} without approval.",
      ],
    },
  },
};

const ATTENDANCE: Pools = {
  high: [
    "On time for every one of the 2{n} shifts this month.",
    "No late starts or absences, and covered an extra {day} shift when we were short.",
    "Full attendance and at every handover meeting in {month}.",
    "Present and punctual every day; swapped a shift to cover {colleague}'s leave.",
    "Perfect attendance again, including the week {w} night rota.",
    "Never late in {month}, and stayed back once in week {w} to finish a handover.",
    "Reliable as always: every shift covered, nothing missed.",
    "Full attendance; also took {colleague}'s {day} shift at short notice.",
    "Punctual all month and joined every safety briefing.",
  ],
  mid: [
    "Late twice in week {w}, both times with notice.",
    "Took one unplanned leave day in week {w}; otherwise punctual.",
    "{n} late starts on night shifts this month.",
    "Missed one handover meeting in week {w} but was on time otherwise.",
    "Attendance was fine apart from leaving early on {n} days.",
  ],
  low: [
    "Late on {n} shifts and absent once without notice.",
    "{n} unplanned absences this month left the shift short.",
    "Late starts in weeks {w} and {w2} meant the previous shift had to stay back.",
    "Missed the Monday handover {n} weeks running.",
    "Absent on {n} days without informing the supervisor.",
  ],
};

const TEAMWORK: Pools = {
  high: [
    "Trained {colleague} on {skill} and checked in with them all week.",
    "Stepped in to help {colleague} during the {event} peak without being asked.",
    "Handover notes were clear every shift; {colleague}'s team said so.",
    "Worked with {colleague} to sort out {topic} calmly and quickly.",
    "Always the first to help when another shift falls behind.",
    "Shared a simple fix for {topic} that the whole shift now uses.",
    "Patient with new joiners; {colleague} said the {skill} walkthrough really helped.",
    "Kept the team calm during the {event} rush and made sure everyone had breaks.",
    "Gave clear, written handovers to {colleague} every evening in week {w}.",
  ],
  mid: [
    "Helps when asked, but rarely offers during peaks.",
    "One disagreement with {colleague} over {topic} was settled at the shift meeting.",
    "Handover notes were short and missed details on {n} days.",
    "Gets along with the team but tends to work alone.",
    "Shares updates with the team, though not always in time.",
  ],
  low: [
    "Did not share handover notes in week {w}, which confused the next shift.",
    "Two arguments with {colleague} over {topic} needed my involvement.",
    "Did not help unload during the {event} peak when asked.",
    "Ignored the agreed {topic} process twice after reminders.",
    "Colleagues have raised concerns about the tone used at handover.",
  ],
};

const ASKS: Record<"output" | "attendance" | "teamwork", string[]> = {
  output: [
    "{roleAsk}",
    "{roleAsk}",
    "For next month: please use the checklist on every shift, not just busy ones.",
  ],
  attendance: [
    "For next month: be on time for every shift handover.",
    "For next month: tell the supervisor before the shift if you will be late.",
    "For next month: plan leave in advance and tell me early.",
  ],
  teamwork: [
    "For next month: write a short handover note at the end of each shift.",
    "For next month: raise disagreements with me instead of on the floor.",
    "For next month: pair with {colleague} on {skill} once a week.",
  ],
};

const OPENERS: Record<Band, string[]> = {
  high: ["{first} had a strong month.", "Another good month from {first}.", "Very good month."],
  mid: [
    "A mixed month for {first}.",
    "Steady month with some gaps.",
    "Some good work, some to fix.",
  ],
  low: [
    "A difficult month.",
    "{first} had a hard month.",
    "This month needs a proper conversation.",
  ],
};

const EVENTS = ["Diwali", "month-end", "vaccine shipment", "festive", "weekend", "monsoon"];
const DAYS = ["Sunday", "Saturday", "holiday", "night"];
const AREAS = ["output", "attendance", "teamwork"] as const;

/** Small deterministic random numbers, so the seed gives the same data every time. */
function rng(seed: string) {
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

function monthName(monthIndex: number) {
  const month = HISTORY_MONTHS[monthIndex] ?? PARTIAL_MONTH;
  return new Date(`${month}T00:00:00Z`).toLocaleString("en-GB", {
    month: "long",
    timeZone: "UTC",
  });
}

function writeComment(username: string, monthIndex: number, scores: Scores, attempt: number) {
  const me = EMPLOYEES.find((e) => e.username === username)!;
  const family = FAMILY_BY_ROLE[me.role];
  const role = ROLE[family];
  const random = rng(`${username}:${monthIndex}:${attempt}`);
  const pick = <T>(list: T[]) => list[Math.floor(random() * list.length)];
  const colleagues = EMPLOYEES.filter((e) => e.username !== username).map(
    (e) => e.name.split(" ")[0],
  );

  const fill = (template: string) =>
    template
      .replaceAll("{roleAsk}", role.ask)
      .replaceAll("{first}", me.name.split(" ")[0])
      .replaceAll("{n2}", String(2 + Math.floor(random() * 3)))
      .replaceAll("{n}", String(2 + Math.floor(random() * 4)))
      .replaceAll("{w2}", String(3 + Math.floor(random() * 2)))
      .replaceAll("{w}", String(1 + Math.floor(random() * 2)))
      .replaceAll("{day}", pick(DAYS))
      .replaceAll("{colleague}", pick(colleagues))
      .replaceAll("{event}", pick(EVENTS))
      .replaceAll("{month}", monthName(monthIndex))
      .replaceAll("{skill}", pick(role.skill))
      .replaceAll("{topic}", pick(role.topic));

  // "2 late starts…" reads badly at the start of a sentence: write it as a word.
  const WORDS: Record<string, string> = { "2": "Two", "3": "Three", "4": "Four", "5": "Five" };
  const tidy = (text: string) =>
    text.replace(/(^|[.!?] )([2-5]) /g, (_, lead: string, n: string) => `${lead}${WORDS[n]} `);

  const pools = [role.output, ATTENDANCE, TEAMWORK];
  const parts = AREAS.map((_, d) => fill(pick(pools[d][band(scores[d])])));

  // Vary the order a little: weakest area first in about a third of reviews.
  const weakest = scores.indexOf(Math.min(...scores));
  if (random() < 0.35 && weakest > 0) parts.unshift(...parts.splice(weakest, 1));

  const average = (scores[0] + scores[1] + scores[2]) / 3;
  const overall: Band = average >= 4 ? "high" : average >= 3 ? "mid" : "low";
  if (random() < 0.4) parts.unshift(fill(pick(OPENERS[overall])));

  // An explicit request on the weakest area about every other month, when there is room to improve.
  if (scores[weakest] <= 3 && random() < 0.55) parts.push(fill(pick(ASKS[AREAS[weakest]])));

  return tidy(parts.join(" "));
}

export function generatedReview(
  username: string,
  employeeIndex: number,
  monthIndex: number,
  used: Set<string> = new Set(),
) {
  const scores = scoreSeries(username, employeeIndex, monthIndex)[monthIndex];
  // Re-roll the wording if it happens to match a comment already written.
  for (let attempt = 0; ; attempt++) {
    const comment = writeComment(username, monthIndex, scores, attempt);
    if (!used.has(comment) || attempt > 50) return { scores, comment };
  }
}

// ---------------------------------------------------------------------------
// Planted November cases for the scoring-consistency check (see the README).
// ---------------------------------------------------------------------------

export const NOVEMBER_PLANTS: Record<string, { scores: Scores; comment: string }> = {
  // Same Teamwork 3 for opposite behaviour: Suresh helped a lot, Manoj argued and refused to help.
  suresh: {
    scores: [2, 3, 3],
    comment:
      "Three picking errors reached customers and had to be reworked. Late twice in week 3, once without notice. Trained Aditya on the cold-room SOP over two weeks and covered the dock during the Diwali peak without being asked.",
  },
  manoj: {
    scores: [3, 3, 3],
    comment:
      "Two deliveries were late from traffic and the customer was not called. One unplanned leave day in week 2. Argued with the dispatch team at the gate twice and refused to help unload a late truck.",
  },
  // 4 in every area, but the comment only talks about output.
  pooja: {
    scores: [4, 4, 4],
    comment:
      "Cycle counts matched the system at 99.4% accuracy and the month-end stock report needed no corrections. Found and fixed four mislabelled bins in the freezer zone before they caused picking errors.",
  },
  // The same attendance record scored 3 for Karan and 5 for Fatima.
  karan: {
    scores: [4, 3, 4],
    comment:
      "Safe, accurate putaway with no damaged pallets. One late start in week 2, informed in advance; otherwise on time. Helped Farhan plan the loading sequence during the month-end rush.",
  },
  fatima: {
    scores: [4, 5, 4],
    comment:
      "Every inbound shipment was inspected and signed off on time. One late start in week 2, with notice; on time for every other shift. Worked with Kavya to close two audit findings early.",
  },
};

export function buildReviews(): SeedReview[] {
  const reviews: SeedReview[] = [];
  const used = new Set<string>();
  const novemberIndex = HISTORY_MONTHS.length - 1;

  EMPLOYEES.forEach(({ username }, employeeIndex) => {
    HISTORY_MONTHS.forEach((month, monthIndex) => {
      const entry =
        STORIES[username]?.[monthIndex] ??
        (monthIndex === novemberIndex ? NOVEMBER_PLANTS[username] : undefined) ??
        generatedReview(username, employeeIndex, monthIndex, used);
      used.add(entry.comment);
      reviews.push({ username, month, ...entry });
    });

    if (PARTIAL_MONTH_DONE.includes(username)) {
      const entry = generatedReview(username, employeeIndex, HISTORY_MONTHS.length, used);
      used.add(entry.comment);
      reviews.push({ username, month: PARTIAL_MONTH, ...entry });
    }
  });

  return reviews;
}
