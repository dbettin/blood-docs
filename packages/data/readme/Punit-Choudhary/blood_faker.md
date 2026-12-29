# blood_faker

Realistic, repeatable test data for [Blood](https://github.com/anomalyco/blood): people, internet names, addresses, companies, dates, text, numbers and money.

- **Same seed, same data.** There is no global state, clock or system randomness (`caps: []`).
- **Works in property tests.** Generators draw from `std.Tape`, the choice stream behind `blood test`, so failing cases shrink and replay.
- **Safe contact details.** Email, domain, IP and phone values come from ranges reserved for examples, so they belong to nobody.
- **No dependencies** beyond Blood's standard library.

Version 0.2.1, written for and tested with Blood 0.0.26 on macOS arm64 and Linux x86-64. Blood is pre-alpha, so other versions may not compile it.

## Install

In a Blood project, run:

```sh
blood pkg add github:Punit-Choudhary/blood_faker@v0.2.1
```

Any Git URL works too, including a local one. If the repository has another name, add `--name blood_faker`:

```sh
blood pkg add file:///path/to/blood_faker --tag v0.2.1
```

## Use a seed

This is a whole `main.blood` for a project named `app`. In another project, change `app` on the first line to your package's name:

```rust
namespace app

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    let t = blood_faker.seeded(42)
    let name = blood_faker.person.full_name(mut t)
    let site = blood_faker.internet.url(mut t)
    std.sys.Stdio.write_out("$name $site\n")?

    // One stream per record: record 7 is the same however many you make.
    for i in 0..3 {
        let row = blood_faker.row(42, i)
        let person = row.draw<blood_faker.person.Person>()
        std.sys.Stdio.write_out("${std.json.encode(person)}\n")?
    }
}
```

`blood_faker.seeded` records every choice it makes, at 8 bytes each. For large datasets use `blood_faker.row`, which starts a new stream for each record.

## Values that never repeat

Names, emails and phone numbers repeat in large datasets. Where a column must be unique, pass the record number:

```rust
test "every email is different" {
    let seen: Set<str> = []
    for i in 0..1000 {
        let row = blood_faker.row(42, i)
        seen.insert(blood_faker.person.unique(mut row, i).email.clone())
    }
    assert seen.len() == 1000
}
```

The number becomes part of the address, as in `ana.silva.42@example.com`. Two datasets that use the same numbers can still share an address.

## Dates

You always give the range. Nothing reads the clock, so the same seed keeps making the same dates:

```rust
test "customers are adults" {
    let t = blood_faker.seeded(42)
    let today = std.time.parse_date("2024-12-31")?
    let born = blood_faker.date.birthday(mut t, today, 18, 65)
    assert std.time.format_date(born) == "1966-03-14"
}
```

`date.between` picks a day and `date.timestamp` a moment. They return `std.time` types: `std.time.format_date` and `std.time.format_rfc3339` turn them into text.

## Use it in a property test

A test that takes a `std.Tape` gets one from `blood test`. Pass it to any generator, or put its types in your own with `@derive(std.Draw)`:

```rust
@derive(std.Draw)
pub struct Signup { pub person: blood_faker.person.Person, pub newsletter: bool }

priv fn initials(p: blood_faker.person.Person) -> str { "${p.first_name[0..1]}${p.last_name[0..1]}" }

test "initials are two letters" (seed: u64, mut t: std.Tape) {
    let s = t.draw<Signup>()
    assert initials(s.person).len() == 2
    let city = blood_faker.address.city(mut t)
    assert !city.is_empty()
}
```

`blood test` tries 8 seeds, `--seeds 0:500` tries more, and `--fuzz 2000` searches for new paths. When a case fails, Blood shrinks it and prints a `--replay` command. Choice 0 is always the simplest, so values shrink toward the first entry in each list (`Ana Abara`, `ana.abara@example.com`).

Write checks as `assert got == want` where you can: when the values are text, numbers or `bool`, a failure prints both. Blood 0.0.26 prints neither for structs such as `Person`, so compare one field, or compare `std.text.show(got)` with `std.text.show(want)`. It also doesn't print notes made with `t.show(...)`.

## Generators

All take `mut t: std.Tape` first, except `slugify`, `luhn_valid`, `unique_username` and `Money.text`.

| Namespace | Functions | Types for `t.draw<T>()` |
|---|---|---|
| `blood_faker.person` | `first_name` `last_name` `full_name` `phone` `unique(index)` | `Person` |
| `blood_faker.internet` | `username` `username_for` `email` `email_for` `unique_username` `unique_email` `domain` `url` `ipv4` `ipv6` | |
| `blood_faker.address` | `street_name` `street` `city` `postcode` `country` | `Address` `Country` |
| `blood_faker.date` | `between(lo, hi)` `timestamp(lo, hi)` `birthday(on, min_age, max_age)` | |
| `blood_faker.company` | `name` `industry` `job_title` `tagline` | `Company` |
| `blood_faker.lorem` | `word` `words(n)` `sentence` `paragraph(n)` | |
| `blood_faker.number` | `uint(lo, hi)` `int(lo, hi)` `float(lo, hi)` `digits(n)` | |
| `blood_faker.finance` | `currency` `money(lo, hi)` `Money.text` `account_number` `card_number` `luhn_valid` | `Money` `Currency` |
| `blood_faker.helpers` | `one_of(xs)` `weighted(weights)` `chance(percent)` `shuffle(mut xs)` `list(lo, hi) { ... }` `pattern("??-##")` `slugify` `uuid` | |

The types also derive `std.Json`, `Eq` and `Show`. For exact signatures, run `blood map --sig 'blood_faker.*'` in a project that has the package.

## Command line

The `cli` package prints JSON Lines, or CSV with `--format csv`. Installing the library doesn't add it, so clone this repository first:

```sh
git clone https://github.com/Punit-Choudhary/blood_faker
cd blood_faker
```

Then run it from there:

```console
$ blood run blood_faker.cli.main -- --seed 42 --count 2 person
{"first_name":"Bogdan","last_name":"Joshi","email":"bogdan.joshi.0@example.net","phone":"+1-303-555-0113"}
{"first_name":"Juan","last_name":"Ahmadi","email":"juan.ahmadi.1@example.net","phone":"+1-415-555-0120"}
```

Kinds are `person`, `address`, `company`, `money` and `lorem`. `--start N` begins at record N, and each `person` has a unique email. To build a binary, run `blood build blood_faker.cli.main -o faker`.

CSV lines end in `\n`, and values are plain text. A spreadsheet may read a phone number as a formula or drop the first zero of a postcode, so import those columns as text.

## Limits

- **ASCII only.** There are 200 first names and 200 last names, with no locales. Names aren't matched to a country.
- **Addresses only look right.** The city, state, postcode format and country belong together, for 76 cities in 19 countries. The full postcode may not exist, and streets are English everywhere. An address can match a real one by chance, so don't post anything to it.
- **Phone numbers repeat.** There are only 600, all North American.
- **Not checked against real names.** An invented company or person can match a real one by chance.
- **Card numbers** start with `9999`, which no card network uses. They pass a Luhn check, but a validator that knows card brands should refuse them.
- **Account numbers** are ten random digits, so one can match a real account by chance.
- **Not for secrets.** UUIDs and account numbers are predictable.
- **Seeds aren't stable forever.** Golden tests guard the output within 0.2.x on Blood 0.0.26. Most seeds make different data in 0.2.0 than in 0.1.0. A change to `std.rand` or to a word list can change it.
- Bad arguments trap: an empty list for `one_of`, all-zero weights, `lo > hi`, `min_age > max_age`, or a float range wider than an `f64`.

## Data sources

The word lists were written for this project. City, state and postcode data is general knowledge about each country, written down by hand. The Lorem ipsum words come from Cicero (public domain). Country and currency codes are facts from ISO 3166-1 and ISO 4217. Reserved ranges:

| Value | Range | Source |
|---|---|---|
| Email | `example.com`, `example.org`, `example.net` | RFC 2606 |
| Domain, URL | `.example` | RFC 2606 |
| IPv4 | `192.0.2.0/24`, `198.51.100.0/24`, `203.0.113.0/24` | RFC 5737 |
| IPv6 | `2001:db8::/32` | RFC 3849 |
| Phone | 555-0100 to 555-0199 | North American Numbering Plan |

## Develop

`workspace.blood` pins Blood 0.0.26. Run everything, including an install into a new project outside this workspace, with:

```sh
scripts/verify.sh
```

MIT licensed. See [LICENSE](LICENSE), and [SKILL.md](SKILL.md) for coding agents.
