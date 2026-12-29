# holidays

Public holidays of 36 countries and their subdivisions for [Blood](https://github.com/anomalyco/blood),
calculated for any year. It is a port of the Python library
[vacanza/holidays](https://github.com/vacanza/holidays), version 0.111. Claude, an AI model, wrote it.

It is pure Blood: `caps: []`, no clock, no files, no network, no FFI, no dependencies. You pass the year
or the date.

- **Blood is pre-alpha**, and so is this package. It was written with Blood 0.0.26; another version may
  not compile it.
- **This is not legal advice.** Laws change, and governments declare holidays at short notice. Dates in
  the future follow the rules known to version 0.111 of the original. Mistakes of the original are repeated here.

## Example

```blood
let vienna = holidays.calendar("AT", "9")?
for day in vienna.year(2026) {
    use("${std.time.format_date(day.date)} ${day.name}")
}
let new_year = std.time.date(2027, 1, 1)?
assert vienna.names_on(new_year)[0] == "Neujahr"
assert vienna.next_working_day(new_year) == std.time.date(2027, 1, 4)?
```

## Add it to a project

```sh
blood pkg add github:dazaun/holidays-blood@v0.1.1 --name holidays
```

Or write the lines yourself in `package.blood` and run `blood pkg lock`:

```blood
deps: [Dep {
    name: "holidays"
    source: .Git { url: "https://github.com/dazaun/holidays-blood", tag: "v0.1.1" }
    caps: []
}]
```

## API

| Call | Result |
|---|---|
| `holidays.of(country, subdivision, year)` | the holidays of one year, sorted by date, then by name |
| `holidays.calendar(country, subdivision)` | a `Calendar` for more questions about one place |
| `.year(year)` | the same list as `of` |
| `.is_holiday(date)`, `.names_on(date)` | whether the date is a holiday, and its names |
| `.is_weekend(date)`, `.is_working_day(date)` | Saturday or Sunday; neither weekend nor holiday |
| `.next_working_day(date)`, `.add_working_days(date, n)` | the nth working day after the date, or before it |
| `.count_working_days(first, last)` | the working days between two dates, both included |
| `holidays.countries()` | the countries with their first year, subdivisions and aliases |

`country` is an ISO 3166-1 code in upper case. `subdivision` is a code or alias from `countries()`, or `""`
for the whole country. An unknown one fails with `holidays.Error`, `.UnknownCountry` or
`.UnknownSubdivision`.

`of` and `calendar` take two options:

- `observed: false` leaves out the days off that replace a holiday on a weekend, and leaves moved holidays
  on their own date. The default is `true`.
- `language: .English` gives the names in US English. The default is the country's own language, as the
  original sets it: German for Switzerland, English for Canada.

A day with two holidays appears twice in `of`. A Saturday that is worked in exchange for another day off,
as in Hungary, is a working day.

A `Calendar` stores no days: each question about a date calculates that date's year again. If you have many
dates of one year, take the list from `.year(year)`.

## What is covered

AT AU BE BG CA CH CY CZ DE DK EE ES FI FR GB GR HR HU IE IS IT LI LT LU LV MT NL NO NZ PL PT RO SE SI SK US,
with all 392 subdivisions of the original. Each country begins with the first year of the original,
`Country.first_year`, and ends with 2100. Other years are empty lists.

Not covered:

- other countries, and financial markets
- other categories than public holidays: bank, school, half-day or unofficial holidays
- other languages than the two above
- subdivision codes that the original has deprecated, such as `BYP` in Germany

## How it was checked

`compare.py` runs the Python original and this library for the same years and lists every line that differs:
all holidays with their names, for each country, subdivision, observed setting and language, and the working
days.

Result for this version, against 0.111 of the original: **no difference**.

- 1900 to 2100: 3,920,370 lines with one holiday date each, and 172,056 lines with the working days of one
  year. Each place counts with both observed settings, and for the holidays with both languages.
- 1776 to 1899: 538,248 lines of holidays. The working days were not compared for these years.

A second, separate script asked the package `holidays` 0.111 from PyPI for the
years 1850 to 2103: 4,327,652 lines, also without a difference.

`blood test` checks known dates of every country, the errors, working days, and that every list is sorted,
without doubles and inside its year.

This shows that the library agrees with the original. It does not show that the original is right.

To repeat it, get the original and its dependency `python-dateutil`, then:

```sh
PYTHONPATH=/path/to/holidays-python python3 compare.py                  # everything: slow, mostly Python
PYTHONPATH=/path/to/holidays-python python3 compare.py --from 2020 --to 2030 AT DE
```

## Change or add a country

Each country is one file in `src/countries/`, and [`at.blood`](src/countries/at.blood) is a short one to read
first. For a new country:

1. Copy a similar file. Change the namespace, the description in `country()` and the rules.
2. Add the code to `CODES` and `find_country` in [`src/registry.blood`](src/registry.blood).
3. Add its known dates to `src/countries_tests.blood`, with the reason for each, and correct the number of
   countries and subdivisions in `src/holidays_tests.blood`.
4. Run `blood test`, `blood lint` and `compare.py XX`.

The rules use the shared parts: `src/year.blood` adds dates, `src/easter_days.blood` the days that move with
Easter, and `src/observed.blood` moves holidays away from a weekend. Where the original calculates a date, so
does this library; only days that were declared once and dates without a short rule are lists.

## License

MIT, the license and the copyright notice of the original: see [LICENSE](LICENSE).
