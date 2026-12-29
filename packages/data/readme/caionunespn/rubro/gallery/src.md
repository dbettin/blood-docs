<h1 align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/caionunespn/rubro/main/site/src/public/brand/wordmark-dark.svg"><img src="https://raw.githubusercontent.com/caionunespn/rubro/main/site/src/public/brand/wordmark-light.svg" alt="Rubro" width="260"></picture></h1>

<p align="center">UI components for <a href="https://github.com/erkamyaman/blood-native">Blood Native</a>, copied into your app as source code you can edit.</p>

<p align="center">
<a href="https://www.npmjs.com/package/rubro"><img src="https://img.shields.io/npm/v/rubro?color=c4122f&label=npm" alt="npm"></a>
<a href="https://github.com/caionunespn/rubro/actions/workflows/test.yml"><img src="https://img.shields.io/github/actions/workflow/status/caionunespn/rubro/test.yml?branch=main&label=tests" alt="Tests"></a>
<a href="https://github.com/erkamyaman/blood-native"><img src="https://img.shields.io/badge/Blood%20Native-0.2.2%2B-c4122f" alt="Blood Native 0.2.2+"></a>
<a href="#license"><img src="https://img.shields.io/badge/license-MIT--0%20%2F%20MIT-555" alt="License: MIT-0, MIT"></a>
</p>

<p align="center"><a href="https://rubro-ui.pages.dev"><b>Documentation and demos</b></a> · <a href="https://rubro-ui.pages.dev/components/">Components</a> · <a href="CONTRIBUTING.md">Contributing</a> · <a href="LEIAME.md">Português</a></p>

<p align="center"><img src="https://raw.githubusercontent.com/caionunespn/rubro/main/.github/assets/banner.png" alt="Five phones with screens made with Rubro: a form, settings, a list with filters, a sheet and a profile" width="100%"></p>

## Installation

Run this in the folder of a Blood Native app:

```sh
npx rubro add card chip
```

```
added    src/ui/card.blood
added    src/ui/theme.blood
added    src/ui/chip.blood
```

The files become part of your app, which does not depend on a Rubro package.

> [!WARNING]
> Rubro is an early alpha. Blood is in pre-alpha and Blood Native is an early alpha, and changes in either can require changes in the components. Until Rubro 1.0, function names and parameters can change between minor versions. The changes are listed in the [changelog](CHANGELOG.md).

### Requirements

- An app with Blood Native 0.2.2 or later, and Blood 0.0.23
- Node 22.13 or later
- Git, only for `rubro diff`

On Windows, the tools of Blood Native 0.2.2 do not run. Support is in its `main` branch. Use WSL until the next release.

## Usage

Call the components from `draw`. They are in the namespace `app.rubro`, so `rubro.card` does not conflict with a `card` function in your app.

```blood
pub fn draw(s: State, mut v: native.View<Msg>) {
    rubro.chips(mut v, "genres") { v =>
        rubro.chip(mut v, "all", "All", s.genre is .All, .Pick(.All))
        rubro.chip(mut v, "soul", "Soul", s.genre is .Soul, .Pick(.Soul))
    }
    rubro.card_button(mut v, "tim", "Open Tim Maia", .Open) { v =>
        rubro.card_title(mut v, "title", "Tim Maia")
        rubro.card_text(mut v, "text", "12 songs")
    }
}
```

## Components

