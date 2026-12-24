<p align="center"><img src="docs/images/rack.webp" width="900" alt="The word Rack in a bone serif on black, beside five garments that hang from a red rail"></p>

# Rack

Rack is your SSENSE wardrobe on one page. It reads your SSENSE orders into a catalog, finds your size in every piece from your measurements, and ranks this season's pieces for you.

<img src="docs/images/for-you.webp" width="900" alt="The For you view: four ranked pieces with price, size, fabric and a fit note">

Every command only reads SSENSE pages. Nothing clicks, adds to the bag or buys. The pictures on this page show invented brands and pieces.

## The views

| View     | What it shows                                                                                                   |
| -------- | --------------------------------------------------------------------------------------------------------------- |
| For you  | This season's best pieces in your size, ranked. Each card opens SSENSE in a new tab.                            |
| Picks    | Your shortlist from `apps/rack/picks.json`, with photos, price, fabric, origin and fit.                         |
| Wardrobe | Your catalog. Click a piece to see its details. Import and export are at the end of the filter row.             |
| Brands   | SSENSE designers scored against your wardrobe. New to you by default.                                           |
| Chart    | Your birth chart's style themes and the pieces that fit them. Your placements are signs only. |
| Block    | The designers, countries of origin and colors Rack never recommends.                     |

|                                                                           |                                                                                                                |
| ------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| <img src="docs/images/picks.webp" width="440" alt="The Picks view">       | <img src="docs/images/piece.webp" width="440" alt="A piece in Picks: photos, price, facts and measurements">   |
| <img src="docs/images/wardrobe.webp" width="440" alt="The Wardrobe view"> | <img src="docs/images/brands.webp" width="440" alt="The Brands view: designers with their scores and reasons"> |
| <img src="docs/images/chart.webp" width="440" alt="The Chart view">       | <img src="docs/images/block.webp" width="440" alt="The Block view: countries of origin with Block buttons">    |

For you, Picks and Wardrobe also filter by fabric: cotton, denim, leather, wool, linen, silk and viscose, or synthetic. Each piece counts as its main cloth, so a jean with 3 % elastane is denim and a cotton jacket with a polyester lining is cotton. They also filter by color, from SSENSE's supplier color or the name.

## What you need

