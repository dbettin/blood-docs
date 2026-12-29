<p align="center"><img src="docs/banner.png" alt="osm_xml: OpenStreetMap for Blood. A street map of Monaco, and two benchmarks: reading a map takes 15 ms against 442 ms with osmium in Python, building its street network 22 ms against 1,156 ms with OSMnx." width="100%"></p>

# osm_xml

[![test](https://github.com/Ftoy99/osm_xml/actions/workflows/test.yml/badge.svg)](https://github.com/Ftoy99/osm_xml/actions/workflows/test.yml)
[![licence: MIT](https://img.shields.io/badge/licence-MIT-blue)](LICENSE)

**OpenStreetMap in [Blood](https://blood-lang.org). Reads a map 29× faster than `osmium` in Python, and builds its street network 53× faster than OSMnx.**

Read and write map files, search by name, find places, measure areas, plan routes with directions, check opening hours, and get the roads with their lanes, speeds and signs. No access to files or network (`caps: []`): you hand it bytes and get plain data back. Its only dependencies are Blood's own `xml` and `proto`.

[Start](#start) · [Recipes](#recipes) · [What is in it](#what-is-in-it) · [How fast](#how-fast) · [Good to know](#good-to-know) · [Versions](#versions) · [Roadmap](docs/ROADMAP.md)

## Start

```sh
blood pkg add github:Ftoy99/osm_xml@v0.2.1
```

It needs Blood 0.0.24 or newer. Get a map, for example [Monaco from Geofabrik](https://download.geofabrik.de/europe/monaco.html), and put this into `main.blood` of a project named `app`:

```blood
namespace app

pub fn main() needs { std.sys.Fs, std.sys.Stdio } fails { std.sys.IoError, osm_xml.Error } {
    let doc = osm_xml.parse_pbf(std.sys.Fs.read("monaco-latest.osm.pbf")?, osm_xml.Options {})?
    let casino = osm_xml.LatLon { lat: 43.7392, lon: 7.4283 }
    let palace = osm_xml.LatLon { lat: 43.7314, lon: 7.4202 }

    // The three cafés nearest to the casino.
    let cafes = osm_xml.PlaceIndex.new(doc.places(doc.areas(), "amenity", ["cafe"]))
    for found in cafes.nearest(casino, 3) {
        std.sys.Stdio.write_out("${found.place.name}: ${std.f64.round(found.metres)} m\n")?
    }

    // The way to the palace, on foot.
    let streets = doc.network(osm_xml.NetworkOptions { mode: .Foot })
    if streets.route_between(casino, palace, .Time) is .Some(way) {
        std.sys.Stdio.write_out("Palace: ${std.f64.round(way.metres)} m, ${std.f64.round(way.seconds / 60.0)} min\n")?
    }
}
```

```console
$ blood run
Café de Paris: 56.0 m
Veuve Clicquot Lounge Solaire: 182.0 m
Le Palace Café: 285.0 m
Palace: 1709.0 m, 22.0 min
```

Without a map at hand, clone this repository and run the examples, which bring an invented one:

| Run | Shows |
|---|---|
| `blood run town.main` | [what is in a file](examples/main.blood), its streets and a walk |
| `blood run town.places.main` | [the nearest cafés](examples/places.blood), and which are open |
| `blood run town.route.main` | [the same trip](examples/route.blood) by car and on foot |
| `blood run town.shapes.main` | [parks as GeoJSON](examples/shapes.blood) for a web map |

## Recipes

Roads for cars, with lanes, speeds, signs and turn restrictions:

```blood
let found = doc.roads(osm_xml.RoadOptions {})?
for road in found.roads {
    let lanes = road.forward + road.backward + road.both_ways
    let kmh = road.kmh_forward
}
```

Is it open on Monday, 4 January 2027, at 12:30?

```blood
let hours = osm_xml.OpeningHours.parse("Mo-Fr 09:00-12:00,14:00-18:00; PH off")?
let when = osm_xml.LocalTime { year: 2027, month: 1, day: 4, hour: 12, minute: 30 }
let state = hours.state(when, osm_xml.Holidays {})       // .Some(.Closed)
```

Search by name or address:

```blood
let names = osm_xml.NameIndex.new(doc)
for hit in names.find("12 rue du nord", 5) {
    // hit.name, hit.town, hit.what (such as "highway=residential"), hit.at
}
```

What to tell the driver:

```blood
let streets = doc.network(osm_xml.NetworkOptions {})
if streets.route_between(here, there, .Time) is .Some(way) && streets.directions(way) is .Some(steps) {
    for step in steps {
        // step.maneuver (.Left, .Roundabout { exit }, ...), step.name, step.metres, step.seconds
    }
}
```

Every park as a shape for a web map:

```blood
let shapes: Vec<str> = []
for area in doc.areas().areas {
    if osm_xml.value_of(area.tags, "leisure") == .Some("park") && area.geojson() is .Some(shape) {
        shapes.push(shape)
    }
}
let geojson = osm_xml.feature_collection(shapes)
```

Only the buildings, with the nodes they need, as a new file:

```blood
let buildings = doc.filter({ _, _, tags => osm_xml.value_of(tags, "building") is .Some(_) }, true)
let bytes = osm_xml.write_pbf(buildings)?
```

## What is in it

| To | Use |
|---|---|
| **Read** | `parse` for `.osm`, `parse_pbf` for `.osm.pbf`, `parse_json` for answers of Overpass and the OpenStreetMap API, `parse_opl`; `Reader` and `PbfReader` for one element at a time, from files you do not want in memory |
| **Write** | `write` for `.osm`, `write_pbf` for `.osm.pbf`, `write_json`, `write_opl`, `to_geojson` and `Area.geojson` |
| **Find** | `NameIndex` by name and address; `AreaIndex` for the areas a point is in; `places` with `PlaceIndex`; `select`, `value_of`, `index`; `address`, `building` |
| **Measure** | `areas` with holes and islands: `square_metres`, `contains`, `center`; `coordinates`, `length_metres`, `bounding_box` |
| **Drive** | `roads`: lanes, widths, speeds, turn arrows, bridges, sidewalks, cycleways, signals, signs, crossings, turn restrictions |
| **Route** | `network` for cars, bikes or people on foot; `route_between`, `routes`, `table`, `reachable`, `nearest`; `directions`; `match_track` for a recorded GPS track; `stats`, `largest_part`, `bearing`, `graphml` |
| **Visit** | `OpeningHours`: `state`, `next_change`, `with_place` for sunrise and sunset; `transit`: bus, tram and train lines with stops and shape |
| **Cut and tidy** | `filter`, `with_ids`, `cut`, `cut_polygon`, `cut_area`, `TagSieve` and `CutSieve` for files larger than memory, `parse_poly`, `cut_poly` and `write_poly` for outlines, `parents`, `missing_refs`, `sort`, `renumber`, `tag_counts`, `summary` |
| **Update** | `parse_changes`, `write_changes`, `apply`, `changes_between`, `merge`, `at_time` |

Every one of them has a comment in the source that says what it does and where its limits are.

## How fast

All of Monaco, 45,011 map elements, on a Ryzen 9 7900 with one core. Best of ten runs, time and memory of the whole job, reading the file included.

| Job | osm_xml | Python | |
|---|---|---|---|
| Read `.osm.pbf` into memory | **15 ms**, 18 MB | osmium 442 ms, 53 MB | **29×** |
| Read `.osm` into memory | **54 ms**, 25 MB | osmium 464 ms, 54 MB | **8.6×** |
| Read and write `.osm.pbf` | **33 ms**, 18 MB | osmium 95 ms, 42 MB | **2.8×** |
| Write and read as JSON | **86 ms**, 34 MB | osmium and `json` 585 ms, 102 MB | **6.8×** |
| Keep only the buildings | **23 ms**, 18 MB | osmium 347 ms, 811 MB | **15×** |
| Cut out the middle | **36 ms**, 21 MB | osmium 662 ms, 918 MB | **18×** |
| Build all areas | **22 ms**, 18 MB | osmium 64 ms, 39 MB | **2.9×** |
| All areas as GeoJSON | **27 ms**, 20 MB | osmium 128 ms, 44 MB | **4.7×** |
| Build the walking network | **22 ms**, 21 MB | OSMnx 1,156 ms, 1,104 MB | **53×** |
| | | pyrosm 1,575 ms, 340 MB | **72×** |
| Network and 200 routes | **62 ms**, 24 MB | OSMnx 1,805 ms, 1,105 MB | **29×** |
| Network and a table of 50 × 50 distances | **62 ms**, 24 MB | OSMnx 1,534 ms, 1,105 MB | **24×** |
| Match a GPS track to the streets | **44 ms**, 24 MB | leuvenmapmatching 2,533 ms, 1,109 MB | **58×** |
| Roads for cars with their speeds | **19 ms**, 18 MB | OSMnx 606 ms, 927 MB | **31×** |
| 1,000 searches by name and address | **77 ms**, 20 MB | osmium and rapidfuzz 1,624 ms, 38 MB | **21×** |
| Bus, tram and train lines with stops | **17 ms**, 18 MB | osmium 120 ms, 41 MB | **6.9×** |
| Which places are open, and until when | 19 ms, 18 MB | opening-hours-py **6 ms**, 35 MB | 0.3× |

**Is that fair?** `osmium` is C++ inside. It is slow when Python handles every element, and quicker when C++ does the work, as for areas and writing. The time for Python starts after its imports, ours with the program. For opening hours we read the whole map, while the Python program is handed only the places. For cutting, JSON, GeoJSON, lines and search we found no Python package that does the whole job, so [compare.py](benchmark/compare.py) has a short program of our own for it. In search and roads the Python side does less: it compares names as text only, and reads neither lanes nor signs. The tools also differ in what they call a walking network: 4,329 junctions here, 3,094 in OSMnx, 3,656 in pyrosm.

**Are the results right?** On a newer map of Monaco all 2,318 areas have the same size as in `osmium`, which makes 56 more because it also counts closed lines whose tags do not mean an area. 200 routes have the same length as `networkx` finds on the same network.

Run it yourself. This map has a date, so it is the same for everybody; any other from [Geofabrik](https://download.geofabrik.de) works too:

```sh
blood build --release bench.main -o build/bench
curl -LO https://download.geofabrik.de/europe/monaco-250101.osm.pbf
uv run --no-project --python 3.12 --with osmium --with osmnx --with pyrosm \
    --with opening-hours-py --with leuvenmapmatching --with rtree --with rapidfuzz \
    python benchmark/compare.py build/bench monaco-250101.osm.pbf
```

`blood bench benchmark` needs neither Python nor a map: it times 21 jobs on an invented town.

## Good to know

- **Files are not trusted.** Bad input gives an `Error` with a kind, the element's id and the place in the file. `Options` holds the limits on size, nesting and counts: 256 MiB for one file by default, and a `.pbf` file may unpack to four times that.
- **Tags are full of typos.** One that cannot be read never stops `roads`: it is counted in `skipped`, and the road gets the default of its class. The defaults are common European values, not measured ones; pass your own in `RoadOptions.classes`. Speeds such as `DE:rural` are read for the countries the OpenStreetMap wiki gives a number for.
- **Written files read back as the same document**, but for the coordinates of deleted nodes, if they stay within the reader's limits, which `write` does not check.
- **Lengths** are on a sphere, within 0.6 % of the true distance.
- **The 180th meridian:** `cut` and GeoJSON do not split a shape there. An area around a pole is reported, not computed.
- **User names** in a file are not read.
- **Opening hours** it does not understand give an error, never a guess. After an open end (`17:00+`) the state is `Unknown`, not `Open`.
- **Tested** with invented, random and damaged files, and with Monaco, Luxembourg and Berlin, which come back the same after writing and reading. Car directions were compared with those of OSRM. Matched tracks were only tried with made-up GPS noise, and systems other than Linux not at all.
- **The name:** `osm` is left free in case Blood gets an official package. This one is made by the community, and does more than XML.

## Versions

| osm_xml | Tested with Blood |
|---|---|
| 0.2 | 0.0.24, 0.0.25, 0.0.26 (from 0.2.1) |
| 0.1 | 0.0.24, 0.0.25 |

Before its own 1.0, a new Blood may break older code. So a new Blood can need a new osm_xml, and osm_xml stays at `0.x` until then. Your project's Blood counts, not the one this repository uses. Every change is tested on all versions in the table, and every night on the newest Blood.

`0.2.1` only fixes. `0.3.0` adds something or may ask you to change your code. The [changelog](CHANGELOG.md) says what. Published versions never change, so if a new one does not suit your Blood, stay on the last one that does. Fixes go into the newest version only.

## Working on it

| Folder | |
|---|---|
| `src/` | the data model and `Document` |
| `src/format/` | `.osm`, `.osm.pbf`, `.osc`, JSON, OPL, `.poly`, GeoJSON |
| `src/map/` | areas, places, search, map tools, opening hours, public transport |
| `src/streets/` | roads, networks, routes, directions, matched tracks |
| `tests/` | named after the file they test; `readme_tests` runs the recipes above |
| `examples/`, `benchmark/` | programs of their own, not part of the package |

`blood check`, `blood lint` and `blood test` must pass. How to release: [docs/RELEASING.md](docs/RELEASING.md).

Found a mistake, or want to help? See [CONTRIBUTING.md](CONTRIBUTING.md). How the parts fit together: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Licence

The code is under the [MIT licence](LICENSE). OpenStreetMap data is © OpenStreetMap contributors, under the [ODbL](https://www.openstreetmap.org/copyright): if you use or share it, say so.