<table>
<tr>
<td width="50%" valign="top"><a href="https://rubro-ui.pages.dev/components/accordion/"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/caionunespn/rubro/main/.github/assets/accordion-dark.png"><img src="https://raw.githubusercontent.com/caionunespn/rubro/main/.github/assets/accordion-light.png" alt="The accordion component" width="100%"></picture></a><br><a href="https://rubro-ui.pages.dev/components/accordion/"><b>accordion</b></a><br>A title that shows or hides what is below it</td>
<td width="50%" valign="top"><a href="https://rubro-ui.pages.dev/components/avatar/"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/caionunespn/rubro/main/.github/assets/avatar-dark.png"><img src="https://raw.githubusercontent.com/caionunespn/rubro/main/.github/assets/avatar-light.png" alt="The avatar component" width="100%"></picture></a><br><a href="https://rubro-ui.pages.dev/components/avatar/"><b>avatar</b></a><br>A person's picture, with their initials as a fallback</td>
</tr>
<tr>
<td width="50%" valign="top"><a href="https://rubro-ui.pages.dev/components/badge/"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/caionunespn/rubro/main/.github/assets/badge-dark.png"><img src="https://raw.githubusercontent.com/caionunespn/rubro/main/.github/assets/badge-light.png" alt="The badge component" width="100%"></picture></a><br><a href="https://rubro-ui.pages.dev/components/badge/"><b>badge</b></a><br>A small label for a status or a count</td>
<td width="50%" valign="top"><a href="https://rubro-ui.pages.dev/components/banner/"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/caionunespn/rubro/main/.github/assets/banner-dark.png"><img src="https://raw.githubusercontent.com/caionunespn/rubro/main/.github/assets/banner-light.png" alt="The banner component" width="100%"></picture></a><br><a href="https://rubro-ui.pages.dev/components/banner/"><b>banner</b></a><br>A message that stays on the page</td>
</tr>
<tr>
<td width="50%" valign="top"><a href="https://rubro-ui.pages.dev/components/button/"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/caionunespn/rubro/main/.github/assets/button-dark.png"><img src="https://raw.githubusercontent.com/caionunespn/rubro/main/.github/assets/button-light.png" alt="The button component" width="100%"></picture></a><br><a href="https://rubro-ui.pages.dev/components/button/"><b>button</b></a><br>A button for primary, secondary and destructive actions</td>
<td width="50%" valign="top"><a href="https://rubro-ui.pages.dev/components/card/"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/caionunespn/rubro/main/.github/assets/card-dark.png"><img src="https://raw.githubusercontent.com/caionunespn/rubro/main/.github/assets/card-light.png" alt="The card component" width="100%"></picture></a><br><a href="https://rubro-ui.pages.dev/components/card/"><b>card</b></a><br>A box that groups related content and can be pressed</td>
</tr>
<tr>
<td width="50%" valign="top"><a href="https://rubro-ui.pages.dev/components/checkbox/"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/caionunespn/rubro/main/.github/assets/checkbox-dark.png"><img src="https://raw.githubusercontent.com/caionunespn/rubro/main/.github/assets/checkbox-light.png" alt="The checkbox component" width="100%"></picture></a><br><a href="https://rubro-ui.pages.dev/components/checkbox/"><b>checkbox</b></a><br>A box to check with a text next to it</td>
<td width="50%" valign="top"><a href="https://rubro-ui.pages.dev/components/chip/"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/caionunespn/rubro/main/.github/assets/chip-dark.png"><img src="https://raw.githubusercontent.com/caionunespn/rubro/main/.github/assets/chip-light.png" alt="The chip component" width="100%"></picture></a><br><a href="https://rubro-ui.pages.dev/components/chip/"><b>chip</b></a><br>A compact button for selecting an option, such as a filter</td>
</tr>
<tr>
<td width="50%" valign="top"><a href="https://rubro-ui.pages.dev/components/dialog/"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/caionunespn/rubro/main/.github/assets/dialog-dark.png"><img src="https://raw.githubusercontent.com/caionunespn/rubro/main/.github/assets/dialog-light.png" alt="The dialog component" width="100%"></picture></a><br><a href="https://rubro-ui.pages.dev/components/dialog/"><b>dialog</b></a><br>A question in the middle of the screen, such as before deleting</td>
<td width="50%" valign="top"><a href="https://rubro-ui.pages.dev/components/empty/"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/caionunespn/rubro/main/.github/assets/empty-dark.png"><img src="https://raw.githubusercontent.com/caionunespn/rubro/main/.github/assets/empty-light.png" alt="The empty component" width="100%"></picture></a><br><a href="https://rubro-ui.pages.dev/components/empty/"><b>empty</b></a><br>What a page shows when it has no content</td>
</tr>
<tr>
<td width="50%" valign="top"><a href="https://rubro-ui.pages.dev/components/field/"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/caionunespn/rubro/main/.github/assets/field-dark.png"><img src="https://raw.githubusercontent.com/caionunespn/rubro/main/.github/assets/field-light.png" alt="The field component" width="100%"></picture></a><br><a href="https://rubro-ui.pages.dev/components/field/"><b>field</b></a><br>A text input with a label and a hint or error message</td>
<td width="50%" valign="top"><a href="https://rubro-ui.pages.dev/components/group/"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/caionunespn/rubro/main/.github/assets/group-dark.png"><img src="https://raw.githubusercontent.com/caionunespn/rubro/main/.github/assets/group-light.png" alt="The group component" width="100%"></picture></a><br><a href="https://rubro-ui.pages.dev/components/group/"><b>group</b></a><br>A box for the lines of a list, with a title</td>
</tr>
<tr>
<td width="50%" valign="top"><a href="https://rubro-ui.pages.dev/components/icon/"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/caionunespn/rubro/main/.github/assets/icon-dark.png"><img src="https://raw.githubusercontent.com/caionunespn/rubro/main/.github/assets/icon-light.png" alt="The icon component" width="100%"></picture></a><br><a href="https://rubro-ui.pages.dev/components/icon/"><b>icon</b></a><br>28 icons, and a button with only an icon</td>
<td width="50%" valign="top"><a href="https://rubro-ui.pages.dev/components/item/"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/caionunespn/rubro/main/.github/assets/item-dark.png"><img src="https://raw.githubusercontent.com/caionunespn/rubro/main/.github/assets/item-light.png" alt="The item component" width="100%"></picture></a><br><a href="https://rubro-ui.pages.dev/components/item/"><b>item</b></a><br>A list row that opens a page, shows a value or turns a setting on or off</td>
</tr>
<tr>
<td width="50%" valign="top"><a href="https://rubro-ui.pages.dev/components/progress/"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/caionunespn/rubro/main/.github/assets/progress-dark.png"><img src="https://raw.githubusercontent.com/caionunespn/rubro/main/.github/assets/progress-light.png" alt="The progress component" width="100%"></picture></a><br><a href="https://rubro-ui.pages.dev/components/progress/"><b>progress</b></a><br>A bar that shows how much of a task is complete</td>
<td width="50%" valign="top"><a href="https://rubro-ui.pages.dev/components/radio/"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/caionunespn/rubro/main/.github/assets/radio-dark.png"><img src="https://raw.githubusercontent.com/caionunespn/rubro/main/.github/assets/radio-light.png" alt="The radio component" width="100%"></picture></a><br><a href="https://rubro-ui.pages.dev/components/radio/"><b>radio</b></a><br>A list to choose exactly one option</td>
</tr>
<tr>
<td width="50%" valign="top"><a href="https://rubro-ui.pages.dev/components/search/"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/caionunespn/rubro/main/.github/assets/search-dark.png"><img src="https://raw.githubusercontent.com/caionunespn/rubro/main/.github/assets/search-light.png" alt="The search component" width="100%"></picture></a><br><a href="https://rubro-ui.pages.dev/components/search/"><b>search</b></a><br>A text input to search or filter a list</td>
<td width="50%" valign="top"><a href="https://rubro-ui.pages.dev/components/select/"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/caionunespn/rubro/main/.github/assets/select-dark.png"><img src="https://raw.githubusercontent.com/caionunespn/rubro/main/.github/assets/select-light.png" alt="The select component" width="100%"></picture></a><br><a href="https://rubro-ui.pages.dev/components/select/"><b>select</b></a><br>A field that opens a list of options</td>
</tr>
<tr>
<td width="50%" valign="top"><a href="https://rubro-ui.pages.dev/components/sheet/"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/caionunespn/rubro/main/.github/assets/sheet-dark.png"><img src="https://raw.githubusercontent.com/caionunespn/rubro/main/.github/assets/sheet-light.png" alt="The sheet component" width="100%"></picture></a><br><a href="https://rubro-ui.pages.dev/components/sheet/"><b>sheet</b></a><br>A panel that opens from the bottom of the screen</td>
<td width="50%" valign="top"><a href="https://rubro-ui.pages.dev/components/skeleton/"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/caionunespn/rubro/main/.github/assets/skeleton-dark.png"><img src="https://raw.githubusercontent.com/caionunespn/rubro/main/.github/assets/skeleton-light.png" alt="The skeleton component" width="100%"></picture></a><br><a href="https://rubro-ui.pages.dev/components/skeleton/"><b>skeleton</b></a><br>A placeholder for content that is loading</td>
</tr>
<tr>
<td width="50%" valign="top"><a href="https://rubro-ui.pages.dev/components/stepper/"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/caionunespn/rubro/main/.github/assets/stepper-dark.png"><img src="https://raw.githubusercontent.com/caionunespn/rubro/main/.github/assets/stepper-light.png" alt="The stepper component" width="100%"></picture></a><br><a href="https://rubro-ui.pages.dev/components/stepper/"><b>stepper</b></a><br>A small number to change one by one</td>
<td width="50%" valign="top"><a href="https://rubro-ui.pages.dev/components/tabs/"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/caionunespn/rubro/main/.github/assets/tabs-dark.png"><img src="https://raw.githubusercontent.com/caionunespn/rubro/main/.github/assets/tabs-light.png" alt="The tabs component" width="100%"></picture></a><br><a href="https://rubro-ui.pages.dev/components/tabs/"><b>tabs</b></a><br>Tabs to change between views of the same content</td>
</tr>
<tr>
<td width="50%" valign="top"><a href="https://rubro-ui.pages.dev/components/toast/"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/caionunespn/rubro/main/.github/assets/toast-dark.png"><img src="https://raw.githubusercontent.com/caionunespn/rubro/main/.github/assets/toast-light.png" alt="The toast component" width="100%"></picture></a><br><a href="https://rubro-ui.pages.dev/components/toast/"><b>toast</b></a><br>A short message that closes after a few seconds</td>
</tr>
</table>