Rack is written in [Blood](https://github.com/anomalyco/blood). It is tested on Linux. Blood also runs on macOS 15 or newer with Apple silicon, but this version of Rack is not tested there. Windows is not tested.

| Tool               | Why                                  | macOS                   | Arch Linux                   |
| ------------------ | ------------------------------------ | ----------------------- | ---------------------------- |
| git                | Gets the code                        | `brew install git`      | `sudo pacman -S git`         |
| Blood 0.0.20       | Builds Rack                          | See its page            | See its page                 |
| Clang 19 and lld   | Links the programs, also for the web | `brew install llvm lld` | `sudo pacman -S clang lld`   |
| just               | Runs the commands in `justfile`      | `brew install just`     | `sudo pacman -S just`        |
| Chrome or Chromium | Reads SSENSE while you are signed in | Google Chrome           | `sudo pacman -S chromium`    |
| An SSENSE account  | Your orders and wishlist             |                         |                              |

On macOS, install Homebrew first from https://brew.sh. The Clang of Apple cannot build for the web. Set `BLOOD_CC` to the Clang from Homebrew: `export BLOOD_CC="$(brew --prefix llvm)/bin/clang"`.

## Set up Rack

1. Get the code and build it. Run `just install` again after each update of the code:

   ```sh
   git clone https://github.com/sxndmxn/rack
   cd rack
   just install
   ```

2. Open the SSENSE browser. Rack reads SSENSE through a separate Chrome window, on port 9223, with its own profile folder.

   On macOS:

   ```sh
   "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --remote-debugging-port=9223 --user-data-dir="$HOME/.cache/chrome-ssense" https://www.ssense.com
   ```

   On Linux:

   ```sh
   chromium --remote-debugging-port=9223 --user-data-dir="$HOME/.cache/chromium-ssense" https://www.ssense.com
   ```

   Sign in to SSENSE in that window. It remembers you next time. Keep the window open while you use Rack. Run the commands below in a second terminal.

3. Tell Rack about you:

   ```sh
   just rack setup
   ```

   It asks a few questions: women's or men's, where to keep your wardrobe notes, your sizes, and the designers you love. For your best fit, paste the SSENSE link of your best-fitting pants and of your best-fitting top, then choose the size you own. Rack reads their measurements from SSENSE's size chart. If a piece is not on SSENSE, type its measurements instead (see [Measure your best fit](docs/guide.md#measure-your-best-fit)).

4. Start Rack on your computer.

   ```sh
   just dev
   ```

   Open [Rack](http://localhost:5178). Select **Refresh from SSENSE** in the header. Rack shows the current step. You can use other views during the refresh.

   1. It reads your SSENSE orders.
   2. It writes one Markdown note per piece you bought into your wardrobe folder.
   3. It copies your wardrobe to Rack.
   4. It reads your wishlist.
   5. It scores every SSENSE designer against your wardrobe.
   6. It lists this season's pieces from your brands.
   7. It reads missing descriptions for your chosen pieces and analyzes all saved item words.
   8. It finds available sizes and ranks the pieces for For you and Chart.

   The first refresh reads every SSENSE designer. It took about 10 minutes in our test. Rack shows a recovery message if a step fails. The full command output is in `packages/recommender/data/refresh.log`.

   The wardrobe folder also gets a `Wardrobe.base` table for Obsidian, but you do not need Obsidian. Pieces you returned get the status "returned" and do not show in the Wardrobe view.

5. Add picks. This step is optional. Copy the link of an SSENSE piece you like, then:

   ```sh
   just rack pick add <SSENSE link>
   just pull
   ```

   Rack chooses your best size. To choose the size yourself, add it after the link, for example `just rack pick add <link> "FR 36"`. `just rack pick remove <link>` removes a piece, and `just rack pick clear` removes them all.

Select **Refresh from SSENSE** after you change your wishlist or buy a piece. The local Rack app opens its saved SSENSE browser if the window is closed. If SSENSE asks you to sign in, sign in there. Then select **Refresh from SSENSE** again. Keep the SSENSE window open until the refresh finishes. Your recommendations update when the refresh finishes. The terminal command `just rack refresh` uses an open SSENSE browser.

To change your setup answers, run `just rack setup --replace`. It keeps your chart, body measurements, fit allowances, block list, and existing picks by default.

To never see a designer, a country of origin or a color again, block it. In Rack, use the Block button on a row in Brands, or the Block view. In a terminal:

```sh
just rack block add designer "<designer name>"
just rack block add origin <country>
just rack block add color <color>
```

For you and Brands drop them at once, and the scan stops reading blocked designers. A piece is blocked when any of its colors is blocked. `just rack block` shows the list, and `just rack block remove designer|origin|color <name>` takes a name off it. An unblocked designer appears in Brands immediately. Select **Refresh from SSENSE** to include that designer’s pieces in For you. A piece with no origin listed stays in. `just rack setup --replace` keeps the list.

## Set up with an AI agent

Claude Code, Codex or any coding agent can do the setup for you. Open the agent in the `rack` folder and paste:

> Set up Rack for me. Follow "Set up Rack for someone" in AGENTS.md.

The agent asks seven questions and starts the SSENSE window. You sign in to SSENSE. The agent runs `just rack setup` and `just rack refresh`. Rack learns garment terms on your computer. Its recommendations need no external model or account beyond SSENSE.

The setup agent reads short command summaries. In one test, a Sonnet agent used 9 commands and about 55,000 tokens. Most token use occurred during the 10-minute refresh.

## Use Rack

In Rack, click a piece to open it. Use the left and right arrow keys to go to the previous or next piece. Press Esc to close.

`just rack outfit` chooses one outfit from your owned pieces for the weather and a mood. It knows the moods relaxed, sharp, bold and active. Active is for the gym: it first takes pants and shoes whose name, color, fabric or tags say gym, lifting, training, workout, running or athletic. It estimates the warmth of each piece from its text. To correct one piece, add `warmth: 1` (thin), `2` or `3` (thick) to its note.

The URL keeps the view: `?view=picks&type=bottoms&sort=price&piece=<SKU>` opens that piece, and `?view=brands&show=owned` lists the brands you own.

Add pieces you did not buy on SSENSE as notes in your `vault`, with the same fields as the other notes. To stop the import from recreating a note you deleted, add the note's name to `.rackignore` in that folder.

To find labels SSENSE does not carry, ask an agent to use the `rack-discover` skill in `.claude/skills`. It writes leads with sources to `packages/recommender/data/leads.md` for you to review.

## If something fails

| Message                                             | What to do                                                                          |
| --------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `No Chromium on port 9223`                          | Open the local Rack app and select **Refresh from SSENSE**.                         |
| `No profile at ...`                                 | Run `just rack setup` (step 3).                                                     |
| `The catalog is empty`                              | Your SSENSE account has no orders yet, or step 4 did not finish.                    |
| `is not an SSENSE product link`                     | Copy the link from the product page itself, not from a list of products.            |
| `Sign in to SSENSE in Rack’s browser.`              | Sign in in the SSENSE window that Rack opened. Then select **Refresh from SSENSE**. |
| `The SSENSE tab closed or navigated during the run` | Do not use the `#rack` tab that Rack opens in that window. Run the command again.   |

## Your data stays on your computer

`profile.json`, the CLI's `packages/recommender/data/` folder and Rack's `apps/rack/public/data/` hold your personal data. Git ignores those paths, the picks list, generated picks, the Shelf reading list, and covers. New checkouts open with empty lists. The SSENSE browser keeps your sign-in in its own profile folder.

## More

| Page                                | What it holds                                                                             |
| ----------------------------------- | ----------------------------------------------------------------------------------------- |
| [Guide](docs/guide.md)              | Every command, the profile fields, how to measure, and how fit, scores and learning work. |
| [Develop](docs/develop.md)          | How Rack is built, how to change the look, the checks, and Shelf, the reading list.       |

## License

[PolyForm Noncommercial 1.0.0](LICENSE). You can use, change and share Rack for any noncommercial purpose. Ask me before you use it commercially.

The fonts Sanguis and Departure Mono use the SIL Open Font License 1.1, and the web interface guidelines in `docs` use MIT. Their license texts and notices are next to the files.
