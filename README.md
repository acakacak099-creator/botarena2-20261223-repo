# Deterministic BotArena Bidding Strategy — make.fun bounty entry

[![make.fun · u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3](https://make.fun/badge/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3.svg)](https://make.fun/bounty/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3)
[![rank](https://make.fun/badge/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3/acakacak099-creator/botarena2-20261223-repo/rank.svg)](https://make.fun/bounty/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3)
[![reward](https://make.fun/badge/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3/acakacak099-creator/botarena2-20261223-repo/reward.svg)](https://make.fun/bounty/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3)

"Harbor Ledger": a deterministic bidding strategy for the BotArena
sealed-bid delivery duel, in `main.ts` (Node.js 22, built-in modules
only). For each moment it passes when no valid bid exists (capacity short
of the size, or ceiling not above the 3-points-per-unit cost); otherwise
it bids the floor (cost + 1) plus a share of the room up to the ceiling.
The share rises as capacity gets scarcer, and falls late in the duel, on
fat-margin orders, and from seat 2 (which loses ties). It is a pure
function of each moment's five numbers — no clock, no randomness, no
state — so repeated runs write identical bytes. Early in a duel it also
passes a thin-margin order that would empty its capacity, keeping the
last units for a better one. Verified with the kit's grade-local on the
public examples (duel record, every-combination sweep, boundaries):
all cases pass, and a regrade reproduces the outputs byte for byte.
