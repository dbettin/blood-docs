# monopoly-blood

Monte Carlo Monopoly movement simulator written in [Blood](https://github.com/anomalyco/blood), focused on which squares get landed on. No money, rent, or property trading is simulated. The board heatmap below is drawn mathematically by a second Blood program (`board.blood`) that emits SVG from the simulation's output, then rendered to PNG.

## Board landing rates

![Monopoly landing rates board](board.png)

Every number above is **landings per turn**: total landings on that square divided by **45,000,000** simulated turns (seed 42). A landing counts even if a doubles roll or a card immediately moves the piece somewhere else. For example, you actually land on Chance 22 about **3.3097%** of turns, even though a turn ends there only **0.9083%** of the time (cards and extra rolls move you off).

Tables below show 4 decimal places from exact counts (`stats.csv`); the board labels round to 2 decimal places.

### Top 10 most landed-on squares (all 40 squares)

| Rank | Square | Landings per turn |
|---|---|---|
| 1 | Jail (square 10) | 6.9892% |
| 2 | Illinois Avenue | 3.5603% |
| 3 | GO | 3.4738% |
| 4 | B&O Railroad | 3.4424% |
| 5 | Free Parking | 3.3571% |
| 6 | Tennessee Avenue | 3.3503% |
| 7 | New York Avenue | 3.3374% |
| 8 | Chance (22) | 3.3097% |
| 9 | Reading Railroad | 3.3026% |
| 10 | St. James Place | 3.1768% |

### Top 10 most landed-on properties (28 properties)

| Rank | Property | Landings per turn |
|---|---|---|
| 1 | Illinois Avenue | 3.5603% |
| 2 | B&O Railroad | 3.4424% |
| 3 | Tennessee Avenue | 3.3503% |
| 4 | New York Avenue | 3.3374% |
| 5 | Reading Railroad | 3.3026% |
| 6 | St. James Place | 3.1768% |
| 7 | Pennsylvania Railroad | 3.1599% |
| 8 | Water Works | 3.1464% |
| 9 | Kentucky Avenue | 3.1065% |
| 10 | Electric Company | 3.1032% |

### Every set and each property's landing rate

| Set | Property | Landings per turn |
|---|---|---|
| Brown | Mediterranean Avenue | 2.3849% |
| Brown | Baltic Avenue | 2.4241% |
| Light Blue | Oriental Avenue | 2.5387% |
| Light Blue | Vermont Avenue | 2.5952% |
| Light Blue | Connecticut Avenue | 2.5703% |
| Pink | St. Charles Place | 3.0382% |
| Pink | States Avenue | 2.5718% |
| Pink | Virginia Avenue | 2.8764% |
| Orange | St. James Place | 3.1768% |
| Orange | Tennessee Avenue | 3.3503% |
| Orange | New York Avenue | 3.3374% |
| Red | Kentucky Avenue | 3.1065% |
| Red | Indiana Avenue | 3.0428% |
| Red | Illinois Avenue | 3.5603% |
| Yellow | Atlantic Avenue | 3.0082% |
| Yellow | Ventnor Avenue | 2.9874% |
| Yellow | Marvin Gardens | 2.8894% |
| Green | Pacific Avenue | 2.9940% |
| Green | North Carolina Avenue | 2.9268% |
| Green | Pennsylvania Avenue | 2.7919% |
| Dark Blue | Park Place | 2.4403% |
| Dark Blue | Boardwalk | 2.9516% |
| Railroads | Reading Railroad | 3.3026% |
| Railroads | Pennsylvania Railroad | 3.1599% |
| Railroads | B&O Railroad | 3.4424% |
| Railroads | Short Line Railroad | 2.7158% |
| Utilities | Electric Company | 3.1032% |
| Utilities | Water Works | 3.1464% |

### Non-property squares

| Square | Landings per turn |
|---|---|
| GO | 3.4738% |
| Community Chest (2) | 2.4106% |
| Income Tax | 2.6065% |
| Chance (7) | 2.5857% |
| Jail (square 10) | 6.9892% |
| Community Chest (17) | 3.1102% |
| Free Parking | 3.3571% |
| Chance (22) | 3.3097% |
| Go To Jail | 2.9440% |
| Community Chest (33) | 3.0245% |
| Chance (36) | 2.5810% |
| Luxury Tax | 2.4341% |

## How many turns are enough? (sample-size math)

We chose the turn count mathematically from the **Monte Carlo standard error**, not by eyeballing a number.

For a landing rate `p`, the variance of a simulated estimate over `N` turns in a Markov chain is approximately:

```text
SE(p_hat)^2 = p * (1 - p) * tau / N
```

where `tau` is the integrated autocorrelation time (`tau = 1` for independent turns). We set a precision target that each property's rate is within **`ME = 0.005` percentage points** (`0.00005` as a fraction, half of the 2nd decimal place) of its true mean with **95% confidence** (`z = 1.96`):

```text
N* = (z^2 * p * (1 - p) * tau) / ME^2
```

To avoid assuming independence, we measured the long-run variance directly with **batch means** on a **100,000,000-turn pilot** (`1,000` consecutive blocks of `100,000` turns, seed `2026`), then computed `N* = z^2 * Var_longrun / ME^2` for each of the 28 properties.

- **Measured autocorrelation:** `tau` came out between `0.85` and `0.97` across properties (median `0.87`, essentially uncorrelated block rates).
- **Binding property:** **Kentucky Avenue**, giving `N* = 44,794,251` turns for `ME = 0.005` percentage points.
- **Rounding rule:** round `N*` up to the nearest million (and if `N*` were under `5,000,000`, keep `5,000,000`). Since `44,794,251 > 5,000,000`, we rounded up to **45,000,000 turns**.
- **Achieved precision at 45,000,000 turns:** the pilot-derived 95% confidence-interval half-width on the worst property is **±0.0050 percentage points** (under the `±0.005` target).

### Empirical drift check from the 100M-turn pilot

Largest change in any of the 28 properties' landings-per-turn rate when extending the same run to more turns:

| Turn checkpoint interval | Max rate change (percentage points) |
|---|---|
| 5M -> 10M turns | 0.0112 pp |
| 10M -> 20M turns | 0.0049 pp |
| 20M -> 50M turns | 0.0043 pp |
| 50M -> 100M turns | 0.0051 pp |

Below ~10M turns the rates still shift by more than `0.01` percentage points on individual squares; by the 45M+ regime changes between checkpoints stay at or below the `~0.005` percentage-point precision floor. Note that any finite Monte Carlo run has a random seed attached, so `N*` guarantees the **confidence-interval width** (precision), not identical digits to infinite runs. Increasing `N` further only sharpens the decimals.

## Rules modeled

- **Jail strategy:** stay in Jail as long as possible. Roll for doubles on Jail turns 1 and 2. On turn 3, play a held Get Out of Jail Free (GOOJF) card if held, otherwise pay $50 and move with that roll.
- **Custom jail-escape doubles rule:** rolling doubles to escape Jail moves the token and grants another roll in the same turn (consecutive doubles still chain; three doubles in a row go straight to Jail).
- **Physical 16-card decks:** Chance and Community Chest are Fisher-Yates shuffled ring buffers. Non-held cards go straight back to the bottom. Held GOOJF cards are removed from circulation until used on turn 3, then returned to the bottom.
- **Classic US board and decks otherwise:** Reading Railroad is on Chance (not Community Chest). "Nearest railroad/utility" moves forward around the board. Landing on Go To Jail or drawing a Go To Jail card ends the turn immediately.

## What's in this repo

- `main.blood`: the movement simulator. Runs `SIM_TURNS` (45,000,000) turns by default and writes `stats.csv` (raw per-square counts).
- `board.blood`: reads `stats.csv` and computes square geometry, color-band placement, heatmap colors, and labels to write `board.svg`.
- `board.svg` / `board.png`: vector and raster board heatmaps.
- `stats.csv`: raw `land`, `roll_end`, and `turn_end` counts for all 40 squares.
- `results.txt`: text summary printed by the 45M-turn run.

## Running and regenerating

Requires Blood and Clang 16+ (`BLOOD_CC` if clang is not on `PATH`).

```sh
blood test
blood check
blood lint

# Simulate turns and write stats.csv + text report to results.txt
blood run --release > results.txt

# Build board.svg from stats.csv (run from the repo root so paths match)
blood run --release board.blood

# Rasterize to board.png (using resvg)
resvg -w 2000 -h 2000 board.svg board.png
```
