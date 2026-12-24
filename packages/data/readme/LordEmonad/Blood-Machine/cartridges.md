# Blood Machine

**A game about a computer you can program.** The game, both CPUs, the assembler and the single-player DOOM port are written in [Blood](https://blood-lang.org/).

[**Download for Windows x64**](https://github.com/LordEmonad/Blood-Machine/releases/download/mk-06/BloodMachine.zip) · [Flip a bit in DOOM](#give-yourself-64-bullets) · [Write a program](#make-the-crt-print-42) · [How it works](#inside-the-machine)

![Blood Machine's engine hall, brass control panel and CRT](media/hall.jpg)

The Emonad Foundation · Mk. 06 · Windows x64

[Quick start](#quick-start) · [Controls](#controls) · [Cartridge guide](CARTRIDGES.md) · [Build and verify](#rebuild-and-verify) · [Checks and hashes](checks/Verified.txt)

## Quick start

Extract [BloodMachine.zip](https://github.com/LordEmonad/Blood-Machine/releases/download/mk-06/BloodMachine.zip) somewhere writable or [build from source](#rebuild-and-verify). Keep `assets/` and `doom/` beside **BloodMachine.exe**. You’ll need a desktop OpenGL driver with GLSL 1.20 support. Everything runs offline.

1. Open **BloodMachine.exe**. Watch the opening or press <kbd>Space</kbd> to skip it.
2. Press <kbd>T</kbd> for a tour. Press any key to return to the bridge.
3. Press <kbd>5</kbd> to play **Vault Run** on the CRT. Steer with the arrows and find the green gate. Press <kbd>2</kbd> to pull back.

## Give yourself 64 bullets

Press <kbd>F9</kbd> or open **Play DOOM.exe**. With no game files installed, the engine boots an original test range with five explosive targets. Three are in front of you. Turn around for the other two.

1. Wait for the pistol to rise. Tap <kbd>F</kbd> once to go from **50** bullets to **49**.
2. Press <kbd>F2</kbd> to pull back to the bridge. The eight brass drums read `00110001`.
3. Click **06**, the second drum from the left. The machine pauses. The drums now read `01110001`. That one bit is worth 64.
4. Press <kbd>Space</kbd> to resume, then <kbd>5</kbd> for the CRT. The pistol has **113 bullets**. Fire one and watch it drop to **112**.

The guest exposes the address of the bullet counter to the bridge. [Flipping a drum](source/state.blood) writes to the same byte the weapon code reads. [The trailer](source/trailer.blood) replays this sequence through the live machine. You can follow the [memory write and firing test](source/doom.blood) in the source or open <kbd>Tab</kbd> and route the drums to a CPU register instead.

**Play the campaign** by placing your own `DOOM1.WAD`, `DOOM.WAD` or `DOOM2.WAD` next to the executable before launch. The machine reads one IWAD, including its sound effects. The [single-player port](doom/PORT.md) omits networking, save games, patch WADs and in-game music. No DOOM IWAD is bundled.

<details>
<summary><strong>DOOM controls</strong></summary>

| While focused on the CRT | Action |
| --- | --- |
| W S / A D | Walk / turn. Arrows work too. |
| Q C / Shift | Strafe left and right / run |
| F or Ctrl / E | Fire / use doors and switches |
| 1 through 7 | Pick a weapon in the campaign |
| M / Esc / Enter | Automap / game menu / confirm |
| F2 / 5 | Return to the bridge / focus the CRT from the bridge |
| Space / Tab | Pause the machine / inspect guest registers and memory |
| F9 / G | Reboot DOOM / switch to Vault Run |

</details>

## Two ways to use the CRT

| BM-8 · Write a program | BM-32 · Play a cartridge |
| :--- | :--- |
| [![BM-8 workshop and CRT preview](media/workshop.jpg)](media/workshop.jpg) | [![BM-32 arcade cartridge running on the CRT](media/arcade.jpg)](media/arcade.jpg) |
| Press <kbd>F4</kbd> to edit a listing, then <kbd>F5</kbd> to assemble and run it. | Click the program name at the lower left of the bridge to change cartridges. |

## Make the CRT print 42

Press <kbd>F6</kbd> to open the terminal. Enter `NEW` and type these nine instructions into the editor.

```text
LDI 55
OUT 16
LDI 36
OUT 17
LDI 42
STA 0
OUT 23
OUT 24
HLT
```

Press <kbd>F5</kbd>. You should see **042**. The first four instructions position the cursor at (55, 36). `LDI 42` loads the accumulator and `STA 0` copies it into RAM. `OUT 23` draws three digits. `OUT 24` sends the completed frame to the CRT.

Change `LDI 42` to `LDI 99` and run it again. Press <kbd>F6</kbd> and enter `PEEK 0` to read the stored byte. Enter `SAVE 1` to keep the listing.

**Try an animation.** Enter `DEMO 1`, then `RUN`. Press <kbd>F4</kbd> to see how Orbit draws a moving square. Change the first `LDI 4` to `LDI 9` and run it again to make the square bigger.

### Workshop and terminal

<details>
<summary><strong>Commands, examples and save slots</strong></summary>

**F4** opens the editor and **F6** opens the terminal. Press the active shortcut again or use **Esc** to return to the machine. **F5** assembles and runs the current listing. The assembler checks the entire program before replacing the running image. Save existing ROM edits first.

The workshop accepts decimal operands from 0 to 255. Use one instruction per line. A label such as `LOOP:` marks the address of an instruction. Use `JMP LOOP` to return to it. Text after `;` is a comment. The ROM fits 256 instructions. Keep lines to 43 characters and the listing to 8,192 ASCII bytes.

| Command | What happens |
| --- | --- |
| `HELP`, `CLS`, `EXIT` | List commands, clear the terminal or return to the machine. |
| `NEW`, `EDIT` | Open a blank listing or return to the current one. |
| `DIR`, `SAVE 1`, `LOAD 1` | List the eight file slots, save a listing or read one. Choose a number from 1 to 8. |
| `DEMO 1` through `DEMO 8` | Load Orbit, Pulse, Oscilloscope, Fireflies, Bar code, Counter, Button test or Hello, in that order. |
| `RUN` | Assemble, clear RAM and start the program. |
| `RESET`, `STEP` | Rewind and pause the mounted program, then advance one instruction at a time. |
| `PEEK 0`, `POKE 0 42` | Read one byte of RAM or pause execution and write a byte. Use decimal addresses and values. |

**Ctrl+S** saves the current listing to the selected slot in `Programs/slot1.bm8src` through `Programs/slot8.bm8src`. If a slot already contains a listing, repeat the save within three seconds to replace it. A similar prompt protects unsaved edits when you load another listing. The [ROM inspector](#write-your-own-rom) saves a separate binary file.

</details>

## Arcade

| Program | What to try |
| --- | --- |
| Vault Run | W and S move forward and backward. A and D turn. Arrow keys also work. Find the green gate. |
| Bit Catch | Move the paddle with A and D or left and right. Each catch increases your score. The drops speed up. F retries after a miss. |
| Reactor | F launches the ball. Use A and D or left and right. Hit the edge of the paddle to change the bounce. Clear all 50 bricks. F retries. |
| Afterglow | Draw with the arrow keys. F lifts or drops the pen, C cycles ink colors, X clears the canvas. |
| Nova | Steer with W A S D or the arrows. Hold F to fire. Avoid the incoming ships. Press F to retry. |
| Coil | Steer with the arrows. Eat the flashing squares to grow. The edges wrap around. Avoid your own tail. Press F to retry. |
| Cartridge | Loads an optional raw BM-32 program from the working directory. See [Cartridge interface](CARTRIDGES.md). |

The six programs share one RV32IM image and select their entry by program ID. To run your own compiled program, follow the [BM-32 cartridge interface](CARTRIDGES.md).

## Controls

| Input | Action |
| --- | --- |
| 1 | Hall. W A S D fly, Q and E change altitude. Hold Shift for speed. |
| 2 | Bridge. Click a drum to flip its bit or right-click to examine it. |
| 3 | Bit close-up. Left and right select a drum, B flips it. |
| 4 | RAM wall. Point at a byte to read its address and value. Click to edit. |
| 5 | Focus the monitor. Click the screen from the bridge for the same view. |
| F4 / F6 | Open the workshop or terminal. Press the same shortcut again to close. |
| F5 / Ctrl+S | In the workshop, assemble and run or save a source listing. |
| F9 / G | Start DOOM or return to Vault Run. |
| F7 | Mute or restore audio. |
| F8 | Replay the opening. Space or click to skip. |
| T | Tour. Click or press a key to leave. |
| Drag, wheel | Look and zoom. Double-click empty space or press Home to recenter. |
| Space, Enter, R | Run or pause, step one instruction, reset and pause. The brass lever also steps. |
| + or - | Change the guest update rate or BM-8 clock. |
| Tab | Inspect or close. Opening the inspector pauses execution. |
| H, F1, Esc | Hide or show controls, open the guide, go back. Esc from the bridge exits. |

Press <kbd>T</kbd> for a 24-second camera tour. Use `BloodMachine.exe --no-intro` to skip the opening on startup. The hall is finite and free flight can pass through structures.

## Inside the machine

The brass drums show eight bits of live state. On the BM-8, those bits are the accumulator. On the BM-32, you can select the low byte of a register, the frame counter or DOOM's bullet count. The CPU executes instructions in software. The gears visualize its activity.

```text
BM-8 assembly ─► assembler ─► 256 instructions ─► BM-8  ─► 128 × 80
                                                ↕
                                           256 B RAM

Blood source ─► compiler ──► RV32IM cartridge ─► BM-32 ─► 320 × 200
                                                ↕
                                           16 MiB RAM
```

The bridge, RAM wall and CRT follow the selected computer. The BM-32 runs bare-metal RISC-V code. A guest can draw pixels directly or send drawing commands to the display controller. **Vault Run** casts its own rays with fixed-point arithmetic. **DOOM** runs a separate cartridge at a target of 35 game ticks per second. The host renders the hall independently.

<details>
<summary><strong>Inspect a register or edit RAM</strong></summary>

Press <kbd>Tab</kbd> to pause. Choose **Step CPU** to execute one instruction. Watch the program counter change. A single frame takes many instructions. Select any register to put its low byte on the drums. Register `x0` always reads zero. **Frame to drums** reconnects the frame counter and **Bullets** restores the DOOM connection.

**Data RAM** shows a page of 256 bytes. Jump to I/O, Video or Code, or move a page at a time. Close the inspector and press <kbd>4</kbd> to see the same page on the wall. Select a cell to edit it. If a change stops the guest, reset with <kbd>R</kbd> and resume with <kbd>Space</kbd>.

</details>

### What runs in Blood

The simulator, assembler, arcade programs, DOOM port, renderer, sound mixer, launcher, capture code and build tools all have Blood source. The [DOOM translation](doom/PORT.md) started from id Software's Linux DOOM 1.10 source. The build compiles that translation into RISC-V instructions. The host interprets them one at a time.

The toolchain uses Blood and LLVM. Windows provides the window system, system fonts and audio output. The shader backend generates GLSL from Blood expressions for the OpenGL driver.

| Feature | Source |
| --- | --- |
| RV32IM instruction decoder, memory and devices | [source/rv.blood](source/rv.blood) |
| Physical controls and live DOOM state | [source/bridge.blood](source/bridge.blood) and [source/doom.blood](source/doom.blood) |
| Guest game loop and memory access | [doom/guest/doom.blood](doom/guest/doom.blood) |
| BM-8 CPU, assembler and terminal | [cpu.blood](source/cpu.blood), [workshop.blood](source/workshop.blood) and [terminal.blood](source/terminal.blood) |
| Sound mixer and Windows output | [mix.blood](source/mix.blood) and [sound.blood](source/sound.blood) |
| Arcade cartridges | [cartridges/](cartridges/) |
| Lighting, CRT and driver output | [lighting.blood](source/lighting.blood), [phosphor.blood](source/phosphor.blood) and [shader.blood](source/shader.blood) |
| Opening, iris and logo texture | [opening.blood](source/opening.blood), [iris.blood](source/iris.blood) and [brand.blood](build/brand.blood) |
| Native launcher and input test | [launcher/main.blood](launcher/main.blood) and [source/queue.blood](source/queue.blood) |
| Compilation and verification | [build/](build/) and [checks/Verified.txt](checks/Verified.txt) |

## BM-8 reference

<details>
<summary><strong>Change one bit in a multiplication</strong></summary>

The BM-8 remains available from **Program**. Its display traces accumulator history until the program presents a custom screen. The RAM wall shows all 256 bytes.

1. Press **F1** or click **?**. Choose **Try the experiment**. The first instruction has loaded decimal 37 into register A. The drums read `00100101`.
2. Click the rightmost drum. The value becomes `00100100`, or 36.
3. Click **Run**. At the default 128 Hz the machine takes about 3.3 seconds to finish. Read **Product** at the bottom right.
4. Click **Replay** and leave it alone. Compare 1,512 with 1,554.

The second instruction stores A in RAM. The program adds that byte 42 times and propagates carry to the high byte. The drums show only A. The complete result occupies two bytes, low at address 00 and high at 01. Both runs execute 426 instructions. You can inspect the result with **Tab → Data RAM**.

**Other programs**

**Awakening** draws the title with 13 output instructions, then counts upward. **Multiply** runs the experiment. **Fibonacci** outputs terms through 233 and halts when the next sum overflows. **Bit sweep** rotates one set bit. **Counter** increments A and wraps at 256. **Light loom** drives the RAM wall.

</details>

### Write your own ROM

<details>
<summary><strong>Edit instructions with the brass controls</strong></summary>

Choose a BM-8 program such as **Bit sweep**, press R and then Tab. Choose **Program ROM**. Click a row, use the wheel or the up and down arrows to move one instruction, or Page Up and Page Down to jump 16. Use the upper minus and plus buttons to select an opcode. Use the lower pair, left and right arrows or individual bits to change the operand. The red line tracks the program counter. **Set PC** starts the next step on your selected instruction. **Reset + Run** clears RAM and begins at address 00.

For a first edit, choose **Bit sweep**, then reset and inspect row 00. Change its operand from `01` to `03` and choose **Reset + Run**. You will see a pair of lights moving together.

**Save ROM** replaces the one custom slot, `BloodMachine.bm8`, in the working directory. Back up this file for additional slots. Select **Program → Custom ROM** after launch to recall it. Save before closing. The ROM stores 256 opcode/operand pairs and excludes RAM, camera and clock state. RAM edits last until overwritten or reset.

</details>

<details>
<summary><strong>All 17 instructions and device ports</strong></summary>

The inspector uses hexadecimal addresses and bytes. The workshop uses decimal operands. A is the 8-bit accumulator. D denotes an operand, M[D] a RAM byte, and C the carry flag. Program and data addresses each wrap after FF.

| Hex | Mnemonic | Effect |
| --- | --- | --- |
| 00 | LDI | A ← D |
| 01 | LDA | A ← M[D] |
| 02 | STA | M[D] ← A |
| 03 | ADD | A ← A + M[D], set C on overflow |
| 04 | ADC | A ← A + M[D] + C, set C on overflow |
| 05 | SUB | A ← A − M[D], set C when no borrow is needed |
| 06 | ADI | A ← A + D, set C on overflow |
| 07–09 | XOR, AND, OR | Apply the named bit operation to A and D |
| 0A | JMP | Jump to D |
| 0B | JNZ | Jump to D when A is nonzero |
| 0C | JC | Jump to D when C is set |
| 0D | OUT | Write A to a character cell (00–0C), the output port (0D) or a device below |
| 0E | ROL | Rotate A left once, copy the old high bit to C |
| 0F | HLT | Halt until reset, replay or Set PC |
| 10 | IN | Read input port D into A |

The BM-8 display is 128 × 80 pixels. The CRT shows the front page while your program draws on the back page.

| Workshop (decimal) | Inspector (hex) | Device |
| --- | --- | --- |
| `IN 0` | 00 | Read the button mask in [the cartridge interface](CARTRIDGES.md). Return to the machine to send live button input. |
| `IN 1` | 01 | Convert the phase in A to a sine wave centered at 39 with amplitude 38. One cycle spans 256 steps. |
| `IN 2` | 02 | Get the next pseudorandom byte. |
| `OUT 16` to `OUT 19` | 10–13 | Set x, y, width and height, respectively. |
| `OUT 20`, `OUT 21` | 14, 15 | Fill the rectangle or the entire back page with intensity A. |
| `OUT 22`, `OUT 23` | 16, 17 | Draw an ASCII character or three decimal digits. |
| `OUT 24` | 18 | Copy the back page to the CRT. |
| `OUT 25` | 19 | Draw A as a row of eight pixels, high bit first. |
| `OUT 26` | 1A | Fade each pixel on the back page by A, stopping at black. |
| `OUT 31` | 1F | Trigger a sampled chime with playback speed set by A. |

</details>

## Rebuild and verify

On Windows x64, put **Blood 0.0.22** and **LLVM 20.1.3** on `PATH`. The required executables are `blood.exe`, `clang.exe`, `ld.lld.exe` and `llvm-objcopy.exe`. From the repository root in PowerShell, run

```powershell
cd build
blood run --release forge.main -- --proof
cd ..
.\BloodMachine.exe
```

If the checkout path contains spaces, use the following command from `build/` with a database path that contains no spaces.

```powershell
blood run --db "$env:TEMP\blood-machine-forge" --release forge.main -- --proof
```

[Forge](build/main.blood) stages fresh packages in a temporary directory and runs the host and guest unit tests. It builds the embedded arcade ROM, the DOOM cartridge and the EMO texture, then places **BloodMachine.exe** and **Play DOOM.exe** in the root. Set `BLOOD_EXE` to choose the compiler for child builds.

### What the checks cover

| Build option | Evidence |
| --- | --- |
| Omit `-- --proof` | Compile both machines and run the unit tests. |
| `--proof` | Also exercise the [workshop](source/workcheck.blood), keyboard input, saves, arcade programs, mixer, opening, rendering and test range. The range check flips bit 0 and requires the bullet count to go from 50 to 51 and back to 50. |
| `--episode` | Add a [replay](source/episode.blood) of 160 frames on each of nine maps with your own shareware v1.9 `DOOM1.WAD` in the root. |

[View the build log and output hashes](checks/Verified.txt). The episode replay compares the framebuffer, palette and game status against recorded checksums across 1,440 frames. Complete playthroughs and the retail campaigns remain unverified.

<details>
<summary><strong>Capture the opening or trailer</strong></summary>

Run these commands from the application directory. Repeating a capture replaces its previous output.

| Command | Output |
| --- | --- |
| `.\BloodMachine.exe --record-intro` | 432 frames plus `sound.pcm` in `.work/intro/` at 1920 × 1080 and 60 fps, about 3.6 GB. |
| `.\BloodMachine.exe --record-intro --doom` | 624 frames plus `sound.pcm` including gameplay in `.work/intro-doom/`, about 5.2 GB. |
| `.\BloodMachine.exe --trailer` | A 46-second sequence with separate raw video and sound. Supply your own IWAD and allow at least 23 GB of free space. |

Use `--storyboard` to save selected frames and a log of the ammo values without writing the full video. The trailer capture writes `.work/Reel.bgra` as bottom-up 1920 × 1080 BGRA video at 60 fps and `.work/Reel.pcm` as 48 kHz stereo signed 16-bit little-endian audio. Flip the frames vertically when encoding. The trailer score is separate from the game audio.

</details>

## Credits

- **Blood Machine** and the EMO mark · The Emonad Foundation. Built with [Blood](https://blood-lang.org/).
- **DOOM** · Original engine © 1993–1996 id Software, Inc. The [translated port](doom/PORT.md) is distributed under the [GNU GPL v2](doom/LICENSE.TXT). The included test range uses original level data and graphics.
- **Sound** · The Sound plugin generated the mechanical ambience, opening and effects in `assets/press.pcm`. The [mixer](source/mix.blood) combines these samples with game effects in stereo at 48 kHz.
- **Trailer music** · Edvard Grieg, “In the Hall of the Mountain King” from *Peer Gynt Suite No. 1*, Op. 46. [Public-domain recording by Musopen Symphony](https://commons.wikimedia.org/wiki/File:Grieg_-_Peer_Gynt_Suite_No._1,_Op._46_-_IV._In_the_Hall_of_the_Mountain_King_%28Musopen_Symphony%29.flac).
- **Toolchain** · [Third-party notices](notices/THIRD-PARTY-NOTICES.md), [Blood license](notices/blood-LICENSE.txt) and [Unicode license](notices/UNICODE-LICENSE.txt).
