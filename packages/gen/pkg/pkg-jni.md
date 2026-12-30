---
title: jni
description: Early. Java Native Interface bindings. 186 public items.
---

```sh
blood pkg add jni
```

This page has the README from [pkg/jni](https://github.com/anomalyco/blood/tree/v0.0.27/pkg/jni) at v0.0.27, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

Minimal, opt-in pure-Blood JNI 1.6 `JNIEnv*` vtable bindings (`namespace jni`).

- **Zero C sources:** declares `ffi: Ffi { symbols: ["@indirect"] }` and dispatches through `priv`-op `@indirect` calls on `JniCall` (since `std.ffi.CFn<F>` is held as data).
- **Capabilities:** `caps: []`, `deps: []` (depend on it with `Dep { name: "jni", allow_ffi: true }`). Every wrapper requires `std.Unsafe` (for raw vtable pointer reads) and `JniCall`, so only a local package declaring `ffi` can wire them (`provide { std.Unsafe } { provide { jni.JniCall } { .. } }`).
- **Types (64-bit little-endian):** transparent 64-bit handles (`JniEnv`, `JavaVm`, `JClass`, `JObject`, `JString`, `JByteArray`, `JMethodId`, `JFieldId`), linear owning refs (`LocalRef`, `GlobalRef`), little-endian 8-byte `JValue`, and `JniError`.
- **Safety boundaries:** checks null `JNIEnv*`, null required refs, negative/overflowing indices, embedded NUL bytes (`JniError.EmbeddedNul`), and malformed UTF-8 (`JniError.InvalidUtf8`) before reading the vtable, and encodes supplementary scalars (`U+10000..=U+10FFFF`) as 6-byte JNI Modified UTF-8 surrogate pairs. Callers must call `exception_check` / `exception_clear` after throwing JNI calls before making further JNI calls.

## API

Generated with `blood map` and `blood show` from blood 0.0.27. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="jni-GlobalRef"><a class="ref-name" href="#jni-GlobalRef">jni.GlobalRef</a><a class="ref-of" href="#of-jni-GlobalRef">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L207" target="_blank" rel="noopener" title="jni.GlobalRef on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub linear struct jni.GlobalRef
```

Linear owning JNI global reference; consume via `delete_global_ref` or `GlobalRef.into_raw`.

<div class="ref-members" id="of-jni-GlobalRef">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="jni-GlobalRef-as_object" data-of="jni.GlobalRef"><a class="ref-name" href="#jni-GlobalRef-as_object">jni.GlobalRef.as_object</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L212" target="_blank" rel="noopener" title="jni.GlobalRef.as_object on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.GlobalRef.as_object(r: GlobalRef) -> JObject
```

<div class="ref-item" id="jni-GlobalRef-from_raw" data-of="jni.GlobalRef"><a class="ref-name" href="#jni-GlobalRef-from_raw">jni.GlobalRef.from_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L209" target="_blank" rel="noopener" title="jni.GlobalRef.from_raw on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.GlobalRef.from_raw(raw: u64) -> GlobalRef needs { std.Unsafe }
```

<div class="ref-item" id="jni-GlobalRef-into_raw" data-of="jni.GlobalRef"><a class="ref-name" href="#jni-GlobalRef-into_raw">jni.GlobalRef.into_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L213" target="_blank" rel="noopener" title="jni.GlobalRef.into_raw on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.GlobalRef.into_raw(move r: GlobalRef) -> u64
```

<div class="ref-item" id="jni-GlobalRef-is_null" data-of="jni.GlobalRef"><a class="ref-name" href="#jni-GlobalRef-is_null">jni.GlobalRef.is_null</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L211" target="_blank" rel="noopener" title="jni.GlobalRef.is_null on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.GlobalRef.is_null(r: GlobalRef) -> bool
```

<div class="ref-item" id="jni-GlobalRef-raw" data-of="jni.GlobalRef"><a class="ref-name" href="#jni-GlobalRef-raw">jni.GlobalRef.raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L210" target="_blank" rel="noopener" title="jni.GlobalRef.raw on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.GlobalRef.raw(r: GlobalRef) -> u64
```

</div>

<div class="ref-item" id="jni-JavaVm"><a class="ref-name" href="#jni-JavaVm">jni.JavaVm</a><a class="ref-of" href="#of-jni-JavaVm">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L122" target="_blank" rel="noopener" title="jni.JavaVm on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub struct jni.JavaVm
```

Borrowed `JavaVM *` pointer (process-wide in JNI).

<div class="ref-members" id="of-jni-JavaVm">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="jni-JavaVm-from_raw" data-of="jni.JavaVm"><a class="ref-name" href="#jni-JavaVm-from_raw">jni.JavaVm.from_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L124" target="_blank" rel="noopener" title="jni.JavaVm.from_raw on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.JavaVm.from_raw(raw: u64) -> JavaVm needs { std.Unsafe }
```

<div class="ref-item" id="jni-JavaVm-is_null" data-of="jni.JavaVm"><a class="ref-name" href="#jni-JavaVm-is_null">jni.JavaVm.is_null</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L126" target="_blank" rel="noopener" title="jni.JavaVm.is_null on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.JavaVm.is_null(vm: JavaVm) -> bool
```

<div class="ref-item" id="jni-JavaVm-null" data-of="jni.JavaVm"><a class="ref-name" href="#jni-JavaVm-null">jni.JavaVm.null</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L127" target="_blank" rel="noopener" title="jni.JavaVm.null on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.JavaVm.null() -> JavaVm
```

<div class="ref-item" id="jni-JavaVm-raw" data-of="jni.JavaVm"><a class="ref-name" href="#jni-JavaVm-raw">jni.JavaVm.raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L125" target="_blank" rel="noopener" title="jni.JavaVm.raw on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.JavaVm.raw(vm: JavaVm) -> u64
```

</div>

<div class="ref-item" id="jni-JByteArray"><a class="ref-name" href="#jni-JByteArray">jni.JByteArray</a><a class="ref-of" href="#of-jni-JByteArray">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L164" target="_blank" rel="noopener" title="jni.JByteArray on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub struct jni.JByteArray
```

Non-owning `jbyteArray` handle.

<div class="ref-members" id="of-jni-JByteArray">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="jni-JByteArray-as_object" data-of="jni.JByteArray"><a class="ref-name" href="#jni-JByteArray-as_object">jni.JByteArray.as_object</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L170" target="_blank" rel="noopener" title="jni.JByteArray.as_object on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.JByteArray.as_object(a: JByteArray) -> JObject
```

<div class="ref-item" id="jni-JByteArray-from_raw" data-of="jni.JByteArray"><a class="ref-name" href="#jni-JByteArray-from_raw">jni.JByteArray.from_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L166" target="_blank" rel="noopener" title="jni.JByteArray.from_raw on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.JByteArray.from_raw(raw: u64) -> JByteArray needs { std.Unsafe }
```

<div class="ref-item" id="jni-JByteArray-is_null" data-of="jni.JByteArray"><a class="ref-name" href="#jni-JByteArray-is_null">jni.JByteArray.is_null</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L168" target="_blank" rel="noopener" title="jni.JByteArray.is_null on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.JByteArray.is_null(a: JByteArray) -> bool
```

<div class="ref-item" id="jni-JByteArray-null" data-of="jni.JByteArray"><a class="ref-name" href="#jni-JByteArray-null">jni.JByteArray.null</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L169" target="_blank" rel="noopener" title="jni.JByteArray.null on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.JByteArray.null() -> JByteArray
```

<div class="ref-item" id="jni-JByteArray-raw" data-of="jni.JByteArray"><a class="ref-name" href="#jni-JByteArray-raw">jni.JByteArray.raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L167" target="_blank" rel="noopener" title="jni.JByteArray.raw on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.JByteArray.raw(a: JByteArray) -> u64
```

</div>

<div class="ref-item" id="jni-JClass"><a class="ref-name" href="#jni-JClass">jni.JClass</a><a class="ref-of" href="#of-jni-JClass">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L132" target="_blank" rel="noopener" title="jni.JClass on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub struct jni.JClass
```

Non-owning `jclass` handle.

<div class="ref-members" id="of-jni-JClass">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="jni-JClass-as_object" data-of="jni.JClass"><a class="ref-name" href="#jni-JClass-as_object">jni.JClass.as_object</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L138" target="_blank" rel="noopener" title="jni.JClass.as_object on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.JClass.as_object(c: JClass) -> JObject
```

<div class="ref-item" id="jni-JClass-from_raw" data-of="jni.JClass"><a class="ref-name" href="#jni-JClass-from_raw">jni.JClass.from_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L134" target="_blank" rel="noopener" title="jni.JClass.from_raw on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.JClass.from_raw(raw: u64) -> JClass needs { std.Unsafe }
```

<div class="ref-item" id="jni-JClass-is_null" data-of="jni.JClass"><a class="ref-name" href="#jni-JClass-is_null">jni.JClass.is_null</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L136" target="_blank" rel="noopener" title="jni.JClass.is_null on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.JClass.is_null(c: JClass) -> bool
```

<div class="ref-item" id="jni-JClass-null" data-of="jni.JClass"><a class="ref-name" href="#jni-JClass-null">jni.JClass.null</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L137" target="_blank" rel="noopener" title="jni.JClass.null on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.JClass.null() -> JClass
```

<div class="ref-item" id="jni-JClass-raw" data-of="jni.JClass"><a class="ref-name" href="#jni-JClass-raw">jni.JClass.raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L135" target="_blank" rel="noopener" title="jni.JClass.raw on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.JClass.raw(c: JClass) -> u64
```

</div>

<div class="ref-item" id="jni-JFieldId"><a class="ref-name" href="#jni-JFieldId">jni.JFieldId</a><a class="ref-of" href="#of-jni-JFieldId">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L185" target="_blank" rel="noopener" title="jni.JFieldId on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub struct jni.JFieldId
```

Non-owning `jfieldID` handle.

<div class="ref-members" id="of-jni-JFieldId">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="jni-JFieldId-from_raw" data-of="jni.JFieldId"><a class="ref-name" href="#jni-JFieldId-from_raw">jni.JFieldId.from_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L187" target="_blank" rel="noopener" title="jni.JFieldId.from_raw on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.JFieldId.from_raw(raw: u64) -> JFieldId needs { std.Unsafe }
```

<div class="ref-item" id="jni-JFieldId-is_null" data-of="jni.JFieldId"><a class="ref-name" href="#jni-JFieldId-is_null">jni.JFieldId.is_null</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L189" target="_blank" rel="noopener" title="jni.JFieldId.is_null on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.JFieldId.is_null(f: JFieldId) -> bool
```

<div class="ref-item" id="jni-JFieldId-null" data-of="jni.JFieldId"><a class="ref-name" href="#jni-JFieldId-null">jni.JFieldId.null</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L190" target="_blank" rel="noopener" title="jni.JFieldId.null on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.JFieldId.null() -> JFieldId
```

<div class="ref-item" id="jni-JFieldId-raw" data-of="jni.JFieldId"><a class="ref-name" href="#jni-JFieldId-raw">jni.JFieldId.raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L188" target="_blank" rel="noopener" title="jni.JFieldId.raw on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.JFieldId.raw(f: JFieldId) -> u64
```

</div>

<div class="ref-item" id="jni-JMethodId"><a class="ref-name" href="#jni-JMethodId">jni.JMethodId</a><a class="ref-of" href="#of-jni-JMethodId">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L175" target="_blank" rel="noopener" title="jni.JMethodId on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub struct jni.JMethodId
```

Non-owning `jmethodID` handle.

<div class="ref-members" id="of-jni-JMethodId">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="jni-JMethodId-from_raw" data-of="jni.JMethodId"><a class="ref-name" href="#jni-JMethodId-from_raw">jni.JMethodId.from_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L177" target="_blank" rel="noopener" title="jni.JMethodId.from_raw on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.JMethodId.from_raw(raw: u64) -> JMethodId needs { std.Unsafe }
```

<div class="ref-item" id="jni-JMethodId-is_null" data-of="jni.JMethodId"><a class="ref-name" href="#jni-JMethodId-is_null">jni.JMethodId.is_null</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L179" target="_blank" rel="noopener" title="jni.JMethodId.is_null on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.JMethodId.is_null(m: JMethodId) -> bool
```

<div class="ref-item" id="jni-JMethodId-null" data-of="jni.JMethodId"><a class="ref-name" href="#jni-JMethodId-null">jni.JMethodId.null</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L180" target="_blank" rel="noopener" title="jni.JMethodId.null on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.JMethodId.null() -> JMethodId
```

<div class="ref-item" id="jni-JMethodId-raw" data-of="jni.JMethodId"><a class="ref-name" href="#jni-JMethodId-raw">jni.JMethodId.raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L178" target="_blank" rel="noopener" title="jni.JMethodId.raw on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.JMethodId.raw(m: JMethodId) -> u64
```

</div>

<div class="ref-item" id="jni-JniEnv"><a class="ref-name" href="#jni-JniEnv">jni.JniEnv</a><a class="ref-of" href="#of-jni-JniEnv">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L112" target="_blank" rel="noopener" title="jni.JniEnv on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub struct jni.JniEnv
```

Borrowed `JNIEnv *` pointer (thread-local in JNI).

<div class="ref-members" id="of-jni-JniEnv">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="jni-JniEnv-from_raw" data-of="jni.JniEnv"><a class="ref-name" href="#jni-JniEnv-from_raw">jni.JniEnv.from_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L114" target="_blank" rel="noopener" title="jni.JniEnv.from_raw on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.JniEnv.from_raw(raw: u64) -> JniEnv needs { std.Unsafe }
```

<div class="ref-item" id="jni-JniEnv-is_null" data-of="jni.JniEnv"><a class="ref-name" href="#jni-JniEnv-is_null">jni.JniEnv.is_null</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L116" target="_blank" rel="noopener" title="jni.JniEnv.is_null on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.JniEnv.is_null(e: JniEnv) -> bool
```

<div class="ref-item" id="jni-JniEnv-null" data-of="jni.JniEnv"><a class="ref-name" href="#jni-JniEnv-null">jni.JniEnv.null</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L117" target="_blank" rel="noopener" title="jni.JniEnv.null on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.JniEnv.null() -> JniEnv
```

<div class="ref-item" id="jni-JniEnv-raw" data-of="jni.JniEnv"><a class="ref-name" href="#jni-JniEnv-raw">jni.JniEnv.raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L115" target="_blank" rel="noopener" title="jni.JniEnv.raw on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.JniEnv.raw(e: JniEnv) -> u64
```

</div>

<div class="ref-item" id="jni-JObject"><a class="ref-name" href="#jni-JObject">jni.JObject</a><a class="ref-of" href="#of-jni-JObject">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L143" target="_blank" rel="noopener" title="jni.JObject on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub struct jni.JObject
```

Non-owning `jobject` handle.

<div class="ref-members" id="of-jni-JObject">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="jni-JObject-from_raw" data-of="jni.JObject"><a class="ref-name" href="#jni-JObject-from_raw">jni.JObject.from_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L145" target="_blank" rel="noopener" title="jni.JObject.from_raw on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.JObject.from_raw(raw: u64) -> JObject needs { std.Unsafe }
```

<div class="ref-item" id="jni-JObject-is_null" data-of="jni.JObject"><a class="ref-name" href="#jni-JObject-is_null">jni.JObject.is_null</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L147" target="_blank" rel="noopener" title="jni.JObject.is_null on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.JObject.is_null(o: JObject) -> bool
```

<div class="ref-item" id="jni-JObject-null" data-of="jni.JObject"><a class="ref-name" href="#jni-JObject-null">jni.JObject.null</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L148" target="_blank" rel="noopener" title="jni.JObject.null on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.JObject.null() -> JObject
```

<div class="ref-item" id="jni-JObject-raw" data-of="jni.JObject"><a class="ref-name" href="#jni-JObject-raw">jni.JObject.raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L146" target="_blank" rel="noopener" title="jni.JObject.raw on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.JObject.raw(o: JObject) -> u64
```

</div>

<div class="ref-item" id="jni-JString"><a class="ref-name" href="#jni-JString">jni.JString</a><a class="ref-of" href="#of-jni-JString">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L153" target="_blank" rel="noopener" title="jni.JString on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub struct jni.JString
```

Non-owning `jstring` handle.

<div class="ref-members" id="of-jni-JString">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="jni-JString-as_object" data-of="jni.JString"><a class="ref-name" href="#jni-JString-as_object">jni.JString.as_object</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L159" target="_blank" rel="noopener" title="jni.JString.as_object on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.JString.as_object(s: JString) -> JObject
```

<div class="ref-item" id="jni-JString-from_raw" data-of="jni.JString"><a class="ref-name" href="#jni-JString-from_raw">jni.JString.from_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L155" target="_blank" rel="noopener" title="jni.JString.from_raw on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.JString.from_raw(raw: u64) -> JString needs { std.Unsafe }
```

<div class="ref-item" id="jni-JString-is_null" data-of="jni.JString"><a class="ref-name" href="#jni-JString-is_null">jni.JString.is_null</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L157" target="_blank" rel="noopener" title="jni.JString.is_null on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.JString.is_null(s: JString) -> bool
```

<div class="ref-item" id="jni-JString-null" data-of="jni.JString"><a class="ref-name" href="#jni-JString-null">jni.JString.null</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L158" target="_blank" rel="noopener" title="jni.JString.null on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.JString.null() -> JString
```

<div class="ref-item" id="jni-JString-raw" data-of="jni.JString"><a class="ref-name" href="#jni-JString-raw">jni.JString.raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L156" target="_blank" rel="noopener" title="jni.JString.raw on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.JString.raw(s: JString) -> u64
```

</div>

<div class="ref-item" id="jni-JValue"><a class="ref-name" href="#jni-JValue">jni.JValue</a><a class="ref-of" href="#of-jni-JValue">19 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L222" target="_blank" rel="noopener" title="jni.JValue on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub struct jni.JValue
```

8-byte JNI `jvalue` union slot on 64-bit little-endian targets (`aarch64` / `x86_64`).
Narrower values occupy the low bytes with unused upper bits zeroed.

<div class="ref-members" id="of-jni-JValue">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="jni-JValue-as_bool" data-of="jni.JValue"><a class="ref-name" href="#jni-JValue-as_bool">jni.JValue.as_bool</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L238" target="_blank" rel="noopener" title="jni.JValue.as_bool on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.JValue.as_bool(v: JValue) -> bool
```

<div class="ref-item" id="jni-JValue-as_f32" data-of="jni.JValue"><a class="ref-name" href="#jni-JValue-as_f32">jni.JValue.as_f32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L244" target="_blank" rel="noopener" title="jni.JValue.as_f32 on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.JValue.as_f32(v: JValue) -> f32
```

<div class="ref-item" id="jni-JValue-as_f64" data-of="jni.JValue"><a class="ref-name" href="#jni-JValue-as_f64">jni.JValue.as_f64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L245" target="_blank" rel="noopener" title="jni.JValue.as_f64 on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.JValue.as_f64(v: JValue) -> f64
```

<div class="ref-item" id="jni-JValue-as_i16" data-of="jni.JValue"><a class="ref-name" href="#jni-JValue-as_i16">jni.JValue.as_i16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L241" target="_blank" rel="noopener" title="jni.JValue.as_i16 on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.JValue.as_i16(v: JValue) -> i16
```

<div class="ref-item" id="jni-JValue-as_i32" data-of="jni.JValue"><a class="ref-name" href="#jni-JValue-as_i32">jni.JValue.as_i32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L242" target="_blank" rel="noopener" title="jni.JValue.as_i32 on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.JValue.as_i32(v: JValue) -> i32
```

<div class="ref-item" id="jni-JValue-as_i64" data-of="jni.JValue"><a class="ref-name" href="#jni-JValue-as_i64">jni.JValue.as_i64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L243" target="_blank" rel="noopener" title="jni.JValue.as_i64 on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.JValue.as_i64(v: JValue) -> i64
```

<div class="ref-item" id="jni-JValue-as_i8" data-of="jni.JValue"><a class="ref-name" href="#jni-JValue-as_i8">jni.JValue.as_i8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L239" target="_blank" rel="noopener" title="jni.JValue.as_i8 on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.JValue.as_i8(v: JValue) -> i8
```

<div class="ref-item" id="jni-JValue-as_u16" data-of="jni.JValue"><a class="ref-name" href="#jni-JValue-as_u16">jni.JValue.as_u16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L240" target="_blank" rel="noopener" title="jni.JValue.as_u16 on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.JValue.as_u16(v: JValue) -> u16
```

<div class="ref-item" id="jni-JValue-from_bool" data-of="jni.JValue"><a class="ref-name" href="#jni-JValue-from_bool">jni.JValue.from_bool</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L224" target="_blank" rel="noopener" title="jni.JValue.from_bool on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.JValue.from_bool(v: bool) -> JValue
```

<div class="ref-item" id="jni-JValue-from_f32" data-of="jni.JValue"><a class="ref-name" href="#jni-JValue-from_f32">jni.JValue.from_f32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L232" target="_blank" rel="noopener" title="jni.JValue.from_f32 on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.JValue.from_f32(v: f32) -> JValue
```

<div class="ref-item" id="jni-JValue-from_f64" data-of="jni.JValue"><a class="ref-name" href="#jni-JValue-from_f64">jni.JValue.from_f64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L233" target="_blank" rel="noopener" title="jni.JValue.from_f64 on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.JValue.from_f64(v: f64) -> JValue
```

<div class="ref-item" id="jni-JValue-from_i16" data-of="jni.JValue"><a class="ref-name" href="#jni-JValue-from_i16">jni.JValue.from_i16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L229" target="_blank" rel="noopener" title="jni.JValue.from_i16 on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.JValue.from_i16(v: i16) -> JValue
```

<div class="ref-item" id="jni-JValue-from_i32" data-of="jni.JValue"><a class="ref-name" href="#jni-JValue-from_i32">jni.JValue.from_i32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L230" target="_blank" rel="noopener" title="jni.JValue.from_i32 on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.JValue.from_i32(v: i32) -> JValue
```

<div class="ref-item" id="jni-JValue-from_i64" data-of="jni.JValue"><a class="ref-name" href="#jni-JValue-from_i64">jni.JValue.from_i64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L231" target="_blank" rel="noopener" title="jni.JValue.from_i64 on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.JValue.from_i64(v: i64) -> JValue
```

<div class="ref-item" id="jni-JValue-from_i8" data-of="jni.JValue"><a class="ref-name" href="#jni-JValue-from_i8">jni.JValue.from_i8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L227" target="_blank" rel="noopener" title="jni.JValue.from_i8 on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.JValue.from_i8(v: i8) -> JValue
```

<div class="ref-item" id="jni-JValue-from_obj" data-of="jni.JValue"><a class="ref-name" href="#jni-JValue-from_obj">jni.JValue.from_obj</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L234" target="_blank" rel="noopener" title="jni.JValue.from_obj on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.JValue.from_obj(v: JObject) -> JValue
```

<div class="ref-item" id="jni-JValue-from_u16" data-of="jni.JValue"><a class="ref-name" href="#jni-JValue-from_u16">jni.JValue.from_u16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L228" target="_blank" rel="noopener" title="jni.JValue.from_u16 on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.JValue.from_u16(v: u16) -> JValue
```

<div class="ref-item" id="jni-JValue-null" data-of="jni.JValue"><a class="ref-name" href="#jni-JValue-null">jni.JValue.null</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L235" target="_blank" rel="noopener" title="jni.JValue.null on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.JValue.null() -> JValue
```

<div class="ref-item" id="jni-JValue-raw" data-of="jni.JValue"><a class="ref-name" href="#jni-JValue-raw">jni.JValue.raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L236" target="_blank" rel="noopener" title="jni.JValue.raw on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.JValue.raw(v: JValue) -> u64
```

</div>

<div class="ref-item" id="jni-LocalRef"><a class="ref-name" href="#jni-LocalRef">jni.LocalRef</a><a class="ref-of" href="#of-jni-LocalRef">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L194" target="_blank" rel="noopener" title="jni.LocalRef on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub linear struct jni.LocalRef
```

Linear owning JNI local reference; consume via `delete_local_ref` or `LocalRef.into_raw`.

<div class="ref-members" id="of-jni-LocalRef">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="jni-LocalRef-as_object" data-of="jni.LocalRef"><a class="ref-name" href="#jni-LocalRef-as_object">jni.LocalRef.as_object</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L199" target="_blank" rel="noopener" title="jni.LocalRef.as_object on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.LocalRef.as_object(r: LocalRef) -> JObject
```

<div class="ref-item" id="jni-LocalRef-from_raw" data-of="jni.LocalRef"><a class="ref-name" href="#jni-LocalRef-from_raw">jni.LocalRef.from_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L196" target="_blank" rel="noopener" title="jni.LocalRef.from_raw on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.LocalRef.from_raw(raw: u64) -> LocalRef needs { std.Unsafe }
```

<div class="ref-item" id="jni-LocalRef-into_raw" data-of="jni.LocalRef"><a class="ref-name" href="#jni-LocalRef-into_raw">jni.LocalRef.into_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L200" target="_blank" rel="noopener" title="jni.LocalRef.into_raw on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.LocalRef.into_raw(move r: LocalRef) -> u64
```

<div class="ref-item" id="jni-LocalRef-is_null" data-of="jni.LocalRef"><a class="ref-name" href="#jni-LocalRef-is_null">jni.LocalRef.is_null</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L198" target="_blank" rel="noopener" title="jni.LocalRef.is_null on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.LocalRef.is_null(r: LocalRef) -> bool
```

<div class="ref-item" id="jni-LocalRef-raw" data-of="jni.LocalRef"><a class="ref-name" href="#jni-LocalRef-raw">jni.LocalRef.raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L197" target="_blank" rel="noopener" title="jni.LocalRef.raw on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.LocalRef.raw(r: LocalRef) -> u64
```

</div>


## Enums

<div class="ref-item" id="jni-JniError"><a class="ref-name" href="#jni-JniError">jni.JniError</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L100" target="_blank" rel="noopener" title="jni.JniError on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub enum jni.JniError { NullEnv, NullRef, InvalidUtf8, EmbeddedNul, PendingException, Failed { code: i32 } }
```

Failure modes returned by JNI boundary checks and calls.


## Services

<div class="ref-item" id="jni-JniCall"><a class="ref-name" href="#jni-JniCall">jni.JniCall</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L254" target="_blank" rel="noopener" title="jni.JniCall on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub shareable extern service jni.JniCall
```

Capability authorizing indirect C calls into a `JNIEnv` vtable.
Individual `@indirect` ops are package-private so external callers only reach them through the
typed, null-checked wrappers below. Wire under an enclosing `provide { std.Unsafe }`.


## Functions

<div class="ref-item" id="jni-call_boolean_method_a"><a class="ref-name" href="#jni-call_boolean_method_a">jni.call_boolean_method_a</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L495" target="_blank" rel="noopener" title="jni.call_boolean_method_a on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.call_boolean_method_a(env: JniEnv, obj: JObject, mid: JMethodId, args: [JValue]) -> bool needs { std.Unsafe, JniCall } fails { JniError }
```

<div class="ref-item" id="jni-call_int_method_a"><a class="ref-name" href="#jni-call_int_method_a">jni.call_int_method_a</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L501" target="_blank" rel="noopener" title="jni.call_int_method_a on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.call_int_method_a(env: JniEnv, obj: JObject, mid: JMethodId, args: [JValue]) -> i32 needs { std.Unsafe, JniCall } fails { JniError }
```

<div class="ref-item" id="jni-call_long_method_a"><a class="ref-name" href="#jni-call_long_method_a">jni.call_long_method_a</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L507" target="_blank" rel="noopener" title="jni.call_long_method_a on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.call_long_method_a(env: JniEnv, obj: JObject, mid: JMethodId, args: [JValue]) -> i64 needs { std.Unsafe, JniCall } fails { JniError }
```

<div class="ref-item" id="jni-call_object_method_a"><a class="ref-name" href="#jni-call_object_method_a">jni.call_object_method_a</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L489" target="_blank" rel="noopener" title="jni.call_object_method_a on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.call_object_method_a(env: JniEnv, obj: JObject, mid: JMethodId, args: [JValue]) -> JObject needs { std.Unsafe, JniCall } fails { JniError }
```

<div class="ref-item" id="jni-call_static_boolean_method_a"><a class="ref-name" href="#jni-call_static_boolean_method_a">jni.call_static_boolean_method_a</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L525" target="_blank" rel="noopener" title="jni.call_static_boolean_method_a on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.call_static_boolean_method_a(env: JniEnv, cls: JClass, mid: JMethodId, args: [JValue]) -> bool needs { std.Unsafe, JniCall } fails { JniError }
```

<div class="ref-item" id="jni-call_static_int_method_a"><a class="ref-name" href="#jni-call_static_int_method_a">jni.call_static_int_method_a</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L531" target="_blank" rel="noopener" title="jni.call_static_int_method_a on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.call_static_int_method_a(env: JniEnv, cls: JClass, mid: JMethodId, args: [JValue]) -> i32 needs { std.Unsafe, JniCall } fails { JniError }
```

<div class="ref-item" id="jni-call_static_long_method_a"><a class="ref-name" href="#jni-call_static_long_method_a">jni.call_static_long_method_a</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L537" target="_blank" rel="noopener" title="jni.call_static_long_method_a on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.call_static_long_method_a(env: JniEnv, cls: JClass, mid: JMethodId, args: [JValue]) -> i64 needs { std.Unsafe, JniCall } fails { JniError }
```

<div class="ref-item" id="jni-call_static_object_method_a"><a class="ref-name" href="#jni-call_static_object_method_a">jni.call_static_object_method_a</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L519" target="_blank" rel="noopener" title="jni.call_static_object_method_a on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.call_static_object_method_a(env: JniEnv, cls: JClass, mid: JMethodId, args: [JValue]) -> JObject needs { std.Unsafe, JniCall } fails { JniError }
```

<div class="ref-item" id="jni-call_static_void_method_a"><a class="ref-name" href="#jni-call_static_void_method_a">jni.call_static_void_method_a</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L543" target="_blank" rel="noopener" title="jni.call_static_void_method_a on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.call_static_void_method_a(env: JniEnv, cls: JClass, mid: JMethodId, args: [JValue]) needs { std.Unsafe, JniCall } fails { JniError }
```

<div class="ref-item" id="jni-call_void_method_a"><a class="ref-name" href="#jni-call_void_method_a">jni.call_void_method_a</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L513" target="_blank" rel="noopener" title="jni.call_void_method_a on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.call_void_method_a(env: JniEnv, obj: JObject, mid: JMethodId, args: [JValue]) needs { std.Unsafe, JniCall } fails { JniError }
```

<div class="ref-item" id="jni-delete_global_ref"><a class="ref-name" href="#jni-delete_global_ref">jni.delete_global_ref</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L425" target="_blank" rel="noopener" title="jni.delete_global_ref on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.delete_global_ref(env: JniEnv, move g: GlobalRef) needs { std.Unsafe, JniCall } fails { JniError }
```

Consumes `g` even if `env` is null. Passing a null `GlobalRef` with a valid `env` is a no-op.

<div class="ref-item" id="jni-delete_local_ref"><a class="ref-name" href="#jni-delete_local_ref">jni.delete_local_ref</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L434" target="_blank" rel="noopener" title="jni.delete_local_ref on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.delete_local_ref(env: JniEnv, move l: LocalRef) needs { std.Unsafe, JniCall } fails { JniError }
```

Consumes `l` even if `env` is null. Passing a null `LocalRef` with a valid `env` is a no-op.

<div class="ref-item" id="jni-exception_check"><a class="ref-name" href="#jni-exception_check">jni.exception_check</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L349" target="_blank" rel="noopener" title="jni.exception_check on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.exception_check(env: JniEnv) -> bool needs { std.Unsafe, JniCall } fails { JniError }
```

<div class="ref-item" id="jni-exception_clear"><a class="ref-name" href="#jni-exception_clear">jni.exception_clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L354" target="_blank" rel="noopener" title="jni.exception_clear on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.exception_clear(env: JniEnv) needs { std.Unsafe, JniCall } fails { JniError }
```

<div class="ref-item" id="jni-exception_occurred"><a class="ref-name" href="#jni-exception_occurred">jni.exception_occurred</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L360" target="_blank" rel="noopener" title="jni.exception_occurred on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.exception_occurred(env: JniEnv) -> JObject needs { std.Unsafe, JniCall } fails { JniError }
```

Returns the pending exception object, or `JObject.null()` when none is pending.

<div class="ref-item" id="jni-find_class"><a class="ref-name" href="#jni-find_class">jni.find_class</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L371" target="_blank" rel="noopener" title="jni.find_class on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.find_class(env: JniEnv, name: str) -> JClass needs { std.Unsafe, JniCall } fails { JniError }
```

Loads a class by slash-separated binary name (e.g. `"java/lang/String"`).
Validates `name` for embedded NUL bytes before reading the vtable.

<div class="ref-item" id="jni-get_array_length"><a class="ref-name" href="#jni-get_array_length">jni.get_array_length</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L571" target="_blank" rel="noopener" title="jni.get_array_length on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.get_array_length(env: JniEnv, arr: JByteArray) -> i32 needs { std.Unsafe, JniCall } fails { JniError }
```

<div class="ref-item" id="jni-get_byte_array_region"><a class="ref-name" href="#jni-get_byte_array_region">jni.get_byte_array_region</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L585" target="_blank" rel="noopener" title="jni.get_byte_array_region on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.get_byte_array_region(env: JniEnv, arr: JByteArray, start: i32, mut out: [u8]) needs { std.Unsafe, JniCall } fails { JniError }
```

<div class="ref-item" id="jni-get_field_id"><a class="ref-name" href="#jni-get_field_id">jni.get_field_id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L404" target="_blank" rel="noopener" title="jni.get_field_id on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.get_field_id(env: JniEnv, cls: JClass, name: str, sig: str) -> JFieldId needs { std.Unsafe, JniCall } fails { JniError }
```

Validates `name` and `sig` for embedded NUL bytes before reading the vtable.

<div class="ref-item" id="jni-get_int_field"><a class="ref-name" href="#jni-get_int_field">jni.get_int_field</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L637" target="_blank" rel="noopener" title="jni.get_int_field on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.get_int_field(env: JniEnv, obj: JObject, field: JFieldId) -> i32 needs { std.Unsafe, JniCall } fails { JniError }
```

<div class="ref-item" id="jni-get_method_id"><a class="ref-name" href="#jni-get_method_id">jni.get_method_id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L394" target="_blank" rel="noopener" title="jni.get_method_id on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.get_method_id(env: JniEnv, cls: JClass, name: str, sig: str) -> JMethodId needs { std.Unsafe, JniCall } fails { JniError }
```

Validates `name` and `sig` for embedded NUL bytes before reading the vtable.

<div class="ref-item" id="jni-get_object_class"><a class="ref-name" href="#jni-get_object_class">jni.get_object_class</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L377" target="_blank" rel="noopener" title="jni.get_object_class on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.get_object_class(env: JniEnv, obj: JObject) -> JClass needs { std.Unsafe, JniCall } fails { JniError }
```

<div class="ref-item" id="jni-get_object_field"><a class="ref-name" href="#jni-get_object_field">jni.get_object_field</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L632" target="_blank" rel="noopener" title="jni.get_object_field on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.get_object_field(env: JniEnv, obj: JObject, field: JFieldId) -> JObject needs { std.Unsafe, JniCall } fails { JniError }
```

<div class="ref-item" id="jni-get_static_field_id"><a class="ref-name" href="#jni-get_static_field_id">jni.get_static_field_id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L409" target="_blank" rel="noopener" title="jni.get_static_field_id on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.get_static_field_id(env: JniEnv, cls: JClass, name: str, sig: str) -> JFieldId needs { std.Unsafe, JniCall } fails { JniError }
```

Validates `name` and `sig` for embedded NUL bytes before reading the vtable.

<div class="ref-item" id="jni-get_static_int_field"><a class="ref-name" href="#jni-get_static_int_field">jni.get_static_int_field</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L605" target="_blank" rel="noopener" title="jni.get_static_int_field on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.get_static_int_field(env: JniEnv, cls: JClass, field: JFieldId) -> i32 needs { std.Unsafe, JniCall } fails { JniError }
```

<div class="ref-item" id="jni-get_static_method_id"><a class="ref-name" href="#jni-get_static_method_id">jni.get_static_method_id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L399" target="_blank" rel="noopener" title="jni.get_static_method_id on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.get_static_method_id(env: JniEnv, cls: JClass, name: str, sig: str) -> JMethodId needs { std.Unsafe, JniCall } fails { JniError }
```

Validates `name` and `sig` for embedded NUL bytes before reading the vtable.

<div class="ref-item" id="jni-get_string_utf_length"><a class="ref-name" href="#jni-get_string_utf_length">jni.get_string_utf_length</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L564" target="_blank" rel="noopener" title="jni.get_string_utf_length on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.get_string_utf_length(env: JniEnv, s: JString) -> i32 needs { std.Unsafe, JniCall } fails { JniError }
```

<div class="ref-item" id="jni-get_version"><a class="ref-name" href="#jni-get_version">jni.get_version</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L344" target="_blank" rel="noopener" title="jni.get_version on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.get_version(env: JniEnv) -> i32 needs { std.Unsafe, JniCall } fails { JniError }
```

<div class="ref-item" id="jni-is_instance_of"><a class="ref-name" href="#jni-is_instance_of">jni.is_instance_of</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L461" target="_blank" rel="noopener" title="jni.is_instance_of on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.is_instance_of(env: JniEnv, obj: JObject, cls: JClass) -> bool needs { std.Unsafe, JniCall } fails { JniError }
```

<div class="ref-item" id="jni-is_same_object"><a class="ref-name" href="#jni-is_same_object">jni.is_same_object</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L456" target="_blank" rel="noopener" title="jni.is_same_object on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.is_same_object(env: JniEnv, a: JObject, b: JObject) -> bool needs { std.Unsafe, JniCall } fails { JniError }
```

<div class="ref-item" id="jni-new_byte_array"><a class="ref-name" href="#jni-new_byte_array">jni.new_byte_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L578" target="_blank" rel="noopener" title="jni.new_byte_array on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.new_byte_array(env: JniEnv, len: i32) -> JByteArray needs { std.Unsafe, JniCall } fails { JniError }
```

<div class="ref-item" id="jni-new_global_ref"><a class="ref-name" href="#jni-new_global_ref">jni.new_global_ref</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L417" target="_blank" rel="noopener" title="jni.new_global_ref on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.new_global_ref(env: JniEnv, obj: JObject) -> GlobalRef needs { std.Unsafe, JniCall } fails { JniError }
```

<div class="ref-item" id="jni-new_object_a"><a class="ref-name" href="#jni-new_object_a">jni.new_object_a</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L483" target="_blank" rel="noopener" title="jni.new_object_a on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.new_object_a(env: JniEnv, cls: JClass, mid: JMethodId, args: [JValue]) -> JObject needs { std.Unsafe, JniCall } fails { JniError }
```

<div class="ref-item" id="jni-new_object_array"><a class="ref-name" href="#jni-new_object_array">jni.new_object_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L614" target="_blank" rel="noopener" title="jni.new_object_array on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.new_object_array(env: JniEnv, count: i32, cls: JClass, initial: JObject) -> JObject needs { std.Unsafe, JniCall } fails { JniError }
```

<div class="ref-item" id="jni-new_string_utf"><a class="ref-name" href="#jni-new_string_utf">jni.new_string_utf</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L558" target="_blank" rel="noopener" title="jni.new_string_utf on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.new_string_utf(env: JniEnv, text: str) -> JString needs { std.Unsafe, JniCall } fails { JniError }
```

Creates a Java `String` via `NewStringUTF`.
Encodes supplementary scalars (`U+10000..=U+10FFFF`) as 6-byte JNI Modified UTF-8 surrogate
pairs; embedded NUL returns `JniError.EmbeddedNul` and malformed UTF-8 returns
`JniError.InvalidUtf8` before reading the vtable. Callers must check `exception_check` after
any JNI call that may throw before invoking further JNI operations.

<div class="ref-item" id="jni-pop_local_frame"><a class="ref-name" href="#jni-pop_local_frame">jni.pop_local_frame</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L451" target="_blank" rel="noopener" title="jni.pop_local_frame on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.pop_local_frame(env: JniEnv, result: JObject) -> JObject needs { std.Unsafe, JniCall } fails { JniError }
```

Pops the active local frame, preserving `result` (or `JObject.null()` for none) in the caller.

<div class="ref-item" id="jni-push_local_frame"><a class="ref-name" href="#jni-push_local_frame">jni.push_local_frame</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L442" target="_blank" rel="noopener" title="jni.push_local_frame on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.push_local_frame(env: JniEnv, cap: i32) needs { std.Unsafe, JniCall } fails { JniError }
```

<div class="ref-item" id="jni-set_boolean_field"><a class="ref-name" href="#jni-set_boolean_field">jni.set_boolean_field</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L647" target="_blank" rel="noopener" title="jni.set_boolean_field on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.set_boolean_field(env: JniEnv, obj: JObject, field: JFieldId, value: bool) needs { std.Unsafe, JniCall } fails { JniError }
```

<div class="ref-item" id="jni-set_byte_array_region"><a class="ref-name" href="#jni-set_byte_array_region">jni.set_byte_array_region</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L595" target="_blank" rel="noopener" title="jni.set_byte_array_region on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.set_byte_array_region(env: JniEnv, arr: JByteArray, start: i32, data: [u8]) needs { std.Unsafe, JniCall } fails { JniError }
```

<div class="ref-item" id="jni-set_int_field"><a class="ref-name" href="#jni-set_int_field">jni.set_int_field</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L642" target="_blank" rel="noopener" title="jni.set_int_field on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub fn jni.set_int_field(env: JniEnv, obj: JObject, field: JFieldId, value: i32) needs { std.Unsafe, JniCall } fails { JniError }
```


## Constants

<div class="ref-item" id="jni-JNI_ABORT"><a class="ref-name" href="#jni-JNI_ABORT">jni.JNI_ABORT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L28" target="_blank" rel="noopener" title="jni.JNI_ABORT on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub const jni.JNI_ABORT: i32
```

<div class="ref-item" id="jni-JNI_COMMIT"><a class="ref-name" href="#jni-JNI_COMMIT">jni.JNI_COMMIT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L27" target="_blank" rel="noopener" title="jni.JNI_COMMIT on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub const jni.JNI_COMMIT: i32
```

<div class="ref-item" id="jni-JNI_EDETACHED"><a class="ref-name" href="#jni-JNI_EDETACHED">jni.JNI_EDETACHED</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L18" target="_blank" rel="noopener" title="jni.JNI_EDETACHED on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub const jni.JNI_EDETACHED: i32
```

<div class="ref-item" id="jni-JNI_EEXIST"><a class="ref-name" href="#jni-JNI_EEXIST">jni.JNI_EEXIST</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L21" target="_blank" rel="noopener" title="jni.JNI_EEXIST on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub const jni.JNI_EEXIST: i32
```

<div class="ref-item" id="jni-JNI_EINVAL"><a class="ref-name" href="#jni-JNI_EINVAL">jni.JNI_EINVAL</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L22" target="_blank" rel="noopener" title="jni.JNI_EINVAL on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub const jni.JNI_EINVAL: i32
```

<div class="ref-item" id="jni-JNI_ENOMEM"><a class="ref-name" href="#jni-JNI_ENOMEM">jni.JNI_ENOMEM</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L20" target="_blank" rel="noopener" title="jni.JNI_ENOMEM on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub const jni.JNI_ENOMEM: i32
```

<div class="ref-item" id="jni-JNI_ERR"><a class="ref-name" href="#jni-JNI_ERR">jni.JNI_ERR</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L17" target="_blank" rel="noopener" title="jni.JNI_ERR on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub const jni.JNI_ERR: i32
```

<div class="ref-item" id="jni-JNI_EVERSION"><a class="ref-name" href="#jni-JNI_EVERSION">jni.JNI_EVERSION</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L19" target="_blank" rel="noopener" title="jni.JNI_EVERSION on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub const jni.JNI_EVERSION: i32
```

<div class="ref-item" id="jni-JNI_FALSE"><a class="ref-name" href="#jni-JNI_FALSE">jni.JNI_FALSE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L24" target="_blank" rel="noopener" title="jni.JNI_FALSE on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub const jni.JNI_FALSE: u8
```

<div class="ref-item" id="jni-JNI_OK"><a class="ref-name" href="#jni-JNI_OK">jni.JNI_OK</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L16" target="_blank" rel="noopener" title="jni.JNI_OK on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub const jni.JNI_OK: i32
```

<div class="ref-item" id="jni-JNI_TRUE"><a class="ref-name" href="#jni-JNI_TRUE">jni.JNI_TRUE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L25" target="_blank" rel="noopener" title="jni.JNI_TRUE on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub const jni.JNI_TRUE: u8
```

<div class="ref-item" id="jni-JNI_VERSION_1_6"><a class="ref-name" href="#jni-JNI_VERSION_1_6">jni.JNI_VERSION_1_6</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L14" target="_blank" rel="noopener" title="jni.JNI_VERSION_1_6 on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub const jni.JNI_VERSION_1_6: i32
```

<div class="ref-item" id="jni-SLOT_CALL_BOOLEAN_METHOD_A"><a class="ref-name" href="#jni-SLOT_CALL_BOOLEAN_METHOD_A">jni.SLOT_CALL_BOOLEAN_METHOD_A</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L54" target="_blank" rel="noopener" title="jni.SLOT_CALL_BOOLEAN_METHOD_A on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub const jni.SLOT_CALL_BOOLEAN_METHOD_A: u64
```

<div class="ref-item" id="jni-SLOT_CALL_INT_METHOD_A"><a class="ref-name" href="#jni-SLOT_CALL_INT_METHOD_A">jni.SLOT_CALL_INT_METHOD_A</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L55" target="_blank" rel="noopener" title="jni.SLOT_CALL_INT_METHOD_A on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub const jni.SLOT_CALL_INT_METHOD_A: u64
```

<div class="ref-item" id="jni-SLOT_CALL_LONG_METHOD_A"><a class="ref-name" href="#jni-SLOT_CALL_LONG_METHOD_A">jni.SLOT_CALL_LONG_METHOD_A</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L56" target="_blank" rel="noopener" title="jni.SLOT_CALL_LONG_METHOD_A on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub const jni.SLOT_CALL_LONG_METHOD_A: u64
```

<div class="ref-item" id="jni-SLOT_CALL_OBJECT_METHOD_A"><a class="ref-name" href="#jni-SLOT_CALL_OBJECT_METHOD_A">jni.SLOT_CALL_OBJECT_METHOD_A</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L53" target="_blank" rel="noopener" title="jni.SLOT_CALL_OBJECT_METHOD_A on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub const jni.SLOT_CALL_OBJECT_METHOD_A: u64
```

<div class="ref-item" id="jni-SLOT_CALL_STATIC_BOOLEAN_METHOD_A"><a class="ref-name" href="#jni-SLOT_CALL_STATIC_BOOLEAN_METHOD_A">jni.SLOT_CALL_STATIC_BOOLEAN_METHOD_A</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L64" target="_blank" rel="noopener" title="jni.SLOT_CALL_STATIC_BOOLEAN_METHOD_A on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub const jni.SLOT_CALL_STATIC_BOOLEAN_METHOD_A: u64
```

<div class="ref-item" id="jni-SLOT_CALL_STATIC_INT_METHOD_A"><a class="ref-name" href="#jni-SLOT_CALL_STATIC_INT_METHOD_A">jni.SLOT_CALL_STATIC_INT_METHOD_A</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L65" target="_blank" rel="noopener" title="jni.SLOT_CALL_STATIC_INT_METHOD_A on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub const jni.SLOT_CALL_STATIC_INT_METHOD_A: u64
```

<div class="ref-item" id="jni-SLOT_CALL_STATIC_LONG_METHOD_A"><a class="ref-name" href="#jni-SLOT_CALL_STATIC_LONG_METHOD_A">jni.SLOT_CALL_STATIC_LONG_METHOD_A</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L66" target="_blank" rel="noopener" title="jni.SLOT_CALL_STATIC_LONG_METHOD_A on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub const jni.SLOT_CALL_STATIC_LONG_METHOD_A: u64
```

<div class="ref-item" id="jni-SLOT_CALL_STATIC_OBJECT_METHOD_A"><a class="ref-name" href="#jni-SLOT_CALL_STATIC_OBJECT_METHOD_A">jni.SLOT_CALL_STATIC_OBJECT_METHOD_A</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L63" target="_blank" rel="noopener" title="jni.SLOT_CALL_STATIC_OBJECT_METHOD_A on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub const jni.SLOT_CALL_STATIC_OBJECT_METHOD_A: u64
```

<div class="ref-item" id="jni-SLOT_CALL_STATIC_VOID_METHOD_A"><a class="ref-name" href="#jni-SLOT_CALL_STATIC_VOID_METHOD_A">jni.SLOT_CALL_STATIC_VOID_METHOD_A</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L67" target="_blank" rel="noopener" title="jni.SLOT_CALL_STATIC_VOID_METHOD_A on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub const jni.SLOT_CALL_STATIC_VOID_METHOD_A: u64
```

<div class="ref-item" id="jni-SLOT_CALL_VOID_METHOD_A"><a class="ref-name" href="#jni-SLOT_CALL_VOID_METHOD_A">jni.SLOT_CALL_VOID_METHOD_A</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L57" target="_blank" rel="noopener" title="jni.SLOT_CALL_VOID_METHOD_A on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub const jni.SLOT_CALL_VOID_METHOD_A: u64
```

<div class="ref-item" id="jni-SLOT_DELETE_GLOBAL_REF"><a class="ref-name" href="#jni-SLOT_DELETE_GLOBAL_REF">jni.SLOT_DELETE_GLOBAL_REF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L44" target="_blank" rel="noopener" title="jni.SLOT_DELETE_GLOBAL_REF on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub const jni.SLOT_DELETE_GLOBAL_REF: u64
```

<div class="ref-item" id="jni-SLOT_DELETE_LOCAL_REF"><a class="ref-name" href="#jni-SLOT_DELETE_LOCAL_REF">jni.SLOT_DELETE_LOCAL_REF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L45" target="_blank" rel="noopener" title="jni.SLOT_DELETE_LOCAL_REF on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub const jni.SLOT_DELETE_LOCAL_REF: u64
```

<div class="ref-item" id="jni-SLOT_ENSURE_LOCAL_CAPACITY"><a class="ref-name" href="#jni-SLOT_ENSURE_LOCAL_CAPACITY">jni.SLOT_ENSURE_LOCAL_CAPACITY</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L48" target="_blank" rel="noopener" title="jni.SLOT_ENSURE_LOCAL_CAPACITY on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub const jni.SLOT_ENSURE_LOCAL_CAPACITY: u64
```

<div class="ref-item" id="jni-SLOT_EXCEPTION_CHECK"><a class="ref-name" href="#jni-SLOT_EXCEPTION_CHECK">jni.SLOT_EXCEPTION_CHECK</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L82" target="_blank" rel="noopener" title="jni.SLOT_EXCEPTION_CHECK on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub const jni.SLOT_EXCEPTION_CHECK: u64
```

<div class="ref-item" id="jni-SLOT_EXCEPTION_CLEAR"><a class="ref-name" href="#jni-SLOT_EXCEPTION_CLEAR">jni.SLOT_EXCEPTION_CLEAR</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L40" target="_blank" rel="noopener" title="jni.SLOT_EXCEPTION_CLEAR on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub const jni.SLOT_EXCEPTION_CLEAR: u64
```

<div class="ref-item" id="jni-SLOT_EXCEPTION_OCCURRED"><a class="ref-name" href="#jni-SLOT_EXCEPTION_OCCURRED">jni.SLOT_EXCEPTION_OCCURRED</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L39" target="_blank" rel="noopener" title="jni.SLOT_EXCEPTION_OCCURRED on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub const jni.SLOT_EXCEPTION_OCCURRED: u64
```

<div class="ref-item" id="jni-SLOT_FIND_CLASS"><a class="ref-name" href="#jni-SLOT_FIND_CLASS">jni.SLOT_FIND_CLASS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L35" target="_blank" rel="noopener" title="jni.SLOT_FIND_CLASS on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub const jni.SLOT_FIND_CLASS: u64
```

<div class="ref-item" id="jni-SLOT_GET_ARRAY_LENGTH"><a class="ref-name" href="#jni-SLOT_GET_ARRAY_LENGTH">jni.SLOT_GET_ARRAY_LENGTH</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L76" target="_blank" rel="noopener" title="jni.SLOT_GET_ARRAY_LENGTH on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub const jni.SLOT_GET_ARRAY_LENGTH: u64
```

<div class="ref-item" id="jni-SLOT_GET_BYTE_ARRAY_ELEMENTS"><a class="ref-name" href="#jni-SLOT_GET_BYTE_ARRAY_ELEMENTS">jni.SLOT_GET_BYTE_ARRAY_ELEMENTS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L78" target="_blank" rel="noopener" title="jni.SLOT_GET_BYTE_ARRAY_ELEMENTS on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub const jni.SLOT_GET_BYTE_ARRAY_ELEMENTS: u64
```

<div class="ref-item" id="jni-SLOT_GET_BYTE_ARRAY_REGION"><a class="ref-name" href="#jni-SLOT_GET_BYTE_ARRAY_REGION">jni.SLOT_GET_BYTE_ARRAY_REGION</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L80" target="_blank" rel="noopener" title="jni.SLOT_GET_BYTE_ARRAY_REGION on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub const jni.SLOT_GET_BYTE_ARRAY_REGION: u64
```

<div class="ref-item" id="jni-SLOT_GET_FIELD_ID"><a class="ref-name" href="#jni-SLOT_GET_FIELD_ID">jni.SLOT_GET_FIELD_ID</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L58" target="_blank" rel="noopener" title="jni.SLOT_GET_FIELD_ID on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub const jni.SLOT_GET_FIELD_ID: u64
```

<div class="ref-item" id="jni-SLOT_GET_INT_FIELD"><a class="ref-name" href="#jni-SLOT_GET_INT_FIELD">jni.SLOT_GET_INT_FIELD</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L60" target="_blank" rel="noopener" title="jni.SLOT_GET_INT_FIELD on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub const jni.SLOT_GET_INT_FIELD: u64
```

<div class="ref-item" id="jni-SLOT_GET_LONG_FIELD"><a class="ref-name" href="#jni-SLOT_GET_LONG_FIELD">jni.SLOT_GET_LONG_FIELD</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L61" target="_blank" rel="noopener" title="jni.SLOT_GET_LONG_FIELD on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub const jni.SLOT_GET_LONG_FIELD: u64
```

<div class="ref-item" id="jni-SLOT_GET_METHOD_ID"><a class="ref-name" href="#jni-SLOT_GET_METHOD_ID">jni.SLOT_GET_METHOD_ID</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L52" target="_blank" rel="noopener" title="jni.SLOT_GET_METHOD_ID on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub const jni.SLOT_GET_METHOD_ID: u64
```

<div class="ref-item" id="jni-SLOT_GET_OBJECT_CLASS"><a class="ref-name" href="#jni-SLOT_GET_OBJECT_CLASS">jni.SLOT_GET_OBJECT_CLASS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L50" target="_blank" rel="noopener" title="jni.SLOT_GET_OBJECT_CLASS on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub const jni.SLOT_GET_OBJECT_CLASS: u64
```

<div class="ref-item" id="jni-SLOT_GET_OBJECT_FIELD"><a class="ref-name" href="#jni-SLOT_GET_OBJECT_FIELD">jni.SLOT_GET_OBJECT_FIELD</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L59" target="_blank" rel="noopener" title="jni.SLOT_GET_OBJECT_FIELD on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub const jni.SLOT_GET_OBJECT_FIELD: u64
```

<div class="ref-item" id="jni-SLOT_GET_STATIC_FIELD_ID"><a class="ref-name" href="#jni-SLOT_GET_STATIC_FIELD_ID">jni.SLOT_GET_STATIC_FIELD_ID</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L68" target="_blank" rel="noopener" title="jni.SLOT_GET_STATIC_FIELD_ID on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub const jni.SLOT_GET_STATIC_FIELD_ID: u64
```

<div class="ref-item" id="jni-SLOT_GET_STATIC_INT_FIELD"><a class="ref-name" href="#jni-SLOT_GET_STATIC_INT_FIELD">jni.SLOT_GET_STATIC_INT_FIELD</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L70" target="_blank" rel="noopener" title="jni.SLOT_GET_STATIC_INT_FIELD on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub const jni.SLOT_GET_STATIC_INT_FIELD: u64
```

<div class="ref-item" id="jni-SLOT_GET_STATIC_LONG_FIELD"><a class="ref-name" href="#jni-SLOT_GET_STATIC_LONG_FIELD">jni.SLOT_GET_STATIC_LONG_FIELD</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L71" target="_blank" rel="noopener" title="jni.SLOT_GET_STATIC_LONG_FIELD on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub const jni.SLOT_GET_STATIC_LONG_FIELD: u64
```

<div class="ref-item" id="jni-SLOT_GET_STATIC_METHOD_ID"><a class="ref-name" href="#jni-SLOT_GET_STATIC_METHOD_ID">jni.SLOT_GET_STATIC_METHOD_ID</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L62" target="_blank" rel="noopener" title="jni.SLOT_GET_STATIC_METHOD_ID on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub const jni.SLOT_GET_STATIC_METHOD_ID: u64
```

<div class="ref-item" id="jni-SLOT_GET_STATIC_OBJECT_FIELD"><a class="ref-name" href="#jni-SLOT_GET_STATIC_OBJECT_FIELD">jni.SLOT_GET_STATIC_OBJECT_FIELD</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L69" target="_blank" rel="noopener" title="jni.SLOT_GET_STATIC_OBJECT_FIELD on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub const jni.SLOT_GET_STATIC_OBJECT_FIELD: u64
```

<div class="ref-item" id="jni-SLOT_GET_STRING_UTF_CHARS"><a class="ref-name" href="#jni-SLOT_GET_STRING_UTF_CHARS">jni.SLOT_GET_STRING_UTF_CHARS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L74" target="_blank" rel="noopener" title="jni.SLOT_GET_STRING_UTF_CHARS on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub const jni.SLOT_GET_STRING_UTF_CHARS: u64
```

<div class="ref-item" id="jni-SLOT_GET_STRING_UTF_LENGTH"><a class="ref-name" href="#jni-SLOT_GET_STRING_UTF_LENGTH">jni.SLOT_GET_STRING_UTF_LENGTH</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L73" target="_blank" rel="noopener" title="jni.SLOT_GET_STRING_UTF_LENGTH on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub const jni.SLOT_GET_STRING_UTF_LENGTH: u64
```

<div class="ref-item" id="jni-SLOT_GET_SUPERCLASS"><a class="ref-name" href="#jni-SLOT_GET_SUPERCLASS">jni.SLOT_GET_SUPERCLASS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L36" target="_blank" rel="noopener" title="jni.SLOT_GET_SUPERCLASS on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub const jni.SLOT_GET_SUPERCLASS: u64
```

<div class="ref-item" id="jni-SLOT_GET_VERSION"><a class="ref-name" href="#jni-SLOT_GET_VERSION">jni.SLOT_GET_VERSION</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L34" target="_blank" rel="noopener" title="jni.SLOT_GET_VERSION on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub const jni.SLOT_GET_VERSION: u64
```

<div class="ref-item" id="jni-SLOT_IS_ASSIGNABLE_FROM"><a class="ref-name" href="#jni-SLOT_IS_ASSIGNABLE_FROM">jni.SLOT_IS_ASSIGNABLE_FROM</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L37" target="_blank" rel="noopener" title="jni.SLOT_IS_ASSIGNABLE_FROM on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub const jni.SLOT_IS_ASSIGNABLE_FROM: u64
```

<div class="ref-item" id="jni-SLOT_IS_INSTANCE_OF"><a class="ref-name" href="#jni-SLOT_IS_INSTANCE_OF">jni.SLOT_IS_INSTANCE_OF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L51" target="_blank" rel="noopener" title="jni.SLOT_IS_INSTANCE_OF on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub const jni.SLOT_IS_INSTANCE_OF: u64
```

<div class="ref-item" id="jni-SLOT_IS_SAME_OBJECT"><a class="ref-name" href="#jni-SLOT_IS_SAME_OBJECT">jni.SLOT_IS_SAME_OBJECT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L46" target="_blank" rel="noopener" title="jni.SLOT_IS_SAME_OBJECT on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub const jni.SLOT_IS_SAME_OBJECT: u64
```

<div class="ref-item" id="jni-SLOT_NEW_BYTE_ARRAY"><a class="ref-name" href="#jni-SLOT_NEW_BYTE_ARRAY">jni.SLOT_NEW_BYTE_ARRAY</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L77" target="_blank" rel="noopener" title="jni.SLOT_NEW_BYTE_ARRAY on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub const jni.SLOT_NEW_BYTE_ARRAY: u64
```

<div class="ref-item" id="jni-SLOT_NEW_GLOBAL_REF"><a class="ref-name" href="#jni-SLOT_NEW_GLOBAL_REF">jni.SLOT_NEW_GLOBAL_REF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L43" target="_blank" rel="noopener" title="jni.SLOT_NEW_GLOBAL_REF on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub const jni.SLOT_NEW_GLOBAL_REF: u64
```

<div class="ref-item" id="jni-SLOT_NEW_LOCAL_REF"><a class="ref-name" href="#jni-SLOT_NEW_LOCAL_REF">jni.SLOT_NEW_LOCAL_REF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L47" target="_blank" rel="noopener" title="jni.SLOT_NEW_LOCAL_REF on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub const jni.SLOT_NEW_LOCAL_REF: u64
```

<div class="ref-item" id="jni-SLOT_NEW_OBJECT_A"><a class="ref-name" href="#jni-SLOT_NEW_OBJECT_A">jni.SLOT_NEW_OBJECT_A</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L49" target="_blank" rel="noopener" title="jni.SLOT_NEW_OBJECT_A on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub const jni.SLOT_NEW_OBJECT_A: u64
```

<div class="ref-item" id="jni-SLOT_NEW_OBJECT_ARRAY"><a class="ref-name" href="#jni-SLOT_NEW_OBJECT_ARRAY">jni.SLOT_NEW_OBJECT_ARRAY</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L613" target="_blank" rel="noopener" title="jni.SLOT_NEW_OBJECT_ARRAY on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub const jni.SLOT_NEW_OBJECT_ARRAY: u64
```

<div class="ref-item" id="jni-SLOT_NEW_STRING_UTF"><a class="ref-name" href="#jni-SLOT_NEW_STRING_UTF">jni.SLOT_NEW_STRING_UTF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L72" target="_blank" rel="noopener" title="jni.SLOT_NEW_STRING_UTF on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub const jni.SLOT_NEW_STRING_UTF: u64
```

<div class="ref-item" id="jni-SLOT_POP_LOCAL_FRAME"><a class="ref-name" href="#jni-SLOT_POP_LOCAL_FRAME">jni.SLOT_POP_LOCAL_FRAME</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L42" target="_blank" rel="noopener" title="jni.SLOT_POP_LOCAL_FRAME on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub const jni.SLOT_POP_LOCAL_FRAME: u64
```

<div class="ref-item" id="jni-SLOT_PUSH_LOCAL_FRAME"><a class="ref-name" href="#jni-SLOT_PUSH_LOCAL_FRAME">jni.SLOT_PUSH_LOCAL_FRAME</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L41" target="_blank" rel="noopener" title="jni.SLOT_PUSH_LOCAL_FRAME on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub const jni.SLOT_PUSH_LOCAL_FRAME: u64
```

<div class="ref-item" id="jni-SLOT_RELEASE_BYTE_ARRAY_ELEMENTS"><a class="ref-name" href="#jni-SLOT_RELEASE_BYTE_ARRAY_ELEMENTS">jni.SLOT_RELEASE_BYTE_ARRAY_ELEMENTS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L79" target="_blank" rel="noopener" title="jni.SLOT_RELEASE_BYTE_ARRAY_ELEMENTS on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub const jni.SLOT_RELEASE_BYTE_ARRAY_ELEMENTS: u64
```

<div class="ref-item" id="jni-SLOT_RELEASE_STRING_UTF_CHARS"><a class="ref-name" href="#jni-SLOT_RELEASE_STRING_UTF_CHARS">jni.SLOT_RELEASE_STRING_UTF_CHARS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L75" target="_blank" rel="noopener" title="jni.SLOT_RELEASE_STRING_UTF_CHARS on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub const jni.SLOT_RELEASE_STRING_UTF_CHARS: u64
```

<div class="ref-item" id="jni-SLOT_SET_BOOLEAN_FIELD"><a class="ref-name" href="#jni-SLOT_SET_BOOLEAN_FIELD">jni.SLOT_SET_BOOLEAN_FIELD</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L622" target="_blank" rel="noopener" title="jni.SLOT_SET_BOOLEAN_FIELD on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub const jni.SLOT_SET_BOOLEAN_FIELD: u64
```

<div class="ref-item" id="jni-SLOT_SET_BYTE_ARRAY_REGION"><a class="ref-name" href="#jni-SLOT_SET_BYTE_ARRAY_REGION">jni.SLOT_SET_BYTE_ARRAY_REGION</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L81" target="_blank" rel="noopener" title="jni.SLOT_SET_BYTE_ARRAY_REGION on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub const jni.SLOT_SET_BYTE_ARRAY_REGION: u64
```

<div class="ref-item" id="jni-SLOT_SET_INT_FIELD"><a class="ref-name" href="#jni-SLOT_SET_INT_FIELD">jni.SLOT_SET_INT_FIELD</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L623" target="_blank" rel="noopener" title="jni.SLOT_SET_INT_FIELD on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub const jni.SLOT_SET_INT_FIELD: u64
```

<div class="ref-item" id="jni-SLOT_THROW"><a class="ref-name" href="#jni-SLOT_THROW">jni.SLOT_THROW</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L38" target="_blank" rel="noopener" title="jni.SLOT_THROW on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub const jni.SLOT_THROW: u64
```

<div class="ref-item" id="jni-VM_SLOT_ATTACH_CURRENT_THREAD"><a class="ref-name" href="#jni-VM_SLOT_ATTACH_CURRENT_THREAD">jni.VM_SLOT_ATTACH_CURRENT_THREAD</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L89" target="_blank" rel="noopener" title="jni.VM_SLOT_ATTACH_CURRENT_THREAD on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub const jni.VM_SLOT_ATTACH_CURRENT_THREAD: u64
```

<div class="ref-item" id="jni-VM_SLOT_ATTACH_CURRENT_THREAD_AS_DAEMON"><a class="ref-name" href="#jni-VM_SLOT_ATTACH_CURRENT_THREAD_AS_DAEMON">jni.VM_SLOT_ATTACH_CURRENT_THREAD_AS_DAEMON</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L92" target="_blank" rel="noopener" title="jni.VM_SLOT_ATTACH_CURRENT_THREAD_AS_DAEMON on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub const jni.VM_SLOT_ATTACH_CURRENT_THREAD_AS_DAEMON: u64
```

<div class="ref-item" id="jni-VM_SLOT_DESTROY_JAVA_VM"><a class="ref-name" href="#jni-VM_SLOT_DESTROY_JAVA_VM">jni.VM_SLOT_DESTROY_JAVA_VM</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L88" target="_blank" rel="noopener" title="jni.VM_SLOT_DESTROY_JAVA_VM on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub const jni.VM_SLOT_DESTROY_JAVA_VM: u64
```

<div class="ref-item" id="jni-VM_SLOT_DETACH_CURRENT_THREAD"><a class="ref-name" href="#jni-VM_SLOT_DETACH_CURRENT_THREAD">jni.VM_SLOT_DETACH_CURRENT_THREAD</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L90" target="_blank" rel="noopener" title="jni.VM_SLOT_DETACH_CURRENT_THREAD on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub const jni.VM_SLOT_DETACH_CURRENT_THREAD: u64
```

<div class="ref-item" id="jni-VM_SLOT_GET_ENV"><a class="ref-name" href="#jni-VM_SLOT_GET_ENV">jni.VM_SLOT_GET_ENV</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood#L91" target="_blank" rel="noopener" title="jni.VM_SLOT_GET_ENV on GitHub">pkg/jni/jni.blood ↗</a></div>

```blood sig
pub const jni.VM_SLOT_GET_ENV: u64
```


## Trait implementations

<p class="ref-impls"><code id="jni-Eq_for_JavaVm">Eq for jni.JavaVm</code> <code id="jni-Eq_for_JByteArray">Eq for jni.JByteArray</code> <code id="jni-Eq_for_JClass">Eq for jni.JClass</code> <code id="jni-Eq_for_JFieldId">Eq for jni.JFieldId</code> <code id="jni-Eq_for_JMethodId">Eq for jni.JMethodId</code> <code id="jni-Eq_for_JniEnv">Eq for jni.JniEnv</code> <code id="jni-Eq_for_JniError">Eq for jni.JniError</code> <code id="jni-Eq_for_JObject">Eq for jni.JObject</code> <code id="jni-Eq_for_JString">Eq for jni.JString</code> <code id="jni-Eq_for_JValue">Eq for jni.JValue</code> <code id="jni-Show_for_JniError">Show for jni.JniError</code></p>


## Files

| File | Items |
|---|---|
| [pkg/jni/jni.blood](https://github.com/anomalyco/blood/blob/v0.0.27/pkg/jni/jni.blood) | 186 |
