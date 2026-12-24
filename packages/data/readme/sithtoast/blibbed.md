# Blibbed

Doom in Blood: the Doom engine, ported from C to [Blood](https://github.com/anomalyco/blood) one stage at a time. It plays Doom, Doom II and Final Doom from your own copy of the games. No game data is included.

The name is blood and gibbed. Until version 0.18.0 it was called Doom Blood.

## Play

```sh
tools/build
./blibbed
```

For Windows, run `tools/build-windows` in WSL. It makes a folder, `src\blibbed\app` in your Windows home, with `blibbed.exe`, which needs no other files. The top of the script says what has to be installed.

On Linux it needs an X11 desktop, or a Wayland one with Xwayland, as nearly all have, and PulseAudio or PipeWire for sound. It uses no libraries but the C library.

It finds the games you have from Steam, on Windows and on Linux (also Steam from Flatpak or Snap, and other library folders), and lets you pick one. `./blibbed --help` lists the options, and `--list` the WADs it finds.

### Pick a game and add-ons

If there's something to choose, a picker opens first: games on the left, and add-ons for the chosen game on the right. It starts on what you picked last time, so Enter is enough to play that again.

| Key | Does |
|---|---|
| Up, Down | move |
| Left, Right, Tab | go to the games or the add-ons |
| Space | add an add-on, or take it off |
| Enter | play |
| C | turn Crispy mode (below) on or off |
| R | look for WADs again |
| Esc | quit |

The mouse works too. The numbers beside the add-ons are the order they load in: where two change the same thing, the later one wins.

To pick another while you play, choose Quit Game (or press F10) and then C. Esc in the picker goes back to the game you were in. It ends when another starts, so save it first.

Put WADs of your own, in folders or not, in `~/.local/share/blibbed/wads`, or `%APPDATA%\Blibbed\wads` on Windows. It also looks in `DOOMWADDIR` and `DOOMWADPATH`, which other Doom programs use, and where Linux distributions put games such as Freedoom.

To go past the picker, give the WADs: `--wad FILE` (or the variable `DOOM2_WAD`) for the game and `--add FILE` for each add-on.

Add-ons for the original Doom and Doom II work: levels, pictures, sprites, floors, sounds and music. If one has no first level, New Game starts at the first it has. Those that need a newer engine, such as Legacy of Rust and Sigil, are shown dimmed. Not every such add-on says so. One that the game can't play stops it with a message.

### Keys and mouse

| Key | Does |
|---|---|
| Arrows | move and turn |
| Ctrl | fire |
| Space | open doors, use switches |
| Shift | run |
| `,` and `.`, or Alt with the arrows | strafe |
| 1-7 | choose a weapon |
| Tab | map |
| Esc | menu |
| Alt+Enter | full screen |
| Alt+C | Crispy mode, or back |

| Mouse | Does |
|---|---|
| Move | turn, and walk forward and back |
| Left button | fire |
| Right button | strafe while held; double-click to open doors and use switches |
| Middle button | walk forward |
| Wheel | next and last weapon |

The game keeps the pointer while you play and lets go of it in the menu, when paused and between levels. The menu works by keyboard. If you'd rather the mouse only turned, set `mouse_walk` to `false` in `settings.json` (below) while the game is closed. If there is no such file yet, `{"mouse_walk": false}` is enough.

Windows doesn't let a Linux window keep the pointer, so on Windows the Windows version is the one to play. The Linux version under WSL follows the pointer, and goes on turning while it's at or past the left or right edge. Play in full screen there, or clicks outside the window go to whatever is under them.

On the map, `=` and `-` zoom, 0 shows the whole level, F stops it following you so the arrows move it, G shows a grid, M marks the middle and C clears the marks.

Esc, then Options and Sound Volume, sets the volume of sounds and music.

Saved games are in `~/.local/share/blibbed`, or in `%APPDATA%\Blibbed` on Windows. Those of games other than Doom II, or with add-on levels, are in a folder each below that, in `games`. Next to them is `settings.json`, which keeps what you choose in the menu (volumes, messages, detail, screen size, mouse speed), the brightness you set with F11, and Crispy mode. Delete it to go back to the usual settings. A folder from before 0.18.0, `doom-blood` or `Doom Blood`, gets the new name, with everything in it, the first time you play.

### Crispy mode

Blibbed looks and moves as Doom did in 1994, unless you turn Crispy mode on, with Alt+C while you play, C in the picker, or `--crispy`. It's named after [Crispy Doom](https://github.com/fabiangreffrath/crispy-doom), which does the same and more. It's kept for next time.

- The level is drawn at 640 by 400 instead of 320 by 200. The menus, the status bar, the messages and the map stay as they are.
- Everything moves smoothly between the 35 steps a second that the game takes, with as many frames as your display shows.

It changes only what you see: the rules, demos and saved games are the same. To have just one of the two, set `crispy_smooth` or `crispy_sharp` to `false` in `settings.json` while the game is closed.

## Stages

1. **Done:** Blood finds the WAD, runs the main loop and translates the keys.
2. **Done:** move the engine to Blood, checking each piece against the C version.
   - [x] Fixed-point maths (`src/fixed.blood`)
   - [x] WAD files and lumps (`src/wad.blood`)
   - [x] Renderer (`src/view.blood` and the files it names)
   - [x] Game logic: monsters, weapons, doors, damage, saved games and the rest of the rules (`src/play/`)
   - [x] Settings (`src/settings.blood`)
   - [x] Menus, status bar and cheats (`src/menu.blood`, `src/bar.blood`, `src/cheats.blood`)
   - [x] Map and messages (`src/map.blood`, `src/messages.blood`, `src/names.blood`)
   - [x] The screens between levels and the endings (`src/scores.blood`, `src/ending.blood`, `src/stories.blood`)
   - [x] The melt from one screen to the next, the drawing of each frame, the title screen, demos and start-up (`src/melt.blood`, `src/display.blood`, `src/title.blood`, `src/demos.blood`, `src/start.blood`)
   - [x] The game itself: new games, input, loading and saving, and the loop that runs the tics (`src/game.blood`, `src/input.blood`, `src/play/rebirth.blood`, `src/loop.blood`)
   - [x] Memory, drawing pictures on the screen, the tables of monsters, weapons, sounds and angles, and the clock, options, files and quitting (`src/zone.blood`, `src/patches.blood`, `src/video.blood`, `src/play/states.blood`, `src/play/kinds.blood`, `src/sound/names.blood`, `src/angles.blood`, `src/clock.blood`, `src/options.blood`, `src/files.blood`, `src/leaving.blood`)
   - [x] The variables and structures that the pieces share, what joins the pieces, and the scripted runs that test it all (`src/play/layout.blood`, `src/links.blood`, `src/memory.blood`, `src/events.blood`, `src/replay.blood`, `src/tour.blood`)
3. **Done:** sound and music, all in Blood (`src/sound/`): the mixer, the music player, and a copy of the FM chip in a Sound Blaster, so the music sounds as it did in 1994.
4. **Done:** a Windows version (`tools/build-windows`).
5. **Done:** the window, the keys, the mouse and the speakers, in place of SDL2 (`src/host/`). There is no C left in this repository. On Linux it speaks to the X server and the sound server itself, and on Windows it calls the functions that come with Windows.

## Check a change

```sh
tools/env blood test
tools/compare
```

`tools/compare` plays the same input through this tree and through an earlier version, and compares every frame (the picture, and the state of every monster, door, player and so on), every sound that starts, changes or stops, and everything it prints. The earlier version is the tag `c-data`, the last with the variables and structures that the pieces share, and what joins the pieces, in C. `tools/compare c-core` uses the last with memory, drawing, the tables of monsters and what talks to the system in C, `c-game` the last with new games, input, loading, saving and the loop in C, `c-screens` the last with the sound rules, menus, status bar, map, messages, scores and endings in C, and `c-logic` the last with the game logic in C. Those differ in the runs that need something they lack, such as the mouse or sound. It uses the demos in each game WAD you have, plus scripted runs that save and load, go through every view size and detail, and play four players at once. Some open every menu, answer every question, name saved games and type the cheats, or press those keys at random. Others move, zoom and mark the map, open it on every level, and have four players talk to each other. Others finish level after level with made-up scores, and sit through every ending. Others hold keys, move the mouse and click at random while the clock jumps, or have players die and come back where their starts are taken, turned or missing. Others leave the title screen alone until it comes round again, open menus while one screen melts into another, record demos, play demos from other versions, and start the game with each of the original's options. Others run it short of memory, spoil pictures in a WAD, and go past the limits that the original broke. For some of these it also makes other games' WADs, such as the shareware and three-episode versions of Doom, by hiding or adding names in a copy, which it deletes afterwards. In others, `src/tour.blood` sets off every kind of switch, monster, item and weapon. Saved games and recorded demos must match too, and in two of the runs, everything the speakers would play. Replays use a clock that only moves with the game, so they are exact and run faster than real time. They play nothing aloud.

`tools/compare-crispy` plays every level and demo with Crispy mode and without, and compares the state of the game and its sounds.

`tools/compare windows EXE` plays the same games through the Windows program and this tree's Linux one. Run it straight after `tools/build-windows`.

The FM chip and the music player were also checked against their C originals, outside this repository: four minutes of each of the 137 songs in Doom, Doom II, TNT and Plutonia, with volume changes and pauses, came out the same to the last sample.

## Versions

`./blibbed --version` shows the version and build, such as `0.20.0 (build 31, 1a2b3c4)`. The build is the number of commits, then the commit; a `+` means there were changes since. [CHANGELOG.md](CHANGELOG.md) lists what's in each version, and each is tagged, as in `v0.20.0`.

## Layout

- `src/`: the Blood program, with the game's rules in `src/play/` and its sound in `src/sound/`. For tests, `src/replay.blood` runs scripted keys and saves or hashes frames and records sound, and `src/tour.blood` sets things off.
- `src/finder.blood` finds the WADs, and `src/picker.blood` shows the picker, with the letters in `src/letters.blood`. `src/change.blood` goes from one game to another.
- `src/crispy.blood`: Crispy mode, which draws the level on a finer picture of its own, and works out where things are between the steps.
- `src/host/`: what it asks of the system. `window.blood` is the window, with `x11.blood` for Linux and `windows.blood` for Windows; `speakers.blood` is the sound for both; `system.blood` has the clock, printing, and the one block of memory that holds the game's variables, as Blood has none outside functions; `calls.blood` lists the system's functions.
- `tools/build`: builds the game
- `tools/build-windows`: tests and builds the Windows version, from WSL
- `tools/layout`: writes `src/play/layout.blood`, which says where each variable and each part of a structure is in that memory, and `src/links.blood`, through which one part of the game asks another to do something. Its lists say what there is.
- `tools/env`: runs a command with the Clang that Blood needs

## Changes to the engine

The engine is [doomgeneric](https://github.com/ozkl/doomgeneric) at `e257a095`. The changes were made on 2026-12-23 and 2026-12-24, and everything in it is now Blood or gone. `m_fixed.c`, `w_wad.c`, `w_file.c`, `w_file_stdc.c`, the renderer (`r_*.c`), `m_random.c`, the game logic (`p_*.c`), sound (`s_sound.c`, `i_sound.c`), the menus (`m_menu.c`), the status bar (`st_stuff.c`, `st_lib.c`), the map (`am_map.c`), the messages (`hu_stuff.c`, `hu_lib.c`), the cheats (`m_cheat.c`), the screens between levels (`wi_stuff.c`), the endings (`f_finale.c`), the melt (`f_wipe.c`), start-up and the title screen (`d_main.c`, `d_iwad.c`, `d_net.c`, `w_main.c`, `doomgeneric.c`), the game itself with its demos and keys (`g_game.c`, `m_controls.c`) the loop that runs it (`d_loop.c`), memory (`z_zone.c`), drawing pictures (`v_video.c`), the screen, clock, keys and quitting (`i_video.c`, `i_timer.c`, `i_input.c`, `d_event.c`, `i_system.c`), options and files (`m_argv.c`, `m_misc.c`), the tables (`info.c`, `sounds.c`, `d_items.c`, `tables.c`), and the variables and structures (`doomstat.c` and the headers) are now Blood. So are the settings, in place of `m_config.c` and the code in other files that fed it. `dstrings.c` is gone, as its words are in `src/menu.blood`. `mus2mid.c`, `memio.c`, `d_mode.c`, `i_endoom.c`, `statdump.c`, `w_checksum.c`, `sha1.c`, `i_joystick.c`, `i_cdmus.c`, `i_scale.c`, `m_bbox.c`, `dummy.c`, the network's headers (`net_*.h`) and others that nothing includes are gone, as nothing uses them. `doomdef.c` was empty. The tags in Git show each step. What works differently from doomgeneric:

- `i_system.c`, before it became `src/leaving.blood`: choosing Quit ends the program.
- `i_system.c`, too: an error while quitting ends the program instead of repeating forever.
- `i_system.c`, too: on Windows, an error shows in a box only if there is no console to print it in.
- `d_main.c`, before it became `src/start.blood`: a demo's name is kept, so the game no longer crashes when the demo ends.
- `i_video.c`, before it became `src/video.blood`: the screen starts black instead of with whatever was in memory. The option `-gfxmode` is gone, as its only other choice garbled the window. `-scaling` takes 1 or 2 and stops at anything else, instead of writing past the end of the window's picture.
- `w_wad.c`, before it became `src/wad.blood`: the option `-merge`, which `--add` and the picker use, puts an add-on's sprites and floors among the game's. `-file` works as it did.
- `m_menu.c`, too: with those add-ons, New Game starts at the first level they have in the episode. The question about quitting also offers another game.
- `v_video.c`, before it became `src/patches.blood`: pictures for wide screens, as in Steam's newer versions of the games, show their middle instead of stopping the game.
- `z_zone.c`, before it became `src/zone.blood`: a gap of zeros after each block, so textures that read past their end don't flicker.
- `r_data.c`, before it became `src/textures.blood`: holes in a texture are cleared, for the same reason.
- `p_saveg.c`, before it became `src/play/saves.blood`: saved games hold no memory addresses.
- `z_zone.c`, too: memory for a level's moving parts starts as zeros, so runs can be compared. `-mb` takes 1 to 2047.
- `info.c`, before it became `src/play/states.blood` and `src/play/kinds.blood`: what each state does is a number that `src/play/actions.blood` knows, not a function.
- `p_enemy.c`, before it became `src/play/monsters.blood`: the last boss of Doom II no longer crashes on a map with nowhere to send its monsters.
- `i_timer.c`, before it became `src/clock.blood`: quitting waits for the last sound, as in the original. The clock no longer starts again from 0 after 34 hours.
- `s_sound.c`, before it became `src/sound/sounds.blood`: the number of sounds at once isn't a setting. It is always eight, as in the original.
- `i_input.c` and `g_game.c`, before they became Blood: the mouse works, one event for each tic, with none of its movement lost. `src/mouse.blood` makes the events.
- `m_menu.c`, before it became `src/menu.blood`: the mouse doesn't work the menu. The Blood menu also has no joystick, no choice of keys and no mode for testing the controls, as nothing here could turn those on.
- `wi_stuff.c`, before it became `src/scores.blood`: nothing frees the pictures of the screens between levels, as each one is loaded when it's drawn.
- `g_game.c`, before its demos became `src/demos.blood`: a demo that is cut short ends there, and a lump too short to be a demo is refused, instead of reading on through memory. Recorded demos say 1 for the options `-respawn`, `-fast` and `-nomonsters`, not where those were on the command line.
- `d_main.c`: `-loadgame` stops with a message if there is no such saved game, instead of crashing. `-testcontrols`, `-devparm` and `-statdump` are gone, as they did nothing here, and so are searching for a WAD, which `src/main.blood` does, and what a demo needed to be longer than the original allowed, as nothing could turn that on.
- `v_video.c`, before it became `src/patches.blood`: the box for testing the mouse is gone with `-testcontrols`, and so is what drew for other games.
- `i_system.c`, `i_video.c`, too: the banners and the window's name are in `src/start.blood`.
- `m_controls.c`, before it became part of `src/input.blood`: the mouse wheel changes weapons, and fire, use and strafe have their original keys again.
- `g_game.c`, before it became `src/game.blood`: joysticks, keys for the next and last weapon, and taking pictures of the screen are gone, as nothing here could start them. So is checking that computers in a network game agree, as nothing here connects any. A deathmatch where one of the first players is missing no longer crashes as it starts.
- The renderer, `d_loop.c` and `f_wipe.c`, too: Crispy mode, when it's on, draws the level twice as fine, and frames between the steps of the game. More walls, floors and sprites can show at once then.
- `d_loop.c`, before it became `src/loop.blood`: keeping several computers in step is gone, for the same reason. The game no longer freezes after 17 hours, when the C ran out of room to count the time.

## Licence

GPL-2.0, like the Doom source it comes from. See [LICENSE](LICENSE).

- `src/sound/music.blood` follows `i_oplmusic.c` from [Chocolate Doom](https://github.com/chocolate-doom/chocolate-doom) by Simon Howard and others, GPL-2.0 or later.
- The letters of the picker, in `src/letters.blood`, are from font8x8 by Daniel Hepper and Marcel Sondaar, which is in the public domain.
- `src/sound/opl.blood` follows [Nuked OPL3](https://github.com/nukeykt/Nuked-OPL3) 1.8 by Nuke.YKT, LGPL-2.1 or later.
