# nldate

Finds dates and times written in ordinary English or Spanish, for the
[Blood](https://github.com/anomalyco/blood) programming language.

```
next friday at 3pm              2027-01-08T15:00:00
friday from 9 to 5              2027-01-01T09:00:00 to 2027-01-01T17:00:00
2 days after march 3            2027-03-05
hace una hora y media           2026-12-30T08:45:00
el viernes a las 5 de la tarde  2027-01-01T17:00:00
fin de mes                      2026-12-31
```

Those answers are for Wednesday 2026-12-30 at 10:15. You pass the current time yourself, so the
package needs no capabilities and the same input always gives the same output.

> [!WARNING]
> This package is experimental, and Blood is pre-alpha. Only Blood 0.0.26 is supported. Show people the
> date you understood before you act on it.

## Install

```sh
blood pkg add github:JellyPork/blood-nldate@v0.1.0 --path nldate
blood pkg lock
```

## Use

```blood
fn when_is(text: str, now: std.time.DateTime) -> Option<nldate.When> {
    let found = nldate.find(text, now, .{ lang: .Es })?
    .Some(found.from)
}
```

`find` returns the first date in a text and `find_all` returns all of them. A `Match` has:

- `start` and `end`, the bytes of the text that the date took, without words like "on" or "el";
- `from`, a `When`;
- `to`, the end of a range, if there was one.

A `When` has a `date`, a `time` if the text gave one, and a `grain` that says how much it gave. "Next
month" is the first of that month with grain `Month`. "In the evening" has a time, but its grain
`DayPart` says that the hour is a guess. `offset` is set only for ISO 8601 offsets, "UTC" and "GMT".

Options:

| Option | Values |
|---|---|
| `lang` | `.En` (default) or `.Es` |
| `near` | `.Future` (default) or `.Past`: where to look for "friday" or "march 3" |
| `order` | `.MonthDay` or `.DayMonth` for `3/4/2027`. By default it follows the language. `3.4.2027` always has the day first |

The example program reads text from its arguments or standard input:

```sh
blood build nldate_cli.main -o nldate-cli
./nldate-cli --es 2026-12-30T10:15:00 "nos vemos pasado mañana a las 6 de la tarde"
```

## How it decides

- "Friday" is the next one, or today if today is friday. "Friday at 9", said on a friday at 10, is a
  week away.
- "Next friday" is the friday of next week. "El próximo viernes" and "el viernes que viene" are the
  first friday after today, as most Spanish speakers mean it.
- "At 3" is 03:00. Nothing in the text says that it's the afternoon, so ask if that matters.
- Morning is 06:00, afternoon 15:00, evening 20:00 and night 22:00, the same as in chrono-node.
- "Friday at midnight" is the end of friday.
- Weeks start on monday.
- "Sat", "sun", "may" and "3/4" also mean other things, so they need a word like "on" before them or a
  time after them.

- "Monday to friday from 9 to 5" gives the days without the hours, because the hours belong to each day.

It doesn't read repeated dates ("every monday"), holidays by name, time zones by name or city, or a mix of both
languages in one text.

## Tests

`oracle/compare.mjs` compares the English side with
[chrono-node](https://github.com/wanasit/chrono) 2.10.3 on generated phrases. In 60,000 of them, 59,768
gave the same text and date. The other 232 were about a day that is today: nldate answers today, and
chrono-node answers a week or a year from now. The generator only covers forms that both packages mean
to support.

I found no equally good reference for Spanish. Its tests are a list of phrases whose answers Claude
Code worked out, and I have only reviewed the main rules. Please report the ones it gets wrong.

Claude Code wrote this package, with my direction. The code has an [MIT license](LICENSE).
