# blood-geo (`geo`)

Pure-[Blood](https://github.com/anomalyco/blood) (`caps: []`, zero FFI, zero runtime dependencies) geospatial geometry, WKB/EWKB/WKT/GeoJSON codec, planar & topological operations, STR R-Tree + SIMD `f64x4` bbox filter, pure-Blood PROJ/CRS transform engine, Uber H3 spatial index, and Mapbox Vector Tile v2.1 encoder.

## Features

- **OGC Simple Features & Codecs (`geometry.blood`)** — Full 2D/3D `Z`, `M`, and `ZM` geometry model (`Point`, `LineString`, `Polygon` with holes, `MultiPoint`, `MultiLineString`, `MultiPolygon`, `GeometryCollection`), ISO WKB & PostGIS EWKB (little/big endian, SRID flags, depth guard, zero-alloc `wkb_bbox`), OGC/EWKT parser & canonical formatter, and RFC 7946 GeoJSON parser & encoder.
- **Planar & Topological Predicates (`spatial.blood`, `ops.blood`)** — Exact `st_intersects`, `st_contains`, `st_within`, `st_dwithin`, `st_contains_properly`, `st_covers`, `st_covered_by`, `st_touches`, `st_equals`, exact planar `st_distance`, `st_area`, `st_length`, `st_centroid`, plus geodesic Haversine (`st_distance_sphere`), Vincenty (`st_distance_spheroid`), and WGS84 ellipsoidal `st_area_spheroid` / `st_perimeter_spheroid`.
- **Constructive & Affine Ops (`ops.blood`)** — `st_buffer`, `st_simplify` (Douglas–Peucker, Z/M-preserving), `st_convex_hull`, `st_clip_bbox`, `st_intersection`, `st_difference`, `st_union`, `st_point_on_surface`, `st_minimum_rotated_rectangle`, `st_is_valid`, `st_make_valid` / `st_make_valid_options`, `st_remove_repeated_points`, `st_dump`, `st_collection_extract`, `st_envelope`, `st_boundary`, and affine transforms (`st_translate`, `st_scale`, `st_rotate`, `st_flip_coordinates`).
- **STR R-Tree, SIMD BBox Filter & Spatial Curves (`spatial.blood`, `indexing.blood`)** — Flat-arena Sort-Tile-Recursive `RTree` (`build`, `query_bbox`, branch-and-bound `knn`), 4-wide `std.simd.f64x4` columnar `simd_filter_bbox`, 2D Hilbert curves (`hilbert_xy_u16`, `hilbert_encode_2d`), Geohash, Bing Quadkey, S2 cell tokens, STR ordering, and balanced KD-Tree partitioning.
- **Pure-Blood PROJ / CRS Engine (`crs.blood`)** — Zero-C++ `st_transform` / `st_transform_xy` supporting WGS84 (`EPSG:4326` / `OGC:CRS84` / `EPSG:4269`), Web Mercator (`EPSG:3857`), EASE-Grid 2.0 CEA (`EPSG:6933`), UTM North/South (`EPSG:32601–32660`, `32701–32760`), CONUS Albers (`EPSG:5070`), LAEA Europe (`EPSG:3035`), LCC 2SP (`EPSG:2154`, `3978`, `32148`, `2263`), Custom TM (`EPSG:27700` British National Grid, `2157` ITM), Polar Stereographic (`EPSG:3413`, `3031`), Equidistant Cylindrical (`EPSG:4087`), 7-parameter Helmert Bursa–Wolf ECEF datum shifts (`OSGB36`, `NAD27`), `+proj=...` strings, WKT1/WKT2 parsing, and PROJJSON export (`crs_to_projjson`).
- **Uber H3 Spatial Index (`h3.blood`)** — Pure-Blood icosahedral hierarchical hexagonal grid (resolutions 0–15, all 122 base cells including all 12 pentagons): `h3_latlng_to_cell`, `h3_cell_to_latlng`, `h3_cell_to_parent`, `h3_cell_to_children`, `h3_grid_disk`, `h3_cell_to_boundary` / `h3_cell_to_boundary_wkt`, and canonical 15-hex string codecs.
- **Mapbox Vector Tile v2.1 (`mvt.blood`)** — Spec-compliant pure-Blood protobuf MVT encoder (`st_tile_envelope`, `st_tile_envelope_bbox`, `st_as_mvt_geom`, `encode_mvt_layer`, `MvtFeature`, `MvtValue`).
- **Pure Blood** — `caps: []`, zero runtime dependencies, zero unsafe code, zero C/C++ bindings (no GEOS, PROJ, GDAL, H3, or libprotobuf required).

## Installation

Add `geo` to your Blood package (targets Blood `v0.0.22`):

```sh
blood pkg add --name geo --path pkg/geo github:adonm/blood-geo@v0.3.0
```

Or add the dependency directly in `package.blood`:

```blood
deps: [Dep { name: "geo", source: .Git { url: "https://github.com/adonm/blood-geo.git", tag: "v0.3.0", path: "pkg/geo" } }]
```

## Usage

### Parse WKT / WKB / GeoJSON & run predicates

```blood
let poly = geo.parse_wkt("POLYGON ((0 0, 10 0, 10 10, 0 10, 0 0))")?
let pt = geo.parse_wkt("POINT (5 5)")?

assert geo.st_contains(poly, pt)
assert geo.st_area(poly) == 100.0

let wkb = geo.encode_wkb(poly)
let bbox = geo.wkb_bbox(wkb.view_of())       // zero-alloc bbox scan
let gj = geo.parse_wkb(wkb.view_of())?.to_geojson()
```

### Coordinate Reference System transforms (`ST_Transform`)

```blood
let paris = geo.Geometry.Point(geo.Point { x: 2.349902, y: 48.852968 })
let lambert93 = geo.st_transform(paris, "EPSG:4326", "EPSG:2154")?
let web_merc = geo.st_transform(paris, "EPSG:4326", "EPSG:3857")?
let ease2 = geo.st_transform(paris, "EPSG:4326", "EPSG:6933")?

// Also accepts PROJ strings and WKT1/WKT2 definitions directly:
let custom = geo.st_transform(paris, "+proj=longlat", "+proj=utm +zone=31")?
```

### STR R-Tree & SIMD `f64x4` bbox filter

```blood
let tree = geo.RTree.build([
    (0u64, geo.BBox.new(0.0, 0.0, 2.0, 2.0)),
    (1u64, geo.BBox.new(5.0, 5.0, 8.0, 8.0)),
])
let hits = tree.query_bbox(geo.BBox.new(1.0, 1.0, 6.0, 6.0))
let nearest = tree.knn(1.5, 1.5, 1)

// Vectorized 4-wide SIMD bbox filter over columnar min/max arrays:
let row_ids = geo.simd_filter_bbox(min_xs, min_ys, max_xs, max_ys, query_box)
```

### Uber H3 hexagonal indexing & Mapbox Vector Tiles v2.1

```blood
let cell = geo.h3_latlng_to_cell(47.6062, -122.3321, 9)
let neighbors = geo.h3_grid_disk(cell, 1)
let hex_poly = geo.h3_cell_to_boundary(cell)

let tile_box = geo.st_tile_envelope_bbox(10, 164, 357)
let pt_3857 = geo.st_transform(geo.Geometry.Point(geo.Point { x: -122.3321, y: 47.6062 }), "EPSG:4326", "EPSG:3857")?
if geo.st_as_mvt_geom(pt_3857, tile_box, 4096, 64, true) is .Some(mvt_geom) {
    let pbf = geo.encode_mvt_layer(
        "cities",
        4096u32,
        [geo.MvtFeature {
            id: .Some(1)
            geom: mvt_geom
            props: [("name", .String("Seattle")), ("pop", .Int64(749256))]
        }],
    )
}
```

## Module Overview (`namespace geo`)

| Module | Highlights |
|---|---|
| `geometry.blood` | `Point`, `BBox`, `PolygonData`, `Geometry`, `Error`, `parse_wkb`, `encode_wkb`, `wkb_bbox`, `parse_wkt`, `Geometry.to_wkt`, `parse_geojson_geometry`, `Geometry.to_geojson`, `st_point_z`, `st_z`, `st_m`, `st_has_z`, `st_has_m`, `st_zmflag`, `st_force_2d` |
| `spatial.blood` | `st_make_envelope`, `st_npoints`, `st_area`, `st_length`, `st_centroid`, `st_distance`, `st_distance_sphere`, `st_intersects`, `st_contains`, `st_within`, `st_dwithin`, `point_in_ring`, `segments_intersect`, `simd_filter_bbox`, `RTree` (`build`, `query_bbox`, `knn`) |
| `ops.blood` | `st_simplify`, `st_convex_hull`, `st_buffer`, `st_clip_bbox`, `st_intersection`, `st_difference`, `st_union`, `st_point_on_surface`, `st_minimum_rotated_rectangle`, `st_contains_properly`, `st_covers`, `st_covered_by`, `st_touches`, `st_equals`, `st_is_empty`, `st_is_valid`, `st_make_valid`, `st_distance_spheroid`, `st_translate`, `st_scale`, `st_rotate`, `st_flip_coordinates`, `st_dump`, `st_collection_extract` |
| `crs.blood` | `CrsKind` (`parse`, `epsg_code`), `DatumShift` (`osgb36`, `nad27`), `st_transform`, `st_transform_xy`, `transform_point`, `geodetic_to_ecef`, `ecef_to_geodetic`, `helmert_7param`, `crs_to_projjson` |
| `indexing.blood` | `hilbert_xy_u16`, `hilbert_encode_2d`, `hilbert_bbox_u16`, `hilbert_geom_with_extent`, `quadkey_encode`, `geohash_encode`, `s2_cell_encode`, `s2_cell_token`, `hex_cell_encode`, `str_order_indices`, `kdtree_partition_ids`, `spatial_clustering_score`, `st_area_spheroid`, `st_perimeter_spheroid` |
| `h3.blood` | `h3_latlng_to_cell`, `h3_cell_to_latlng`, `h3_is_valid_cell`, `h3_get_resolution`, `h3_get_base_cell_number`, `h3_cell_to_string`, `h3_string_to_cell`, `h3_cell_to_parent`, `h3_cell_to_children`, `h3_grid_disk`, `h3_cell_to_boundary`, `h3_cell_to_boundary_wkt` |
| `mvt.blood` | `MvtValue`, `MvtFeature`, `st_tile_envelope`, `st_tile_envelope_bbox`, `st_as_mvt_geom`, `encode_mvt_layer` |

## Development

```sh
blood pkg fetch
blood check --all-errors
blood lint geo
blood test
```

## License

Apache-2.0 — see [LICENSE](../../LICENSE).
