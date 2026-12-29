<p align="center"><img src="docs/banner.png" alt="opendrive_xml: OpenDRIVE road networks for Blood. A crossroads with its lanes. On 16 maps, 195,972 places lie within 0.05 mm of esmini and 1.6 mm of libOpenDRIVE. Reading CARLA's Town05 takes 9 ms against 14 ms with libOpenDRIVE." width="100%"></p>

# opendrive_xml

[![test](https://github.com/Ftoy99/opendrive_xml/actions/workflows/test.yml/badge.svg)](https://github.com/Ftoy99/opendrive_xml/actions/workflows/test.yml)
[![licence: MIT](https://img.shields.io/badge/licence-MIT-blue)](LICENSE)

**OpenDRIVE in [Blood](https://blood-lang.org). The same roads and lanes as esmini and libOpenDRIVE, within 2 mm on 16 maps, and read in less time than libOpenDRIVE needs.**

Read and write `.xodr` files, get the point, height and heading anywhere on a road, find the road and lane at a point, get every signal and object, and turn the roads into a map of lanes to drive on: lines, links, neighbours, widths, speed limits, signs, lights, road edges, parking places and shortest routes. No access to files or network (`caps: []`): you hand it text and get plain data back. Its only dependency is Blood's own `xml`.

[Start](#start) · [Recipes](#recipes) · [What is in it](#what-is-in-it) · [Same results?](#same-results) · [How fast](#how-fast) · [Compared with others](#compared-with-others) · [Good to know](#good-to-know) · [Versions](#versions) · [Roadmap](docs/ROADMAP.md)

## Start

```sh
blood pkg add github:Ftoy99/opendrive_xml@v0.2.0
```

It needs Blood 0.0.24 or newer. Take [town.xodr](examples/town.xodr) or a map of your own, and put this into `main.blood` of a project named `app`:

```blood
namespace app

pub fn main() needs { std.sys.Fs, std.sys.Stdio } fails { std.sys.IoError, std.Malformed, opendrive_xml.Error } {
    let doc = opendrive_xml.parse(std.sys.Fs.read_text("town.xodr")?)?
    let road = doc.roads[0].clone()

    // 100 m along the first road, 2 m to the left of its reference line.
    let p = road.pose_at(100.0, 2.0)
    std.sys.Stdio.write_out("road ${road.id}: ${std.f64.round(p.x)}, ${std.f64.round(p.y)}\n")?

    // Every lane to drive on, and where it leads.
    let map = doc.lane_map(opendrive_xml.MapOptions {})?
    let links: u64 = 0
    for lane in map.lanes {
        links += lane.successors.len()
    }
    std.sys.Stdio.write_out("${map.lanes.len()} lanes, $links links\n")?
}
```

```console
$ blood run
road a: 88.0, 28.0
16 lanes, 24 links
```

Or clone this repository and run `blood run town.main -- examples/town.xodr`, which [says what is in a file](examples/main.blood).

## Recipes

Where the lanes of a road lie at `s`:

```blood
let borders = road.borders_at(s)                         // metres left of the reference line, leftmost first
let lanes = road.sections[road.section_at(s)].lanes.clone()
for i in 0..lanes.len() {
    let middle = road.pose_at(s, 0.5 * (borders[i] + borders[i + 1]))
    // lanes[i].id, lanes[i].kind, middle.x, middle.y
}
```

Which road and lane a point is on, and how high the road is there:

```blood
let index = doc.road_index()?                            // once per document
for place in index.near(doc, x, y, 30.0) {               // roads within 30 m, those the point is on first
    // doc.roads[place.road].id, place.s, place.t, place.lane, place.z, place.distance
}
```

On a crossing there are several. On a bridge, `place.z` tells it from the road below.

The shortest way from one lane to another:

```blood
if map.route(from, to, opendrive_xml.RouteOptions {}) is .Some(route) {
    // route.lanes, positions in map.lanes, and route.metres
}
// Also over to the lane beside, where that saves more than 50 m each time:
let wider = map.route(from, to, opendrive_xml.RouteOptions { change_metres: .Some(50.0) })
```

What is painted between the lanes:

```blood
for lane in section.lanes {
    for mark in lane.marks {
        // On the outer border of the lane, from section.s + mark.s on:
        // mark.kind (such as "broken"), mark.color, mark.width, mark.lines
    }
}
```

Trees, poles, barriers, signs and whatever else stands by the road:

```blood
for object in road.objects {
    // object.kind (such as "tree"), object.name, length, width, height, radius, outlines, repeats
    let place = road.pose_at(object.s, object.t)
    // at place.x, place.y, place.z + object.z_offset, turned by place.heading + object.heading
}
for signal in road.signals {
    // signal.kind and signal.subtype (the codes), country, text, value, s, t, z_offset, lanes
}
```

Where the map is on the globe:

```blood
let projection = doc.header.geo_reference.clone()        // a PROJ string for a library that knows them
let moved = doc.header.offset                            // none, or x, y, z and heading to apply first
```

Change a file and write it again:

```blood
doc.roads[0].sections[0].lanes[0].limit_mps = .Some(8.0)
let text = doc.write()?
```

Only the lanes, without road edges, in half to three quarters of the time:

```blood
let map = doc.lane_map(opendrive_xml.MapOptions { road_edges: false })?
```

A map on which nobody gets stuck, for traffic that drives round and round:

```blood
let map = doc.lane_map(opendrive_xml.MapOptions { connected_only: true })?
// Every lane now has a successor. map.report.cut_lanes says how many were left out.
```

Where a lane of the map comes from in the file:

```blood
let lane = map.lanes[0].clone()
let id = doc.roads[lane.road].id.clone()                 // with lane.section and lane.id
```

Traffic lights, and which of them are green together:

```blood
for mark in map.marks {
    if mark.kind == .Signals {
        for place in mark.at {
            // place.metres along map.lanes[place.lane]; mark.group is the controller's number
        }
    }
}
```

What the file holds that was not used:

```blood
for skipped in map.report.skipped {
    // skipped.what (such as "signal:1000002"), skipped.count
}
```

## What is in it

| To | Use |
|---|---|
| **Read** | `parse`: roads, plan view (`line`, `arc`, `spiral`, `poly3`, `paramPoly3`), lane sections, widths or borders, offsets, elevation, superelevation, `shape`, `crossfall`, lane heights, road marks with `laneChange`, links, junctions and direct junctions, priorities, every signal and object, controllers, bridges and tunnels, types of road, `geoReference` and offset |
| **Write** | `Document.write`: what a `Document` holds, as `.xodr` |
| **Locate** | `Road.pose_at` for the point, height, heading, slope and lean at `s` and `t`; `Document.road_index` and `RoadIndex.near` for the roads and lanes at a point; `Road.borders_at` for where the lanes meet; `Road.section_at` |
| **Drive** | `Document.lane_map`: `lanes` with `points`, `successors`, `left` and `right`, `change_left` and `change_right` for what the paint allows, `width_metres`, `limit_mps`, `sign`, `bikes_only`; `marks` for lights and crosswalks; `road_edges`, `parking`, `walls`; `LaneMap.route` for the shortest way |
| **Check** | `Error` with a kind, the road and the lane; `Document.skipped` and `LaneMap.report` for all that was not used |

[docs/OPENDRIVE.md](docs/OPENDRIVE.md) says exactly what is read, how the map is built, and what the limits are.

## Same results?

Held against [esmini](https://github.com/esmini/esmini) 3.13.0 and [libOpenDRIVE](https://github.com/pageldev/libOpenDRIVE) (commit `f26ea36`) on 16 maps made by others: CARLA's Town01 to Town07 and nine maps of esmini. At every second metre of every road we compared the reference line and the middle of every lane, 195,972 places in all.

| | esmini | libOpenDRIVE |
|---|---|---|
| Largest distance on lines, arcs and spirals (12 maps) | under 0.0001 mm | under 0.0001 mm |
| Largest distance with `paramPoly3` (4 of esmini's maps) | 0.042 mm | 1.6 mm |
| Largest difference in height, lane heights included | under 0.0001 mm | under 0.0001 mm |
| Largest difference in heading | see below | 0.000004 rad |
| Links between driving lanes | not offered | 3,729 of 3,729 the same |
| Road marks: where they start, their kind and `laneChange` | not compared | 15,770 of 15,770 the same |
| Signals and objects: place, size, codes | not compared | all of theirs the same; we have 9 more |
| Nearest place on a road, 15,200 points | not compared | ours never more than 0.004 mm further from the point, theirs up to 3.4 mm |
| Shortest routes, 300 pairs of lanes per map | not compared | the same pairs have one; none of our 2,054 is longer |

- **Signals and objects:** only three of the maps have any, all of them signals. The 9 more share their id with another signal of the road; libOpenDRIVE keeps one of each id.
- **Headings of esmini** differ by up to 0.11 rad on four maps. On one of them that is the slope of the lane offset. There libOpenDRIVE has the same headings as we do.
- **Short lanes:** driving lanes under a metre are not in our map; the lanes before and after are linked directly. The comparison follows libOpenDRIVE's links through them.
- **Curves with a wrong length:** if the `length` of a `paramPoly3` is not that of its curve, we stretch `s` to fit, as esmini does and libOpenDRIVE does not. None of the 16 maps has this to any degree that matters, but `twolane.xodr` in our tests does: there libOpenDRIVE is up to 18 cm away and esmini 0.004 mm.
- **Superelevation, `shape` and `border`** are not used by any of the 16 maps. We compared them on [hills.xodr](tests/data/hills.xodr), made for that, with slopes, camber, kerbs and objects: the same as libOpenDRIVE to 0.0001 mm. esmini does not read `border`.
- **`crossfall`** is read by neither. We checked it by hand only.
- **Written files:** each of the 16 maps, written by us and read again, gives the same answers in every digit. For four of them we also asked both other programs, which found the same roads in the written file.

`blood test` holds places, heights, headings, road marks and links against stored answers of both programs on maps from this repository. To do it all yourself, see [compare.py](benchmark/compare.py).

## How fast

CARLA's Town05 (2.9 MB, 259 roads), and an invented town (4.0 MB, 5,088 roads), on a Ryzen 9 7900 with one core. Best of 17 runs or more, time and memory of the whole job, reading the file included.

| Job | opendrive_xml | Others | |
|---|---|---|---|
| Read Town05 | **9.3 ms**, 12 MB | libOpenDRIVE 13.8 ms, 17 MB | **1.5×** |
| | | esmini 302 ms, 47 MB | **32×** |
| Read the invented town | **23.5 ms**, 26 MB | libOpenDRIVE 43.7 ms, 39 MB | **1.9×** |
| Lanes and their links, Town05 | **12.9 ms**, 12 MB | libOpenDRIVE 15.1 ms, 18 MB | **1.2×** |
| Lanes and their links, invented town | **44.8 ms**, 35 MB | libOpenDRIVE 62.2 ms, 43 MB | **1.4×** |
| ... with road edges, Town05 | 16.9 ms, 13 MB | libOpenDRIVE, without edges, **15.1 ms** | 0.9× |
| ... with road edges, invented town | 90.6 ms, 49 MB | libOpenDRIVE, without edges, **62.2 ms** | 0.7× |
| 300 routes in Town05 | **27.6 ms**, 13 MB | libOpenDRIVE 61.0 ms, 19 MB | **2.2×** |
| 300 routes in the invented town | **178 ms**, 49 MB | libOpenDRIVE 280 ms, 44 MB | **1.6×** |
| All roads within 20 m of 259 points in Town05 | **15.5 ms**, 12 MB | libOpenDRIVE 386 ms, 18 MB | **25×** |
| Read Town05 and write it again | 13.3 ms, 14 MB | neither can | |

**Large maps:** 81,408 roads (67 MB) become a lane map in 2.3 s with 0.7 GB of memory, 325,632 roads (266 MB) in 9 s with 2.8 GB, and 1,500 km of winding four-lane road in 0.9 s.

**Is that fair?** Not to the last bit. Both others are C++. The machine had other work too, so compare the columns, not the numbers with those of your own machine. libOpenDRIVE's lane graph is only links, while ours has the line of every lane, widths, limits and signs as well. It has no index of roads, so for the roads near a point it has to ask every one. esmini is called from Python: we time only its call that loads a map, which prepares more than we do, and the memory includes Python. In Python, `pyxodr` 0.1.3 takes 23 ms, imports not counted, for esmini's `e6mini`, a single road; we take 2.4 ms with everything. It stops with an error on the three CARLA towns that we tried.

**Are the results right?** See [Same results?](#same-results)

Run it yourself. [compare.py](benchmark/compare.py) says where to get the two other tools, and either can be left out:

```sh
blood build --release bench.main -o build/bench
curl -LO https://raw.githubusercontent.com/carla-simulator/opendrive-test-files/master/OpenDrive/Town05.xodr
python3 benchmark/compare.py --esmini libesminiRMLib.so --libopendrive build/odr_compare Town05.xodr
```

`blood bench benchmark` needs neither tools nor a map: it times 6 jobs on an invented town.

## Compared with others

As of December 2026. "–" means that it does not have it.

| | opendrive_xml | libOpenDRIVE | esmini | pyxodr |
|---|---|---|---|---|
| Language, licence | Blood, MIT | C++, GPL-3.0 | C++, MPL-2.0 | Python, MIT |
| All five plan view shapes | yes | yes | yes | yes |
| Lane widths and offsets | yes | yes | yes | yes |
| Links from lane to lane | yes | yes | yes | yes |
| Direct junctions | yes | yes | yes | not checked |
| Lane lines within a set distance of the curve | yes, 2 cm | yes | not checked | every 0.1 m |
| All signals and objects as data | yes | yes | not checked | – |
| Signals tied to the lanes they are for | yes, lights, signs and limits | reads them | reads them | – |
| Road edges with junctions opened | yes | not found | not found | not found |
| ... with bridges apart from what is below | yes | not found | not found | not found |
| Elevation | yes | yes | yes | yes |
| Superelevation | yes | yes | yes | – |
| Lateral `shape`, heights of single lanes | yes | yes | in part | – |
| `crossfall` | yes | – | – | – |
| Lanes given by `border` | yes | yes | – | yes |
| Road marks | as data | also as mesh | in part | – |
| From x, y to road, s, t | yes | one road at a time | yes | not checked |
| Shortest route | yes, also with lane changes | yes | not checked | not checked |
| Writes `.xodr` | yes | – | – | not checked |
| 3D mesh | – | yes | – | – |

Others we looked at: CARLA and SUMO read OpenDRIVE as part of a simulator, CommonRoad Scenario Designer converts it, `scenariogeneration` writes it, and `xodr` does much of the above in Rust. The [roadmap](docs/ROADMAP.md) says which gaps we want to close.

## Good to know

- **Files are not trusted.** Bad input gives an `Error`, never a crash. The limits are the `MAX_*` constants.
- **Heights:** `z` is the height of the road's surface, with [everything that raises it](docs/OPENDRIVE.md#heights): slopes, camber, kerbs. Links, lengths and widths in a lane map are measured in the plane.
- **Bridges:** surfaces more than 2 m apart in height do not open each other's edges. Where a file gives no heights, a bridge opens the edges below it like a junction.
- **Writing loses what a `Document` does not hold,** such as `userData`, names of roads and materials. [The list](docs/OPENDRIVE.md#writing). Do not overwrite your only copy.
- **One lane per lane section.** A road with three sections gives three lanes in a row, linked.
- **Lengths in curves:** `s` is the real length along the curve, for `poly3` and `paramPoly3` too, whatever `pRange` says. If a record's `length` is not that of its curve, `s` is stretched to fit, as in esmini.
- **`f64` in a `Document`, `f32` in a `LaneMap`.** A map may reach 50 km from the origin.
- **Coordinates are those of the file.** The `geoReference` and offset are handed to you, not applied.
- **Lane changes** in `route` follow the paint. A lane line that the file does not mention may be crossed.
- **Speed limits** default to 13.9 m/s where the file has none; the report counts those lanes.
- **Sign codes** are OpenDRIVE's own, the German ones, and a few American ones.
- **Tested** with invented, random and damaged files and the 16 maps above. Systems other than Linux were not tried.
- **The name:** `opendrive` is left free in case Blood gets an official package. This one is made by the community, and has nothing to do with ASAM.

## Versions

| opendrive_xml | Tested with Blood |
|---|---|
| 0.2 | 0.0.24, 0.0.25, 0.0.26 |
| 0.1 | 0.0.24, 0.0.25 |

Before its own 1.0, a new Blood may break older code. So a new Blood can need a new opendrive_xml, and opendrive_xml stays at `0.x` until then. Your project's Blood counts, not the one this repository uses. Every change is tested on all versions in the table, and every night on the newest Blood.

`0.1.1` only fixes. `0.2.0` adds something or may ask you to change your code. The [changelog](CHANGELOG.md) says what. Published versions never change, so if a new one does not suit your Blood, stay on the last one that does. Fixes go into the newest version only.

## Working on it

| Folder | |
|---|---|
| `src/` | the data model |
| `src/format/` | `.xodr` to a `Document` and back |
| `src/roads/` | curves, places along and beside a road, and roads near a place |
| `src/map/` | the lane map: lanes, edges, signals, objects, routes |
| `tests/` | named after the file they test; `readme_tests` runs the recipes above, `parity_tests` holds the package against esmini and libOpenDRIVE |
| `examples/`, `benchmark/` | programs of their own, not part of the package |

`blood check`, `blood lint` and `blood test` must pass. How to release: [docs/RELEASING.md](docs/RELEASING.md).

Found a mistake, or want to help? See [CONTRIBUTING.md](CONTRIBUTING.md). How the parts fit together: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Licence

The code is under the [MIT licence](LICENSE). The maps in this repository are invented for it. ASAM OpenDRIVE is a standard of ASAM e.V.
