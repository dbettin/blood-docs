# Ichor

A design system for native desktop apps written in [Blood](https://blood-lang.org/). It has 221 parts,
from a button to a whole app, one look in dark and light, and a public surface that an app cannot
drift from: a colour, a size or a spring of your own does not compile.

![A review of a change, with a comment under a line](docs/images/review.png)

> **Early.** Blood is pre-alpha, and Ichor is pinned to Blood 0.0.19. It is built and tested on macOS.
> The blur behind glass exists only there; elsewhere panels are solid.

## See it

You need [Blood](https://blood-lang.org/) 0.0.19.

```bash
git clone https://github.com/flazouh/ichor && cd ichor
```

```bash
(cd gallery && blood build -o ../ichor-gallery) && ./ichor-gallery
```

The gallery has a page for every part: the part to try, each of its states with a name, when to use
it and when not, its keys, and the call that draws it. Cmd+K goes to any page.

![The page of the button, with its six states](docs/images/page.png)

## Use it

Let your app use the engine that Ichor draws with, in its `package.blood`:

```blood
    ffi: Ffi { symbols: [] }
    grants: [
        Grant { via: ["ichor", "ui"], allow_ffi: true, allow_callbacks: ["blood_ui_live_relayout_cb"] }
        Grant { via: ["ichor", "ui.app"], allow_ffi: true }
    ]
```

Then add the package:

```bash
blood pkg add github:flazouh/ichor@v0.4.0 --path ichor --allow-ffi
```

An app holds its state, says how each page looks and answers messages. This is all of
[examples/plans](examples/plans/plans.blood):

```blood
const PLANS: [str; 3] = ["Free", "Team", "Company"]

struct State { plan: u64 = 0, saved: bool = false }

@derive(Eq)
enum Msg { Plan(u64), Save }

impl ichor.App<Msg> for State {
    fn draw(s: State, mut v: ichor.Page<Msg>) {
        ichor.scroll(mut v, "page") { mut v =>
            ichor.text(mut v, "title", "Plan", .Title, .Semibold)
            ichor.card(mut v, "plan", .Lg) { mut v =>
                ichor.radio_group(mut v, "plans", PLANS, .Some(s.plan), { i => .Plan(i) })
                ichor.button(mut v, "save", if s.saved { "Saved" } else { "Save" }, .Some(.Check), ichor.ButtonSpec { kind: .Primary }, .Save)
            }
        }
    }

    fn on(mut s: State, msg: Msg, mut _cmds: ichor.Cmds<Msg>) {
        match msg {
            .Plan(i) => { s.plan = i; s.saved = false }
            .Save => s.saved = true
        }
    }

    fn writings(mut _s: State, _each: |mut ichor.Writing| -> ()) {}
}

pub fn main() -> u8 { provide { ui.WindowHost, ichor.System } { ichor.run<State, Msg>("Plans", State {}) } }
```

It is dark or light with the system. To let someone choose, keep an `ichor.Theme` in the state and add
`fn theme(s: State) -> ichor.Theme { s.theme }`.

A part with state of its own keeps it in a value you own, such as `Popup`, `Cal`, `Grid` or `Writing`.
It sends you an event, and you hand that to the value's `apply`.
[gallery/demos.blood](gallery/demos.blood) shows every one wired up.

## What is in it

| Family | Parts |
|---|---|
| Actions and choices | button, status control, toolbar, checkbox, radio group, choice card, switch, slider, tile grid |
| Text fields | input, text area, selectable text, touch selection, search, secret, number, copy field, groups of fields |
| Pickers and menus | select, combobox, autocomplete, calendar, date and colour pickers, dropdown, context menu, menu bar, the system's own menus, command menu |
| Surfaces | card, sheet, dialog, popover, hover card, tooltip, accordion, news, changelog |
| Navigation | sidebar, tabs, breadcrumb, table of contents, steps, pagination, carousel |
| Windows | several windows, one over other apps, title bar, status bar, panes, dock, window border, live region, inspector |
| Content | table, data table, long list, formatted text, code, code editor, avatar, badge, tag |
| Charts | columns, lines, areas, shares, amounts by name, prices, strengths, flows |
| Feedback | banner, toast, progress, skeleton, empty state, tip |
| Assistant | conversation, message scroller, answer, thinking, tool calls, composer, questions, permission, limits, terminal, browser |
| Sessions | session list, card and view, app rail, details, agents, tasks and their board |
| Code review | file tree, diff, review thread, pull request, checks, merge box, conflicts |
| Settings | settings view, accounts, passkeys, connectors, machines, themes, shortcuts, licence |
| Dictation | overlay, player, transcript, meetings, words, first run |
| Whole views | setup window, first run, recent projects, open a project, session view, full app |

[docs/architecture.md](docs/architecture.md) says where each one lives.

## Why an app cannot drift

1. **It does not compile.** No public function takes a number for a distance, a colour, a font, a
   spring or a style. `tools/lock.py` tries 22 ways out, and each has to be refused.
2. **It is scanned.** Blood lets a package name what its dependencies use, so an app can still spell
   the engine's own names. Run `python3 tools/drift.py app path/to/app` in its CI.
3. **It is measured.** `Rig.strays` reads a page as drawn and lists every gap, corner, type size and
   colour that is not a token. The gallery's tests run it on every page, in both themes.

What stays open: what an app says, which part it picks for a job, and how it orders them.

## More

- [Foundations](docs/foundations.md): the closed sets of spacing, type, colour, motion and icons, and
  the rules that hold everywhere
- [Architecture](docs/architecture.md): the folders, the layers and how a part is made
- [Checklist](docs/checklist.md): what each part does, against Fluid Functionalism
- [Contributing](CONTRIBUTING.md)

## Credit

The rules and much of the behaviour follow [Fluid Functionalism](https://www.fluidfunctionalism.com/)
by Micka Touillaud (MIT). The code is written from scratch in Blood. The palette, glass, sky, motion
and agent mark come from Glaze, a design system for desktop apps (Apache 2.0). The icons are from
[Hugeicons](https://hugeicons.com/)' free set (MIT). The marks of languages and frameworks are drawn for Ichor. The logos of services belong to their owners. [NOTICE](NOTICE) has the details.

## Licence

[Apache 2.0](LICENSE)
