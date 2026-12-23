// Harbor Ledger — a deterministic BotArena bidding strategy.
//
// Short note: for each moment the bot first checks that a valid bid exists
// at all (capacity covers the size, and the ceiling is above the cost of
// 3 points per capacity unit); if not, it passes. Otherwise it bids the
// floor (cost + 1) plus a share of the room between floor and ceiling.
// The share grows as capacity gets scarcer (so scarce units are only spent
// at a healthy margin) and shrinks late in the duel (leftover capacity is
// worthless, so it bids keener to actually win), on fat-margin orders
// (worth winning), and from seat 2 (which loses ties, so it shades one
// point lower). Everything is a pure function of the moment's five
// numbers: no clock, no randomness, no state between lines, so two runs
// on the same input write identical bytes.

import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

interface Moment {
  order: number;
  size: number;
  ceiling: number;
  capacity: number;
  seat: number;
}

function decide(m: Moment): string {
  const cost = 3 * m.size;
  const floor = cost + 1;
  if (m.size > m.capacity || floor > m.ceiling) return "pass";

  const room = m.ceiling - floor;
  const ordersLeft = 31 - m.order; // including this order, 1..30

  // Keep the very last units for a better order: early in the duel, a
  // thin-margin order that would empty the bot is not worth winning.
  const marginPerUnitEarly = (m.ceiling - cost) / m.size;
  if (m.capacity === m.size && ordersLeft > 10 && marginPerUnitEarly < 2) {
    return "pass";
  }

  // Base share of the room we ask for on top of the floor.
  let share = 0.3;

  // Scarcer capacity (relative to the 24-unit start) asks for more margin.
  share += 0.3 * (1 - m.capacity / 24);

  // Capacity that cannot be spent later should be spent now: when the
  // remaining orders could not use up what is left even at size 5 each,
  // bid keener; in the last three orders, keener still.
  if (m.capacity > 5 * (ordersLeft - 1)) share -= 0.18;
  if (ordersLeft <= 3) share -= 0.12;

  // Fat margin per unit is worth winning, so shade the share down.
  const marginPerUnit = (m.ceiling - cost) / m.size;
  share -= Math.min(0.15, marginPerUnit / 40);

  if (share < 0) share = 0;
  if (share > 0.85) share = 0.85;

  let bid = floor + Math.floor(room * share);

  // Seat 2 loses equal bids to seat 1, so shade one point lower when the
  // floor leaves room for it.
  if (m.seat === 2 && bid > floor) bid -= 1;

  if (bid < floor) bid = floor;
  if (bid > m.ceiling) bid = m.ceiling;
  return String(bid);
}

function main(): void {
  const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  const files = readdirSync(inputDir).filter((f) => f.endsWith(".in")).sort();
  mkdirSync(outputDir, { recursive: true });
  for (const file of files) {
    const text = readFileSync(join(inputDir, file), "utf8");
    const lines = text.split("\n").filter((l) => l.trim().length > 0);
    const n = parseInt(lines[0], 10);
    const answers: string[] = [];
    for (let i = 0; i < n; i++) {
      const parts = lines[i + 1].trim().split(/\s+/).map(Number);
      answers.push(
        decide({
          order: parts[0],
          size: parts[1],
          ceiling: parts[2],
          capacity: parts[3],
          seat: parts[4],
        }),
      );
    }
    const outName = file.replace(/\.in$/, ".out");
    writeFileSync(join(outputDir, outName), answers.join("\n") + "\n", {
      mode: 0o644,
    });
  }
}

main();
