# mesa-blood

Pure-Blood OpenGL driver infrastructure for Intel gen9 (Skylake / Iris Graphics
550) on Linux. The implementation does not use Mesa's C++ compiler stack, LLVM,
or SPIR-V. C is used only by external test clients and upstream test tools.

This is an incremental driver, not an OpenGL conformant implementation.

## Current scope

- **EGL vendor ICD:** surfaceless EGL 1.5 displays and linear RGBA8 pbuffers,
  OpenGL 2.0/2.1 and OpenGL ES 2.0 contexts, config/context/surface queries,
  binding and lifetime handling, and `__egl_Main` for the system libglvnd.
- **OpenGL subset:** context/error state, strings and integer queries, pixel
  store state, viewport/scissor state, `glClearColor`, color-buffer `glClear`,
  and RGBA/`GL_UNSIGNED_BYTE` `glReadPixels`.
- **Pixel backing:** mapped DRM dumb buffers when the device permits them.
  Only an `EACCES` dumb-create failure selects a real anonymous-`mmap` CPU
  pbuffer. `GL_RENDERER` distinguishes the two backends; neither claims GPU
  rendering.
- **GLSL front end:** desktop GLSL 1.10/1.20 and ES 1.00 parsing, preprocessing,
  public ASTs, and located diagnostics.
- **GLSL shader/program API:** GL 2.x shader creation, counted source strings,
  compilation and info logs, program attach/link/use/delete, deferred
  deletion of current programs and attached shaders, and link-time varying
  compatibility checks.
- **Typed shader IR:** validated scalar/vector/matrix types, SSA values,
  variables, calls, and CFG control flow, including definition dominance.
- **Gen9 encoding:** restricted pure-Blood command/state encoders with exact
  dword tests and atomic validation failures. Fragment and vertex float
  Add/Mul and one smooth location-0 `vec4` varying with PLN interpolation
  encoding are supported; flat, centroid, sample, non-perspective, SIMD16,
  multi-varying, and other operations remain unsupported.
- **Direct i915 transport:** namespaced Linux ABI declarations and direct
  libc `open`/`ioctl`/`mmap` wrappers, GEM/dumb allocation, CPU mappings,
  execbuffer2 construction, relocation flattening, batch upload, submission,
  wait, and cleanup. Real GPU submission has not been enabled.

Window surfaces, GLX, drawing, textures, depth/stencil, presentation, and GPU
rendering are not implemented yet.

## Packages

```text
drm_sys/       libdrm-backed render-node and dumb-buffer transport for EGL
egl_abi/       EGL records, libglvnd ABI tables, and vendor entry points
gl/            OpenGL context, clear/readback, and shader/program state
glsl/          GLSL front end, semantic analysis, and typed-IR lowering
shader_ir/     Backend-neutral typed shader IR and validator
gen9/          Restricted Intel gen9 command and state encoders
i915/          Direct Linux/i915 GEM, mapping, execbuffer, and wait transport
integration/egl_gl/
               C test client and EGL vendor JSON only
integration/gl_shader/
               C shader/program client and EGL vendor JSON
```

## Build and test

Requirements are Blood, a C compiler, and system EGL/GL development libraries.
The EGL client dynamically loads the system `libEGL.so.1` and `libGL.so.1`; it
does not link directly to the Blood vendor library.

The blood compiler must be built from [the blood fork](https://github.com/theoparis/blood/tree/thread-local) - upstream blood does not allow external contributions yet.

```sh
blood check
blood test

blood build egl_abi --emit cdylib \
  -o integration/egl_gl/lib/libEGL_blood.so
cc -std=c11 -Wall -Wextra -Werror integration/egl_gl/client.c -ldl \
  -o integration/egl_gl/client
integration/egl_gl/client integration/egl_gl/blood_egl.json gl
integration/egl_gl/client integration/egl_gl/blood_egl.json es

blood build egl_abi --emit cdylib \
  -o integration/gl_shader/lib/libEGL_blood.so
cc -std=c11 -Wall -Wextra -Werror integration/gl_shader/client.c -ldl \
  -o integration/gl_shader/client
integration/gl_shader/client integration/gl_shader/blood_egl.json
```

The clients perform real clear/scissor/readback and shader/program checks
through system libglvnd. Generated client binaries and libraries are ignored by
Git.

The vendor JSON selects `lib/libEGL_blood.so` relative to its own location.
Implemented GL functions are returned through the vendor `getProcAddress`
callback for libGL dispatch; they are not standalone dynamic `gl*` exports
from the vendor library.

## Hardware and libglvnd limitations

- The available render node is i915 PCI device `0x1927`. In this environment,
  dumb-buffer creation returns `EACCES`, so the clients use anonymous CPU
  backing. No primary node, KMS modesetting, or display access is used.
- libglvnd can replace a null known-GL vendor proc with `noop_func`. A non-null
  public pointer or a successful call through libGL is therefore not evidence
  that the function is implemented. Noop-backed piglit results must not be
  counted as passes, and the driver must not add signature-unsafe universal
  stubs.
- libglvnd can return early for an identical `eglMakeCurrent` binding before
  entering the vendor. The integration client forces a different-surface call
  to test vendor API-mismatch handling and old-binding preservation.
- No dynamic EGL extension is advertised.

## Gen9 submission restrictions

The command encoders are not a license to submit arbitrary batches. In
particular:

- `XY_COLOR_BLT` is not a gen9 render-ring command and is not provided.
- HiZ/stencil modes require companion state encoders and are rejected until
  then.
- VF invalidation, PS-depth-count/timestamp writes, and other unsafe
  PIPE_CONTROL sequences are rejected until their required sequencing exists.
- Vertex buffers/elements, raster depth-offset enables, 48-bit addresses,
  depth-surface alignment metadata, and post-sync destinations are validated.
- Batch-level cache/domain/flush legality, GEM residency/relocations, valid
  relocated GPU addresses, and writable post-sync destinations remain
  transport responsibilities.

The direct i915 transport has deterministic fake-ioctl tests but has not been
used for a real GPU submission. Do not enable a render probe until the
independent transport review and a bounded readback test are complete.

## Piglit

Mesa and piglit reference checkouts are under the ignored `reference/` directory.
Piglit is configured with desktop GL and GLES2 EGL tests and a local waffle
build containing only surfaceless EGL support. A focused system-driver baseline
passed `egl_mesa_platform_surfaceless` (`initialize_display`, `create_window`,
`create_pixmap`, and `create_pbuffer`).

Targeted piglit validation against mesa-blood passed for
`egl_mesa_platform_surfaceless` (`initialize_display` and `create_pbuffer`)
through system libglvnd. No rendering piglit result is claimed: GPU drawing is
not implemented, and noop-backed calls are excluded from any future pass count.
