/**
 * Demo data for Crystal People Lite: 1 manager, 20 employees, ~6 months of reviews.
 * Everything here is made up. The data is deterministic, so re-running the seed gives the same result.
 *
 * A few employees have hand-written "story" histories so every feature has something to show:
 *   ravi   – explicit asks month to month, plus one comment that contradicts its scores (Oct)
 *   arjun  – attendance declining over the last three months
 *   sneha  – vague comments with nothing to act on
 *   vikram – the same comment copy-pasted two months running (Oct, Nov)
 *   rahul  – asks followed through, scores improving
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

const SENTENCES: Record<"output" | "attendance" | "teamwork", Record<Band, string[]>> = {
  output: {
    high: [
      "Output quality was excellent, with zero picking errors on cold-room orders.",
      "Batch records and paperwork were complete and accurate all month.",
      "Work was consistently accurate; QA found no issues in spot checks.",
      "Very careful with temperature-sensitive stock, nothing left out of range.",
    ],
    mid: [
      "Output quality was acceptable, with a couple of labelling errors caught at dispatch.",
      "Mostly accurate work, though two batch records needed corrections.",
      "Quality was steady, but checks were sometimes rushed near the end of the shift.",
      "Work met the standard; one pallet was put away in the wrong zone.",
    ],
    low: [
      "Several picking errors reached dispatch and had to be reworked.",
      "Temperature logs had gaps on several days, which is a compliance risk.",
      "Quality slipped: three batch records were incomplete at audit.",
      "Two loads left without the required pre-cooling checks.",
    ],
  },
  attendance: {
    high: [
      "Attendance was perfect, on time for every shift.",
      "Reliable attendance, and covered an extra weekend shift when we were short.",
      "Always on time and present for every handover.",
      "Full attendance this month with no late starts.",
    ],
    mid: [
      "Attendance was mostly fine, with two late arrivals.",
      "Took one unplanned leave day; otherwise punctual.",
      "A few late starts on night shifts, informed in advance each time.",
      "Attendance was okay but missed one handover meeting.",
    ],
    low: [
      "Arrived late on five shifts and missed two without notice.",
      "Attendance is a concern: three unplanned absences this month.",
      "Repeated late starts meant the previous shift had to stay back.",
      "Missed the Monday handover three weeks in a row.",
    ],
  },
  teamwork: {
    high: [
      "Great teamwork: trained two new joiners on the cold-room SOP.",
      "Very supportive of the team and stepped in to help dispatch during the peak.",
      "Communicates clearly at handover and helps others without being asked.",
      "Worked well with the QA team to close audit findings quickly.",
    ],
    mid: [
      "Works fine with the team but rarely shares updates at handover.",
      "Collaborates when asked; could be more proactive in helping the shift.",
      "Teamwork was okay; one disagreement over zone allocation was resolved.",
      "Gets along with colleagues but tends to work alone.",
    ],
    low: [
      "Did not share handover notes, which caused confusion on the next shift.",
      "Had two conflicts with the dispatch team that needed my involvement.",
      "Rarely helps colleagues during peak loads.",
      "Ignored the team's request to follow the new labelling process.",
    ],
  },
};

const ASKS = {
  output: "For next month: double-check batch labels before every dispatch.",
  attendance: "For next month: be on time for every shift handover.",
  teamwork: "For next month: write a short handover note at the end of each shift.",
} as const;

const DIMENSIONS = ["output", "attendance", "teamwork"] as const;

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

export function generatedReview(username: string, employeeIndex: number, monthIndex: number) {
  const scores = scoreSeries(username, employeeIndex, monthIndex)[monthIndex];

  const parts: string[] = DIMENSIONS.map((dim, d) => {
    const pool = SENTENCES[dim][band(scores[d])];
    return pool[(employeeIndex * 7 + monthIndex * 3 + d) % pool.length];
  });

  // Add an explicit ask on the weakest area every other month, when there is room to improve.
  const weakest = scores.indexOf(Math.min(...scores));
  if (scores[weakest] <= 3 && (employeeIndex + monthIndex) % 2 === 0) {
    parts.push(ASKS[DIMENSIONS[weakest]]);
  }

  return { scores, comment: parts.join(" ") };
}

export function buildReviews(): SeedReview[] {
  const reviews: SeedReview[] = [];

  EMPLOYEES.forEach(({ username }, employeeIndex) => {
    HISTORY_MONTHS.forEach((month, monthIndex) => {
      const entry =
        STORIES[username]?.[monthIndex] ?? generatedReview(username, employeeIndex, monthIndex);
      reviews.push({ username, month, ...entry });
    });

    if (PARTIAL_MONTH_DONE.includes(username)) {
      const entry = generatedReview(username, employeeIndex, HISTORY_MONTHS.length);
      reviews.push({ username, month: PARTIAL_MONTH, ...entry });
    }
  });

  return reviews;
}
