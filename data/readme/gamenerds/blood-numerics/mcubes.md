# mcubes

Marching cubes: the mesh of the surface where a volume crosses a level. A port of scikit-image's `measure.marching_cubes`, by Lewiner's method without holes, and the older one by Lorensen.

```blood
let s = mcubes.march(volume, [nz, ny, nx], mcubes.Options { level: .Some(0.0), spacing: [0.5; 3] })?
// s.vertices and s.normals: three numbers for each vertex; s.faces: three vertices for each triangle
```

`volume` is a list of `f32`, the last axis running fastest. `march_masked` leaves out the cells a mask leaves out. The options are those of scikit-image: `level`, `spacing`, `gradient`, `step`, `allow_degenerate`, `method`.

Of 20 volumes compared with scikit-image 0.26 on a Mac, 18 gave the same mesh. The other two are whole numbers with many exact ties, where the last bit of rounding picks another of two valid triangulations.
