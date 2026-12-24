# blood-geoio (`geoio`)

Pure-[Blood](https://github.com/anomalyco/blood) (zero `unsafe`, zero FFI, zero GDAL/OGR/libsqlite3/FlatBuffers) geospatial format I/O package for **GeoJSON / GeoJSONSeq**, **FlatGeobuf v3**, **OGC GeoPackage 1.3.1**, **ESRI Shapefile** (`.shp`/`.shx`/`.dbf`/`.prj` & `.shp.zip`), **KML 2.2**, **GPX 1.1**, **Cloud-Optimized GeoTIFF (COG)**, and **GeoParquet 1.0 / 1.1 / 2.0** metadata & Hilbert/bbox utilities.

Composes Blood's geospatial and systems ecosystem:
- [`geo`](../geo/README.md) (workspace sibling) for OGC geometries, WKB/WKT/GeoJSON codecs, CRS transforms (`ST_Transform`), PROJJSON, Hilbert/Quadkey/STR spatial indexing.
- [`blood-data`](https://github.com/adonm/blood-data) (`pkg/s3fifo`) for scan-resistant ranged reads, coalesced multi-tile batch fetches, and zero-extraction `.shp.zip` archive virtual folders.
- `bsqlite` (pure-Blood SQLite 3) for streaming OGC GeoPackage 1.3.1 read/write.
- `xml` (pure-Blood streaming XML scanner) for KML 2.2 & GPX 1.1.

## Features

- **Self-Contained Tabular Feature Model (`table.blood`)** — Clean standalone `FieldType`, `Field`, `FieldValue`, `FeatureRow`, and `FeatureTable` with canonical ISO WKB geometry storage and zero external tabular engine dependencies.
- **GeoJSON & GeoJSONSeq (`geojson.blood`)** — RFC 7946 `FeatureCollection` and RFC 8142 NDJSONSeq/GeoJSONSeq zero-alloc `std.json.Cursor` reader & writer with bbox filtering.
- **FlatGeobuf v3 (`flatgeobuf.blood`)** — Native FlatBuffers table reader/writer with Hilbert-ordered features, Packed Hilbert R-Tree spatial index, in-memory `read_flatgeobuf_bytes`, and ranged `read_flatgeobuf_ranged` over `s3fifo.ObjectCache`.
- **OGC GeoPackage 1.3.1 (`geopackage.blood`)** — Streaming `bsqlite.Statement` reader (2048-row batches) and transactional writer with OGC GPB envelope encoding/decoding (`encode_gpb_blob` / `decode_gpb_blob`), GPB bbox pushdown, layer inspection (`list_gpkg_layers_*`), in-memory (`MemFs`) and direct on-disk (`read_gpkg_file` / `write_gpkg_file`) paths.
- **ESRI Shapefile (`shapefile.blood`)** — Native `.shp` / `.shx` / `.dbf` (dBASE III) / `.prj` reader & writer (`write_shapefile_bundle`, `read_shapefile_bytes`) with CW/CCW ring-orientation handling and zero-extraction `.shp.zip` reading (`read_shapefile_uri`) via `s3fifo.ObjectCache`.
- **KML 2.2 & GPX 1.1 (`kml_gpx.blood`)** — Streaming `xml.Scanner` readers and writers for KML Placemarks (Points, LineStrings, Polygons with holes, MultiGeometry) and GPX waypoints, tracks, and routes (`<wpt>`, `<trk>`, `<rte>`).
- **Cloud-Optimized GeoTIFF / COG (`geotiff.blood`)** — Classic TIFF (42) + BigTIFF (43) metadata inspection (`inspect_geotiff_bytes`, `inspect_geotiff_ranged`, `inspect_geotiff_overview_ranged`), None / pure-Blood TIFF LZW / Deflate (zlib) / ZSTD tile decompression, multi-band (Grayscale / RGB / RGBA) & native pixel dtypes (`UInt8/16/32/64`, `Int8/16/32/64`, `Float32/64`), automatic 2x COG pyramid overview generation, Nearest/Bilinear/Cubic/Average resampling (`resample_multiband_grid`), bbox-pruned ranged reads (`read_geotiff_ranged`, `read_geotiff_window_f64`, `read_geotiff_window_multiband_f64`), and CRS reprojection/warping (`warp_geotiff_ranged`).
- **GeoParquet 1.0 / 1.1 / 2.0 Metadata & Spatial Utilities (`geoparquet.blood`)** — Pure `"geo"` JSON metadata parser & serializer (`parse_geoparquet_meta`, `serialize_geoparquet_meta`, `build_geoparquet_meta`, `GeoParquetVersion`, `GeoParquetMeta`, `GeoColumnMeta`, `GeoColumnCovering`), best-practices auditor (`audit_geoparquet_meta`), Hilbert/Quadkey/STR spatial sorting (`hilbert_sort_indices`, `spatial_sort_indices`, `sort_feature_table`), and bbox utilities (`compute_feature_bboxes`, `add_bbox_columns`, `strip_bbox_columns`, `filter_table_bbox`, `wkb_geom_type_label`).

## Installation

Add `geoio` to your Blood package (targets Blood `v0.0.22`):

```sh
blood pkg add --name geoio --path pkg/geoio github:adonm/blood-geo@v0.3.0 --caps Clock --caps Fs --caps Stdio --caps Scheduler
```

Or add the dependency directly in `package.blood`:

```blood
deps: [
    Dep {
        name: "geoio"
        source: .Git { url: "https://github.com/adonm/blood-geo.git", tag: "v0.3.0", path: "pkg/geoio" }
        caps: [.Clock, .Fs, .Stdio, .Scheduler]
    }
]
```

## Usage

### Build a `FeatureTable` & roundtrip across formats

```blood
let table = geoio.FeatureTable.new([
    geoio.Field { name: "id", ty: .Int64 },
    geoio.Field { name: "name", ty: .Text },
    geoio.Field { name: "geometry", ty: .Bytes },
])
table.push_row([
    .Int64(1),
    .Text("Seattle"),
    geoio.FieldValue.from_geometry(.Point(geo.Point { x: -122.33, y: 47.61 })),
])

// GeoJSON & GeoJSONSeq
let gj = geoio.write_geojson_bytes(table, "geometry", false)?
let from_gj = geoio.read_geojson_bytes(gj.view_of(), .None)?

// FlatGeobuf v3 with Packed Hilbert R-Tree spatial index
let fgb = geoio.write_flatgeobuf_bytes(table, "geometry", true)?
let hits = geoio.read_flatgeobuf_bytes(fgb.view_of(), .Some(geo.BBox.new(-123.0, 47.0, -121.0, 48.0)))?

// OGC GeoPackage 1.3.1 (in-memory or on-disk)
let gpkg = geoio.write_geopackage_bytes(table, "cities", "geometry", 4326)?
let layers = geoio.list_gpkg_layers_bytes(gpkg.view_of())?
let from_gpkg = geoio.read_geopackage_bytes(gpkg.view_of(), .Some("cities"), .None)?

// ESRI Shapefile bundle (.shp/.shx/.dbf/.prj)
let shp = geoio.write_shapefile_bundle(table, "geometry")?
let from_shp = geoio.read_shapefile_bytes(shp.shp.view_of(), .Some(shp.dbf.view_of()), .None)?

// KML 2.2 & GPX 1.1
let kml = geoio.write_kml_bytes(table, "geometry")?
let gpx = geoio.write_gpx_bytes(table, "geometry")?
```

### Cloud-Optimized GeoTIFF (COG) & Ranged `s3fifo.ObjectCache` Reads

```blood
let cog = geoio.write_geotiff_cog_with_options(
    64,
    64,
    rgb_pixels.view_of(),
    geoio.GeoTiffWriteOptions {
        tile_size: 32
        origin_x: -123.0
        origin_y: 49.0
        pixel_w: 0.05
        pixel_h_abs: 0.05
        epsg: 4326
        compression: 50000u16 // ZSTD
        bands: 3
        bits_per_sample: 8
        sample_format: 1u16
        build_overviews: true
    },
)?

let meta = geoio.inspect_geotiff_bytes(cog.view_of())?
```

### GeoParquet 1.0 / 1.1 / 2.0 Metadata & Hilbert Sorting

```blood
let sorted = geoio.sort_feature_table(table, "geometry", .Hilbert, 12u32, 65536)?
let meta = geoio.build_geoparquet_meta(
    sorted,
    geoio.GeoParquetMetaOptions { version: .V2_0, geom_col: "geometry", crs: "EPSG:4326" },
)?
let geo_json = geoio.serialize_geoparquet_meta(meta)
let parsed = geoio.parse_geoparquet_meta(geo_json)?
```

## Module Overview (`namespace geoio`)

| Module | Highlights |
|---|---|
| `error.blood` | `Error` (`Store`, `Geo`, `Unsupported`, `Invalid`), `Error.message` |
| `table.blood` | `FieldType`, `Field`, `FieldValue`, `FeatureRow`, `FeatureTable`, `detect_geom_col`, `format_f64_clean` |
| `geojson.blood` | `parse_geojson_geom_cur`, `read_geojson_bytes`, `write_geojson_bytes` |
| `flatgeobuf.blood` | `read_flatgeobuf_bytes`, `read_flatgeobuf_ranged`, `write_flatgeobuf_bytes` |
| `geopackage.blood` | `GpkgLayerInfo`, `DEFAULT_BATCH_ROWS`, `decode_gpb_blob`, `encode_gpb_blob`, `list_gpkg_layers_{bytes,file}`, `read_geopackage_bytes`, `read_gpkg_{bytes,file}`, `read_gpkg_batches_{bytes,file}`, `write_geopackage_bytes`, `write_gpkg_file` |
| `shapefile.blood` | `ShapefileBundle`, `read_shapefile_bytes`, `read_shapefile_uri`, `write_shapefile_bundle` |
| `kml_gpx.blood` | `read_kml_bytes`, `write_kml_bytes`, `read_gpx_bytes`, `write_gpx_bytes` |
| `geotiff.blood` | `GeoTiffMeta`, `RasterResample`, `GeoTiffWriteOptions`, `RasterWarpOptions`, `inspect_geotiff_{bytes,overview_bytes,ranged,overview_ranged}`, `decompress_tiff_lzw`, `read_geotiff_ranged`, `read_geotiff_ranged_ext`, `read_geotiff_window_{f64,multiband_f64}`, `resample_multiband_grid`, `write_geotiff_cog_{bytes,with_options}`, `warp_geotiff_ranged` |
| `geoparquet.blood` | `SpatialSort`, `GeoParquetVersion`, `GeoParquetMetaOptions`, `GeoParquetAuditContext`, `GeoColumnCovering`, `GeoColumnMeta`, `GeoParquetMeta`, `GeoCheckItem`, `parse_geoparquet_meta`, `serialize_geoparquet_meta`, `build_geoparquet_meta`, `audit_geoparquet_meta`, `wkb_geom_type_label`, `iso_geom_type_label`, `compute_feature_bboxes`, `hilbert_sort_indices`, `spatial_sort_indices`, `sort_feature_table`, `add_bbox_columns`, `strip_bbox_columns`, `filter_table_bbox` |

## Development

```sh
blood pkg fetch
blood check --all-errors
blood lint geoio
blood test
```

## License

Apache-2.0 — see [LICENSE](../../LICENSE).
