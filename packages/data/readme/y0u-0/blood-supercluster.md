# blood-supercluster

[Supercluster](https://github.com/mapbox/supercluster) groups nearby points on a map into clusters. This is supercluster
with its slow part, loading, rewritten in [Blood](https://github.com/anomalyco/blood). It gives the same clusters.

Time to load a GeoJSON file with one million points:

| | supercluster | WebAssembly | Native |
|---|---:|---:|---:|
| Crowded around cities | 3.0 s | 215 ms (14x faster) | 29 ms (**103x** faster) |
| Spread over the world | 5.6 s | 180 ms (31x faster) | 24 ms (**238x** faster) |

WebAssembly works in browsers and Node, on one CPU core. Native works in Node, on all cores. These times are from Node 26
on an Apple M4 Pro with 14 cores.

## Install

```sh
npm install blood-supercluster
```

## Use

```js
import Supercluster from "blood-supercluster";

const response = await fetch("https://example.com/places.geojson");
const bytes = new Uint8Array(await response.arrayBuffer());

const index = new Supercluster({ maxZoom: 17 }).loadBytes(bytes);

// Everything in view at zoom 2: [west, south, east, north]
index.getClusters([-180, -85, 180, 85], 2);
```

Pick the way to load that fits your data:

| You have | Call |
|---|---|
| A GeoJSON file or response | `loadBytes(bytes)`, the fastest for files |
| An array of GeoJSON features | `load(features)`, as in supercluster |
| Lists of longitudes and latitudes | `loadArrays(lngs, lats, { properties, ids })` |

The options and queries are the same as in supercluster. Its
[README](https://github.com/mapbox/supercluster#readme) describes them.

## Use all CPU cores

The native version needs Node 26 on Linux or an Apple silicon Mac, and you build it yourself.

1. Clone this repository and [build it](docs/development.md).
2. In your own project, run `npm install ../blood-supercluster` with the path to your clone.
3. Change the import to `import Supercluster from "blood-supercluster/native"`.
4. Start your program with `node --experimental-ffi`.

## Good to know

- **First query at a zoom.** Loading leaves some work for the first query at each zoom. With all of that work included, the
  cities above take 514 ms in WebAssembly (6x faster) and 95 ms in native (31x faster). Later queries take about as long as
  in supercluster.
- **`reduce`.** An index with this option loads at supercluster's own speed.
- **`minPoints` above 2.** Loading is less than twice as fast.
- **Early release.** Blood is pre-alpha, and Node's FFI is experimental. The tests pass on macOS and Linux, and the
  package works in the engines of Chrome and Safari. Windows and Firefox are untested.

MIT licensed. Supercluster and [kdbush](https://github.com/mourner/kdbush) are under the ISC license. See the
[third-party notices](THIRD-PARTY-NOTICES.md). This project is not affiliated with Mapbox or Blood.
