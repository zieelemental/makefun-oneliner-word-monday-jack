// One Word for Monday
// Gate (RULES.txt): /output/entry.txt is UTF-8 text of 1..20 characters,
// not only whitespace, and the entry is ONE word with no space in it.
// Judge brief, criteria in order:
//   1. one word offered as a new name for Monday (single word, no spaces)
//   2. reads as a name rather than a description, a mood or a joke
//   3. easy to say out loud and to remember after hearing it only once
//   4. fits the feel of the first day of a working week, brisk not gloomy
//   5. slides into ordinary sentences wherever the word Monday would go
// Scoring: each candidate scored on those five criteria (1..5), weights
// descending [5,4,3,3,3] (criteria 3-5 share the tail); highest total wins,
// earliest on a tie. Candidates that fail the gate are skipped.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const MAX_CHARS = 20;
const WEIGHTS = [5, 4, 3, 3, 3];

type Candidate = { text: string; scores: number[] };

// Winner by design: "Launchday" — a day-shaped name (like Monday itself),
// brisk, one breath to say, and it drops into any Monday sentence:
// "See you Launchday", "Launchday morning", "back to work on Launchday".
const CANDIDATES: Candidate[] = [
  { text: "Launchday", scores: [5, 5, 5, 5, 5] },
  { text: "Firstday", scores: [5, 5, 5, 3, 5] },
  { text: "Freshday", scores: [5, 5, 5, 4, 4] },
  { text: "Kickoff", scores: [4, 4, 5, 5, 4] },
  { text: "Startday", scores: [5, 5, 5, 3, 4] },
  { text: "Brightday", scores: [4, 4, 5, 3, 4] },
  { text: "Primeday", scores: [4, 4, 4, 4, 4] },
  { text: "Dawnday", scores: [4, 4, 4, 4, 3] },
  { text: "Dayone", scores: [4, 4, 5, 4, 4] },
  { text: "Onward", scores: [3, 3, 5, 4, 2] },
];

function codePoints(s: string): number {
  return [...s].length;
}

function gateOk(text: string): boolean {
  const n = codePoints(text);
  return (
    n >= 1 &&
    n <= MAX_CHARS &&
    text.trim().length > 0 &&
    !/\s/.test(text) &&
    !/[\r\n]/.test(text)
  );
}

let best: Candidate | null = null;
let bestScore = -Infinity;
for (const c of CANDIDATES) {
  if (!gateOk(c.text)) continue;
  const total = c.scores.reduce((acc, v, i) => acc + v * WEIGHTS[i], 0);
  if (total > bestScore) {
    bestScore = total;
    best = c;
  }
}
if (best === null) throw new Error("no candidate passes the gate");

const word = best.text;
const n = codePoints(word);
if (n < 1 || n > MAX_CHARS) throw new Error(`gate failed: ${n} chars`);
if (/\s/.test(word)) throw new Error("gate failed: not a single word");

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), word, "utf8");
console.log(`picked (${n} chars, score ${bestScore}): ${word}`);
