---
title: std/mime
description: MIME types from file extensions. 2 public items, generated from blood's own signatures and doc comments.
---

Generated with `blood map --sig --docs` from blood 0.0.19. Parameters borrow unless the signature says `mut` or `move`. Look one up offline with `blood show --docs NAME`.

| File | Items |
|---|---|
| [std/mime.blood](#std-mime-blood) | 2 |

## std/mime.blood

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-mime-from_extension"><a class="ref-name" href="#std-mime-from_extension">std.mime.from_extension</a></div>

```blood sig
pub fn from_extension(ext: str) -> Option<str> from {}
```

Returns the bare `type/subtype` media type for `ext`, matching ASCII case-insensitively.

<div class="ref-item" id="std-mime-from_path"><a class="ref-name" href="#std-mime-from_path">std.mime.from_path</a></div>

```blood sig
pub fn from_path(path: str) -> Option<str> from {}
```

Returns the bare `type/subtype` media type for `path`'s final extension, matching ASCII case-insensitively.