All components share the colors in `theme`, in light and dark mode. `badge` and `banner` take the colors of a status from `tone`.

## Theming

Every component uses the colors in `src/ui/theme.blood`, which is copied with the first component you add. Change `accent` to set the main color. The file has separate values for light and dark mode.

## Commands

| Command | Description |
| --- | --- |
| `rubro add <name...>` | Copies components and the files they need, and updates the ones you have not edited |
| `rubro add <name...> --force` | Also replaces the components you name if you edited them |
| `rubro diff [name...]` | Shows the differences between your files and this version of Rubro |
| `rubro list` | Lists all components |

Pass `--project <folder>` to use an app in another folder.

## Updating

Updating Rubro does not change the files in your app. A new version of Blood or Blood Native can stop a component you copied from compiling.

Run `npx rubro@latest diff` to compare your files with the latest version, and copy the changes you want. `npx rubro@latest add <name>` updates a component you have not edited, and stops if you did.

## Platform support

Rubro is tested with the released version of Blood Native and with its `main` branch. If a component does not compile with one of them, open an issue.

The components were tested in Chrome, on an Android emulator and on an Android phone. They have not been tested on an iPhone. The components that are new in 0.1.5 were tested in Chrome and on the phone, not on the emulator.

## Contributing

`npm run new rating` creates a component and its test. See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

The components are [MIT-0](gallery/src/ui/LICENSE): use them without attribution. The command, the site and the gallery app are [MIT](LICENSE).
