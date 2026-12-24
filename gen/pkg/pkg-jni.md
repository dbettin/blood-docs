---
title: jni
description: Early. Java Native Interface bindings. 186 public items.
---

```sh
blood pkg add jni
```

This page has the README from [pkg/jni](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/jni) at v0.0.21, then [every public item](#api). Its code samples are upstream's and weren't compiled for this site.

Minimal, opt-in pure-Blood JNI 1.6 `JNIEnv*` vtable bindings (`namespace jni`).

- **Zero C sources:** declares `ffi: Ffi { symbols: ["@indirect"] }` and dispatches through `priv`-op `@indirect` calls on `JniCall` (since `std.ffi.CFn<F>` is held as data).
- **Capabilities:** `caps: []`, `deps: []` (depend on it with `Dep { name: "jni", allow_ffi: true }`). Every wrapper requires `std.Unsafe` (for raw vtable pointer reads) and `JniCall`, so only a local package declaring `ffi` can wire them (`provide { std.Unsafe } { provide { jni.JniCall } { .. } }`).
- **Types (64-bit little-endian):** transparent 64-bit handles (`JniEnv`, `JavaVm`, `JClass`, `JObject`, `JString`, `JByteArray`, `JMethodId`, `JFieldId`), linear owning refs (`LocalRef`, `GlobalRef`), little-endian 8-byte `JValue`, and `JniError`.
- **Safety boundaries:** checks null `JNIEnv*`, null required refs, negative/overflowing indices, embedded NUL bytes, and 4-byte supplementary UTF-8 (`>= 0xF0`, returning `JniError.InvalidUtf8` for JNI Modified UTF-8 safety) before reading the vtable. Callers must call `exception_check` / `exception_clear` after throwing JNI calls before making further JNI calls.

## API

Generated with `blood map` and `blood show` from blood 0.0.21. Parameters borrow unless the signature says `mut` or `move`.

| File | Items |
|---|---|
| [pkg/jni/jni.blood](#pkg-jni-jni-blood) | 186 |

## pkg/jni/jni.blood

<p class="ref-kind">Services</p>

<div class="ref-item" id="jni-JniCall"><a class="ref-name" href="#jni-JniCall">jni.JniCall</a></div>

```blood sig
pub shareable extern service JniCall
```

Capability authorizing indirect C calls into a `JNIEnv` vtable.
Individual `@indirect` ops are package-private so external callers only reach them through the
typed, null-checked wrappers below. Wire under an enclosing `provide { std.Unsafe }`.

<p class="ref-kind">Structs</p>

<div class="ref-item" id="jni-GlobalRef"><a class="ref-name" href="#jni-GlobalRef">jni.GlobalRef</a></div>

```blood sig
pub linear struct GlobalRef
```

Linear owning JNI global reference; consume via `delete_global_ref` or `GlobalRef.into_raw`.

<div class="ref-item" id="jni-JavaVm"><a class="ref-name" href="#jni-JavaVm">jni.JavaVm</a></div>

```blood sig
pub struct JavaVm
```

Borrowed `JavaVM *` pointer (process-wide in JNI).

<div class="ref-item" id="jni-JByteArray"><a class="ref-name" href="#jni-JByteArray">jni.JByteArray</a></div>

```blood sig
pub struct JByteArray
```

Non-owning `jbyteArray` handle.

<div class="ref-item" id="jni-JClass"><a class="ref-name" href="#jni-JClass">jni.JClass</a></div>

```blood sig
pub struct JClass
```

Non-owning `jclass` handle.

<div class="ref-item" id="jni-JFieldId"><a class="ref-name" href="#jni-JFieldId">jni.JFieldId</a></div>

```blood sig
pub struct JFieldId
```

Non-owning `jfieldID` handle.

<div class="ref-item" id="jni-JMethodId"><a class="ref-name" href="#jni-JMethodId">jni.JMethodId</a></div>

```blood sig
pub struct JMethodId
```

Non-owning `jmethodID` handle.

<div class="ref-item" id="jni-JniEnv"><a class="ref-name" href="#jni-JniEnv">jni.JniEnv</a></div>

```blood sig
pub struct JniEnv
```

Borrowed `JNIEnv *` pointer (thread-local in JNI).

<div class="ref-item" id="jni-JObject"><a class="ref-name" href="#jni-JObject">jni.JObject</a></div>

```blood sig
pub struct JObject
```

Non-owning `jobject` handle.

<div class="ref-item" id="jni-JString"><a class="ref-name" href="#jni-JString">jni.JString</a></div>

```blood sig
pub struct JString
```

Non-owning `jstring` handle.

<div class="ref-item" id="jni-JValue"><a class="ref-name" href="#jni-JValue">jni.JValue</a></div>

```blood sig
pub struct JValue
```

8-byte JNI `jvalue` union slot on 64-bit little-endian targets (`aarch64` / `x86_64`).
Narrower values occupy the low bytes with unused upper bits zeroed.

<div class="ref-item" id="jni-LocalRef"><a class="ref-name" href="#jni-LocalRef">jni.LocalRef</a></div>

```blood sig
pub linear struct LocalRef
```

Linear owning JNI local reference; consume via `delete_local_ref` or `LocalRef.into_raw`.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="jni-JniError"><a class="ref-name" href="#jni-JniError">jni.JniError</a></div>

```blood sig
pub enum JniError { NullEnv, NullRef, InvalidUtf8, EmbeddedNul, PendingException, Failed { code: i32 } }
```

Failure modes returned by JNI boundary checks and calls.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="jni-JNI_ABORT"><a class="ref-name" href="#jni-JNI_ABORT">jni.JNI_ABORT</a></div>

```blood sig
pub const JNI_ABORT: i32
```

<div class="ref-item" id="jni-JNI_COMMIT"><a class="ref-name" href="#jni-JNI_COMMIT">jni.JNI_COMMIT</a></div>

```blood sig
pub const JNI_COMMIT: i32
```

<div class="ref-item" id="jni-JNI_EDETACHED"><a class="ref-name" href="#jni-JNI_EDETACHED">jni.JNI_EDETACHED</a></div>

```blood sig
pub const JNI_EDETACHED: i32
```

<div class="ref-item" id="jni-JNI_EEXIST"><a class="ref-name" href="#jni-JNI_EEXIST">jni.JNI_EEXIST</a></div>

```blood sig
pub const JNI_EEXIST: i32
```

<div class="ref-item" id="jni-JNI_EINVAL"><a class="ref-name" href="#jni-JNI_EINVAL">jni.JNI_EINVAL</a></div>

```blood sig
pub const JNI_EINVAL: i32
```

<div class="ref-item" id="jni-JNI_ENOMEM"><a class="ref-name" href="#jni-JNI_ENOMEM">jni.JNI_ENOMEM</a></div>

```blood sig
pub const JNI_ENOMEM: i32
```

<div class="ref-item" id="jni-JNI_ERR"><a class="ref-name" href="#jni-JNI_ERR">jni.JNI_ERR</a></div>

```blood sig
pub const JNI_ERR: i32
```

<div class="ref-item" id="jni-JNI_EVERSION"><a class="ref-name" href="#jni-JNI_EVERSION">jni.JNI_EVERSION</a></div>

```blood sig
pub const JNI_EVERSION: i32
```

<div class="ref-item" id="jni-JNI_FALSE"><a class="ref-name" href="#jni-JNI_FALSE">jni.JNI_FALSE</a></div>

```blood sig
pub const JNI_FALSE: u8
```

<div class="ref-item" id="jni-JNI_OK"><a class="ref-name" href="#jni-JNI_OK">jni.JNI_OK</a></div>

```blood sig
pub const JNI_OK: i32
```

<div class="ref-item" id="jni-JNI_TRUE"><a class="ref-name" href="#jni-JNI_TRUE">jni.JNI_TRUE</a></div>

```blood sig
pub const JNI_TRUE: u8
```

<div class="ref-item" id="jni-JNI_VERSION_1_6"><a class="ref-name" href="#jni-JNI_VERSION_1_6">jni.JNI_VERSION_1_6</a></div>

```blood sig
pub const JNI_VERSION_1_6: i32
```

<div class="ref-item" id="jni-SLOT_CALL_BOOLEAN_METHOD_A"><a class="ref-name" href="#jni-SLOT_CALL_BOOLEAN_METHOD_A">jni.SLOT_CALL_BOOLEAN_METHOD_A</a></div>

```blood sig
pub const SLOT_CALL_BOOLEAN_METHOD_A: u64
```

<div class="ref-item" id="jni-SLOT_CALL_INT_METHOD_A"><a class="ref-name" href="#jni-SLOT_CALL_INT_METHOD_A">jni.SLOT_CALL_INT_METHOD_A</a></div>

```blood sig
pub const SLOT_CALL_INT_METHOD_A: u64
```

<div class="ref-item" id="jni-SLOT_CALL_LONG_METHOD_A"><a class="ref-name" href="#jni-SLOT_CALL_LONG_METHOD_A">jni.SLOT_CALL_LONG_METHOD_A</a></div>

```blood sig
pub const SLOT_CALL_LONG_METHOD_A: u64
```

<div class="ref-item" id="jni-SLOT_CALL_OBJECT_METHOD_A"><a class="ref-name" href="#jni-SLOT_CALL_OBJECT_METHOD_A">jni.SLOT_CALL_OBJECT_METHOD_A</a></div>

```blood sig
pub const SLOT_CALL_OBJECT_METHOD_A: u64
```

<div class="ref-item" id="jni-SLOT_CALL_STATIC_BOOLEAN_METHOD_A"><a class="ref-name" href="#jni-SLOT_CALL_STATIC_BOOLEAN_METHOD_A">jni.SLOT_CALL_STATIC_BOOLEAN_METHOD_A</a></div>

```blood sig
pub const SLOT_CALL_STATIC_BOOLEAN_METHOD_A: u64
```

<div class="ref-item" id="jni-SLOT_CALL_STATIC_INT_METHOD_A"><a class="ref-name" href="#jni-SLOT_CALL_STATIC_INT_METHOD_A">jni.SLOT_CALL_STATIC_INT_METHOD_A</a></div>

```blood sig
pub const SLOT_CALL_STATIC_INT_METHOD_A: u64
```

<div class="ref-item" id="jni-SLOT_CALL_STATIC_LONG_METHOD_A"><a class="ref-name" href="#jni-SLOT_CALL_STATIC_LONG_METHOD_A">jni.SLOT_CALL_STATIC_LONG_METHOD_A</a></div>

```blood sig
pub const SLOT_CALL_STATIC_LONG_METHOD_A: u64
```

<div class="ref-item" id="jni-SLOT_CALL_STATIC_OBJECT_METHOD_A"><a class="ref-name" href="#jni-SLOT_CALL_STATIC_OBJECT_METHOD_A">jni.SLOT_CALL_STATIC_OBJECT_METHOD_A</a></div>

```blood sig
pub const SLOT_CALL_STATIC_OBJECT_METHOD_A: u64
```

<div class="ref-item" id="jni-SLOT_CALL_STATIC_VOID_METHOD_A"><a class="ref-name" href="#jni-SLOT_CALL_STATIC_VOID_METHOD_A">jni.SLOT_CALL_STATIC_VOID_METHOD_A</a></div>

```blood sig
pub const SLOT_CALL_STATIC_VOID_METHOD_A: u64
```

<div class="ref-item" id="jni-SLOT_CALL_VOID_METHOD_A"><a class="ref-name" href="#jni-SLOT_CALL_VOID_METHOD_A">jni.SLOT_CALL_VOID_METHOD_A</a></div>

```blood sig
pub const SLOT_CALL_VOID_METHOD_A: u64
```

<div class="ref-item" id="jni-SLOT_DELETE_GLOBAL_REF"><a class="ref-name" href="#jni-SLOT_DELETE_GLOBAL_REF">jni.SLOT_DELETE_GLOBAL_REF</a></div>

```blood sig
pub const SLOT_DELETE_GLOBAL_REF: u64
```

<div class="ref-item" id="jni-SLOT_DELETE_LOCAL_REF"><a class="ref-name" href="#jni-SLOT_DELETE_LOCAL_REF">jni.SLOT_DELETE_LOCAL_REF</a></div>

```blood sig
pub const SLOT_DELETE_LOCAL_REF: u64
```

<div class="ref-item" id="jni-SLOT_ENSURE_LOCAL_CAPACITY"><a class="ref-name" href="#jni-SLOT_ENSURE_LOCAL_CAPACITY">jni.SLOT_ENSURE_LOCAL_CAPACITY</a></div>

```blood sig
pub const SLOT_ENSURE_LOCAL_CAPACITY: u64
```

<div class="ref-item" id="jni-SLOT_EXCEPTION_CHECK"><a class="ref-name" href="#jni-SLOT_EXCEPTION_CHECK">jni.SLOT_EXCEPTION_CHECK</a></div>

```blood sig
pub const SLOT_EXCEPTION_CHECK: u64
```

<div class="ref-item" id="jni-SLOT_EXCEPTION_CLEAR"><a class="ref-name" href="#jni-SLOT_EXCEPTION_CLEAR">jni.SLOT_EXCEPTION_CLEAR</a></div>

```blood sig
pub const SLOT_EXCEPTION_CLEAR: u64
```

<div class="ref-item" id="jni-SLOT_EXCEPTION_OCCURRED"><a class="ref-name" href="#jni-SLOT_EXCEPTION_OCCURRED">jni.SLOT_EXCEPTION_OCCURRED</a></div>

```blood sig
pub const SLOT_EXCEPTION_OCCURRED: u64
```

<div class="ref-item" id="jni-SLOT_FIND_CLASS"><a class="ref-name" href="#jni-SLOT_FIND_CLASS">jni.SLOT_FIND_CLASS</a></div>

```blood sig
pub const SLOT_FIND_CLASS: u64
```

<div class="ref-item" id="jni-SLOT_GET_ARRAY_LENGTH"><a class="ref-name" href="#jni-SLOT_GET_ARRAY_LENGTH">jni.SLOT_GET_ARRAY_LENGTH</a></div>

```blood sig
pub const SLOT_GET_ARRAY_LENGTH: u64
```

<div class="ref-item" id="jni-SLOT_GET_BYTE_ARRAY_ELEMENTS"><a class="ref-name" href="#jni-SLOT_GET_BYTE_ARRAY_ELEMENTS">jni.SLOT_GET_BYTE_ARRAY_ELEMENTS</a></div>

```blood sig
pub const SLOT_GET_BYTE_ARRAY_ELEMENTS: u64
```

<div class="ref-item" id="jni-SLOT_GET_BYTE_ARRAY_REGION"><a class="ref-name" href="#jni-SLOT_GET_BYTE_ARRAY_REGION">jni.SLOT_GET_BYTE_ARRAY_REGION</a></div>

```blood sig
pub const SLOT_GET_BYTE_ARRAY_REGION: u64
```

<div class="ref-item" id="jni-SLOT_GET_FIELD_ID"><a class="ref-name" href="#jni-SLOT_GET_FIELD_ID">jni.SLOT_GET_FIELD_ID</a></div>

```blood sig
pub const SLOT_GET_FIELD_ID: u64
```

<div class="ref-item" id="jni-SLOT_GET_INT_FIELD"><a class="ref-name" href="#jni-SLOT_GET_INT_FIELD">jni.SLOT_GET_INT_FIELD</a></div>

```blood sig
pub const SLOT_GET_INT_FIELD: u64
```

<div class="ref-item" id="jni-SLOT_GET_LONG_FIELD"><a class="ref-name" href="#jni-SLOT_GET_LONG_FIELD">jni.SLOT_GET_LONG_FIELD</a></div>

```blood sig
pub const SLOT_GET_LONG_FIELD: u64
```

<div class="ref-item" id="jni-SLOT_GET_METHOD_ID"><a class="ref-name" href="#jni-SLOT_GET_METHOD_ID">jni.SLOT_GET_METHOD_ID</a></div>

```blood sig
pub const SLOT_GET_METHOD_ID: u64
```

<div class="ref-item" id="jni-SLOT_GET_OBJECT_CLASS"><a class="ref-name" href="#jni-SLOT_GET_OBJECT_CLASS">jni.SLOT_GET_OBJECT_CLASS</a></div>

```blood sig
pub const SLOT_GET_OBJECT_CLASS: u64
```

<div class="ref-item" id="jni-SLOT_GET_OBJECT_FIELD"><a class="ref-name" href="#jni-SLOT_GET_OBJECT_FIELD">jni.SLOT_GET_OBJECT_FIELD</a></div>

```blood sig
pub const SLOT_GET_OBJECT_FIELD: u64
```

<div class="ref-item" id="jni-SLOT_GET_STATIC_FIELD_ID"><a class="ref-name" href="#jni-SLOT_GET_STATIC_FIELD_ID">jni.SLOT_GET_STATIC_FIELD_ID</a></div>

```blood sig
pub const SLOT_GET_STATIC_FIELD_ID: u64
```

<div class="ref-item" id="jni-SLOT_GET_STATIC_INT_FIELD"><a class="ref-name" href="#jni-SLOT_GET_STATIC_INT_FIELD">jni.SLOT_GET_STATIC_INT_FIELD</a></div>

```blood sig
pub const SLOT_GET_STATIC_INT_FIELD: u64
```

<div class="ref-item" id="jni-SLOT_GET_STATIC_LONG_FIELD"><a class="ref-name" href="#jni-SLOT_GET_STATIC_LONG_FIELD">jni.SLOT_GET_STATIC_LONG_FIELD</a></div>

```blood sig
pub const SLOT_GET_STATIC_LONG_FIELD: u64
```

<div class="ref-item" id="jni-SLOT_GET_STATIC_METHOD_ID"><a class="ref-name" href="#jni-SLOT_GET_STATIC_METHOD_ID">jni.SLOT_GET_STATIC_METHOD_ID</a></div>

```blood sig
pub const SLOT_GET_STATIC_METHOD_ID: u64
```

<div class="ref-item" id="jni-SLOT_GET_STATIC_OBJECT_FIELD"><a class="ref-name" href="#jni-SLOT_GET_STATIC_OBJECT_FIELD">jni.SLOT_GET_STATIC_OBJECT_FIELD</a></div>

```blood sig
pub const SLOT_GET_STATIC_OBJECT_FIELD: u64
```

<div class="ref-item" id="jni-SLOT_GET_STRING_UTF_CHARS"><a class="ref-name" href="#jni-SLOT_GET_STRING_UTF_CHARS">jni.SLOT_GET_STRING_UTF_CHARS</a></div>

```blood sig
pub const SLOT_GET_STRING_UTF_CHARS: u64
```

<div class="ref-item" id="jni-SLOT_GET_STRING_UTF_LENGTH"><a class="ref-name" href="#jni-SLOT_GET_STRING_UTF_LENGTH">jni.SLOT_GET_STRING_UTF_LENGTH</a></div>

```blood sig
pub const SLOT_GET_STRING_UTF_LENGTH: u64
```

<div class="ref-item" id="jni-SLOT_GET_SUPERCLASS"><a class="ref-name" href="#jni-SLOT_GET_SUPERCLASS">jni.SLOT_GET_SUPERCLASS</a></div>

```blood sig
pub const SLOT_GET_SUPERCLASS: u64
```

<div class="ref-item" id="jni-SLOT_GET_VERSION"><a class="ref-name" href="#jni-SLOT_GET_VERSION">jni.SLOT_GET_VERSION</a></div>

```blood sig
pub const SLOT_GET_VERSION: u64
```

<div class="ref-item" id="jni-SLOT_IS_ASSIGNABLE_FROM"><a class="ref-name" href="#jni-SLOT_IS_ASSIGNABLE_FROM">jni.SLOT_IS_ASSIGNABLE_FROM</a></div>

```blood sig
pub const SLOT_IS_ASSIGNABLE_FROM: u64
```

<div class="ref-item" id="jni-SLOT_IS_INSTANCE_OF"><a class="ref-name" href="#jni-SLOT_IS_INSTANCE_OF">jni.SLOT_IS_INSTANCE_OF</a></div>

```blood sig
pub const SLOT_IS_INSTANCE_OF: u64
```

<div class="ref-item" id="jni-SLOT_IS_SAME_OBJECT"><a class="ref-name" href="#jni-SLOT_IS_SAME_OBJECT">jni.SLOT_IS_SAME_OBJECT</a></div>

```blood sig
pub const SLOT_IS_SAME_OBJECT: u64
```

<div class="ref-item" id="jni-SLOT_NEW_BYTE_ARRAY"><a class="ref-name" href="#jni-SLOT_NEW_BYTE_ARRAY">jni.SLOT_NEW_BYTE_ARRAY</a></div>

```blood sig
pub const SLOT_NEW_BYTE_ARRAY: u64
```

<div class="ref-item" id="jni-SLOT_NEW_GLOBAL_REF"><a class="ref-name" href="#jni-SLOT_NEW_GLOBAL_REF">jni.SLOT_NEW_GLOBAL_REF</a></div>

```blood sig
pub const SLOT_NEW_GLOBAL_REF: u64
```

<div class="ref-item" id="jni-SLOT_NEW_LOCAL_REF"><a class="ref-name" href="#jni-SLOT_NEW_LOCAL_REF">jni.SLOT_NEW_LOCAL_REF</a></div>

```blood sig
pub const SLOT_NEW_LOCAL_REF: u64
```

<div class="ref-item" id="jni-SLOT_NEW_OBJECT_A"><a class="ref-name" href="#jni-SLOT_NEW_OBJECT_A">jni.SLOT_NEW_OBJECT_A</a></div>

```blood sig
pub const SLOT_NEW_OBJECT_A: u64
```

<div class="ref-item" id="jni-SLOT_NEW_OBJECT_ARRAY"><a class="ref-name" href="#jni-SLOT_NEW_OBJECT_ARRAY">jni.SLOT_NEW_OBJECT_ARRAY</a></div>

```blood sig
pub const SLOT_NEW_OBJECT_ARRAY: u64
```

<div class="ref-item" id="jni-SLOT_NEW_STRING_UTF"><a class="ref-name" href="#jni-SLOT_NEW_STRING_UTF">jni.SLOT_NEW_STRING_UTF</a></div>

```blood sig
pub const SLOT_NEW_STRING_UTF: u64
```

<div class="ref-item" id="jni-SLOT_POP_LOCAL_FRAME"><a class="ref-name" href="#jni-SLOT_POP_LOCAL_FRAME">jni.SLOT_POP_LOCAL_FRAME</a></div>

```blood sig
pub const SLOT_POP_LOCAL_FRAME: u64
```

<div class="ref-item" id="jni-SLOT_PUSH_LOCAL_FRAME"><a class="ref-name" href="#jni-SLOT_PUSH_LOCAL_FRAME">jni.SLOT_PUSH_LOCAL_FRAME</a></div>

```blood sig
pub const SLOT_PUSH_LOCAL_FRAME: u64
```

<div class="ref-item" id="jni-SLOT_RELEASE_BYTE_ARRAY_ELEMENTS"><a class="ref-name" href="#jni-SLOT_RELEASE_BYTE_ARRAY_ELEMENTS">jni.SLOT_RELEASE_BYTE_ARRAY_ELEMENTS</a></div>

```blood sig
pub const SLOT_RELEASE_BYTE_ARRAY_ELEMENTS: u64
```

<div class="ref-item" id="jni-SLOT_RELEASE_STRING_UTF_CHARS"><a class="ref-name" href="#jni-SLOT_RELEASE_STRING_UTF_CHARS">jni.SLOT_RELEASE_STRING_UTF_CHARS</a></div>

```blood sig
pub const SLOT_RELEASE_STRING_UTF_CHARS: u64
```

<div class="ref-item" id="jni-SLOT_SET_BOOLEAN_FIELD"><a class="ref-name" href="#jni-SLOT_SET_BOOLEAN_FIELD">jni.SLOT_SET_BOOLEAN_FIELD</a></div>

```blood sig
pub const SLOT_SET_BOOLEAN_FIELD: u64
```

<div class="ref-item" id="jni-SLOT_SET_BYTE_ARRAY_REGION"><a class="ref-name" href="#jni-SLOT_SET_BYTE_ARRAY_REGION">jni.SLOT_SET_BYTE_ARRAY_REGION</a></div>

```blood sig
pub const SLOT_SET_BYTE_ARRAY_REGION: u64
```

<div class="ref-item" id="jni-SLOT_SET_INT_FIELD"><a class="ref-name" href="#jni-SLOT_SET_INT_FIELD">jni.SLOT_SET_INT_FIELD</a></div>

```blood sig
pub const SLOT_SET_INT_FIELD: u64
```

<div class="ref-item" id="jni-SLOT_THROW"><a class="ref-name" href="#jni-SLOT_THROW">jni.SLOT_THROW</a></div>

```blood sig
pub const SLOT_THROW: u64
```

<div class="ref-item" id="jni-VM_SLOT_ATTACH_CURRENT_THREAD"><a class="ref-name" href="#jni-VM_SLOT_ATTACH_CURRENT_THREAD">jni.VM_SLOT_ATTACH_CURRENT_THREAD</a></div>

```blood sig
pub const VM_SLOT_ATTACH_CURRENT_THREAD: u64
```

<div class="ref-item" id="jni-VM_SLOT_ATTACH_CURRENT_THREAD_AS_DAEMON"><a class="ref-name" href="#jni-VM_SLOT_ATTACH_CURRENT_THREAD_AS_DAEMON">jni.VM_SLOT_ATTACH_CURRENT_THREAD_AS_DAEMON</a></div>

```blood sig
pub const VM_SLOT_ATTACH_CURRENT_THREAD_AS_DAEMON: u64
```

<div class="ref-item" id="jni-VM_SLOT_DESTROY_JAVA_VM"><a class="ref-name" href="#jni-VM_SLOT_DESTROY_JAVA_VM">jni.VM_SLOT_DESTROY_JAVA_VM</a></div>

```blood sig
pub const VM_SLOT_DESTROY_JAVA_VM: u64
```

<div class="ref-item" id="jni-VM_SLOT_DETACH_CURRENT_THREAD"><a class="ref-name" href="#jni-VM_SLOT_DETACH_CURRENT_THREAD">jni.VM_SLOT_DETACH_CURRENT_THREAD</a></div>

```blood sig
pub const VM_SLOT_DETACH_CURRENT_THREAD: u64
```

<div class="ref-item" id="jni-VM_SLOT_GET_ENV"><a class="ref-name" href="#jni-VM_SLOT_GET_ENV">jni.VM_SLOT_GET_ENV</a></div>

```blood sig
pub const VM_SLOT_GET_ENV: u64
```

<p class="ref-kind">Functions</p>

<div class="ref-item" id="jni-call_boolean_method_a"><a class="ref-name" href="#jni-call_boolean_method_a">jni.call_boolean_method_a</a></div>

```blood sig
pub fn call_boolean_method_a(env: JniEnv, obj: JObject, mid: JMethodId, args: [JValue]) -> bool needs { std.Unsafe, JniCall } fails { JniError }
```

<div class="ref-item" id="jni-call_int_method_a"><a class="ref-name" href="#jni-call_int_method_a">jni.call_int_method_a</a></div>

```blood sig
pub fn call_int_method_a(env: JniEnv, obj: JObject, mid: JMethodId, args: [JValue]) -> i32 needs { std.Unsafe, JniCall } fails { JniError }
```

<div class="ref-item" id="jni-call_long_method_a"><a class="ref-name" href="#jni-call_long_method_a">jni.call_long_method_a</a></div>

```blood sig
pub fn call_long_method_a(env: JniEnv, obj: JObject, mid: JMethodId, args: [JValue]) -> i64 needs { std.Unsafe, JniCall } fails { JniError }
```

<div class="ref-item" id="jni-call_object_method_a"><a class="ref-name" href="#jni-call_object_method_a">jni.call_object_method_a</a></div>

```blood sig
pub fn call_object_method_a(env: JniEnv, obj: JObject, mid: JMethodId, args: [JValue]) -> JObject needs { std.Unsafe, JniCall } fails { JniError }
```

<div class="ref-item" id="jni-call_static_boolean_method_a"><a class="ref-name" href="#jni-call_static_boolean_method_a">jni.call_static_boolean_method_a</a></div>

```blood sig
pub fn call_static_boolean_method_a(env: JniEnv, cls: JClass, mid: JMethodId, args: [JValue]) -> bool needs { std.Unsafe, JniCall } fails { JniError }
```

<div class="ref-item" id="jni-call_static_int_method_a"><a class="ref-name" href="#jni-call_static_int_method_a">jni.call_static_int_method_a</a></div>

```blood sig
pub fn call_static_int_method_a(env: JniEnv, cls: JClass, mid: JMethodId, args: [JValue]) -> i32 needs { std.Unsafe, JniCall } fails { JniError }
```

<div class="ref-item" id="jni-call_static_long_method_a"><a class="ref-name" href="#jni-call_static_long_method_a">jni.call_static_long_method_a</a></div>

```blood sig
pub fn call_static_long_method_a(env: JniEnv, cls: JClass, mid: JMethodId, args: [JValue]) -> i64 needs { std.Unsafe, JniCall } fails { JniError }
```

<div class="ref-item" id="jni-call_static_object_method_a"><a class="ref-name" href="#jni-call_static_object_method_a">jni.call_static_object_method_a</a></div>

```blood sig
pub fn call_static_object_method_a(env: JniEnv, cls: JClass, mid: JMethodId, args: [JValue]) -> JObject needs { std.Unsafe, JniCall } fails { JniError }
```

<div class="ref-item" id="jni-call_static_void_method_a"><a class="ref-name" href="#jni-call_static_void_method_a">jni.call_static_void_method_a</a></div>

```blood sig
pub fn call_static_void_method_a(env: JniEnv, cls: JClass, mid: JMethodId, args: [JValue]) needs { std.Unsafe, JniCall } fails { JniError }
```

<div class="ref-item" id="jni-call_void_method_a"><a class="ref-name" href="#jni-call_void_method_a">jni.call_void_method_a</a></div>

```blood sig
pub fn call_void_method_a(env: JniEnv, obj: JObject, mid: JMethodId, args: [JValue]) needs { std.Unsafe, JniCall } fails { JniError }
```

<div class="ref-item" id="jni-delete_global_ref"><a class="ref-name" href="#jni-delete_global_ref">jni.delete_global_ref</a></div>

```blood sig
pub fn delete_global_ref(env: JniEnv, move g: GlobalRef) needs { std.Unsafe, JniCall } fails { JniError }
```

Consumes `g` even if `env` is null. Passing a null `GlobalRef` with a valid `env` is a no-op.

<div class="ref-item" id="jni-delete_local_ref"><a class="ref-name" href="#jni-delete_local_ref">jni.delete_local_ref</a></div>

```blood sig
pub fn delete_local_ref(env: JniEnv, move l: LocalRef) needs { std.Unsafe, JniCall } fails { JniError }
```

Consumes `l` even if `env` is null. Passing a null `LocalRef` with a valid `env` is a no-op.

<div class="ref-item" id="jni-exception_check"><a class="ref-name" href="#jni-exception_check">jni.exception_check</a></div>

```blood sig
pub fn exception_check(env: JniEnv) -> bool needs { std.Unsafe, JniCall } fails { JniError }
```

<div class="ref-item" id="jni-exception_clear"><a class="ref-name" href="#jni-exception_clear">jni.exception_clear</a></div>

```blood sig
pub fn exception_clear(env: JniEnv) needs { std.Unsafe, JniCall } fails { JniError }
```

<div class="ref-item" id="jni-exception_occurred"><a class="ref-name" href="#jni-exception_occurred">jni.exception_occurred</a></div>

```blood sig
pub fn exception_occurred(env: JniEnv) -> JObject needs { std.Unsafe, JniCall } fails { JniError }
```

Returns the pending exception object, or `JObject.null()` when none is pending.

<div class="ref-item" id="jni-find_class"><a class="ref-name" href="#jni-find_class">jni.find_class</a></div>

```blood sig
pub fn find_class(env: JniEnv, name: str) -> JClass needs { std.Unsafe, JniCall } fails { JniError }
```

Loads a class by slash-separated binary name (e.g. `"java/lang/String"`).
Validates `name` for embedded NUL bytes before reading the vtable.

<div class="ref-item" id="jni-get_array_length"><a class="ref-name" href="#jni-get_array_length">jni.get_array_length</a></div>

```blood sig
pub fn get_array_length(env: JniEnv, arr: JByteArray) -> i32 needs { std.Unsafe, JniCall } fails { JniError }
```

<div class="ref-item" id="jni-get_byte_array_region"><a class="ref-name" href="#jni-get_byte_array_region">jni.get_byte_array_region</a></div>

```blood sig
pub fn get_byte_array_region(env: JniEnv, arr: JByteArray, start: i32, mut out: [u8]) needs { std.Unsafe, JniCall } fails { JniError }
```

<div class="ref-item" id="jni-get_field_id"><a class="ref-name" href="#jni-get_field_id">jni.get_field_id</a></div>

```blood sig
pub fn get_field_id(env: JniEnv, cls: JClass, name: str, sig: str) -> JFieldId needs { std.Unsafe, JniCall } fails { JniError }
```

Validates `name` and `sig` for embedded NUL bytes before reading the vtable.

<div class="ref-item" id="jni-get_int_field"><a class="ref-name" href="#jni-get_int_field">jni.get_int_field</a></div>

```blood sig
pub fn get_int_field(env: JniEnv, obj: JObject, field: JFieldId) -> i32 needs { std.Unsafe, JniCall } fails { JniError }
```

<div class="ref-item" id="jni-get_method_id"><a class="ref-name" href="#jni-get_method_id">jni.get_method_id</a></div>

```blood sig
pub fn get_method_id(env: JniEnv, cls: JClass, name: str, sig: str) -> JMethodId needs { std.Unsafe, JniCall } fails { JniError }
```

Validates `name` and `sig` for embedded NUL bytes before reading the vtable.

<div class="ref-item" id="jni-get_object_class"><a class="ref-name" href="#jni-get_object_class">jni.get_object_class</a></div>

```blood sig
pub fn get_object_class(env: JniEnv, obj: JObject) -> JClass needs { std.Unsafe, JniCall } fails { JniError }
```

<div class="ref-item" id="jni-get_object_field"><a class="ref-name" href="#jni-get_object_field">jni.get_object_field</a></div>

```blood sig
pub fn get_object_field(env: JniEnv, obj: JObject, field: JFieldId) -> JObject needs { std.Unsafe, JniCall } fails { JniError }
```

<div class="ref-item" id="jni-get_static_field_id"><a class="ref-name" href="#jni-get_static_field_id">jni.get_static_field_id</a></div>

```blood sig
pub fn get_static_field_id(env: JniEnv, cls: JClass, name: str, sig: str) -> JFieldId needs { std.Unsafe, JniCall } fails { JniError }
```

Validates `name` and `sig` for embedded NUL bytes before reading the vtable.

<div class="ref-item" id="jni-get_static_int_field"><a class="ref-name" href="#jni-get_static_int_field">jni.get_static_int_field</a></div>

```blood sig
pub fn get_static_int_field(env: JniEnv, cls: JClass, field: JFieldId) -> i32 needs { std.Unsafe, JniCall } fails { JniError }
```

<div class="ref-item" id="jni-get_static_method_id"><a class="ref-name" href="#jni-get_static_method_id">jni.get_static_method_id</a></div>

```blood sig
pub fn get_static_method_id(env: JniEnv, cls: JClass, name: str, sig: str) -> JMethodId needs { std.Unsafe, JniCall } fails { JniError }
```

Validates `name` and `sig` for embedded NUL bytes before reading the vtable.

<div class="ref-item" id="jni-get_string_utf_length"><a class="ref-name" href="#jni-get_string_utf_length">jni.get_string_utf_length</a></div>

```blood sig
pub fn get_string_utf_length(env: JniEnv, s: JString) -> i32 needs { std.Unsafe, JniCall } fails { JniError }
```

<div class="ref-item" id="jni-get_version"><a class="ref-name" href="#jni-get_version">jni.get_version</a></div>

```blood sig
pub fn get_version(env: JniEnv) -> i32 needs { std.Unsafe, JniCall } fails { JniError }
```

<div class="ref-item" id="jni-GlobalRef-as_object"><a class="ref-name" href="#jni-GlobalRef-as_object">jni.GlobalRef.as_object</a></div>

```blood sig
pub fn GlobalRef.as_object(r: GlobalRef) -> JObject
```

<div class="ref-item" id="jni-GlobalRef-from_raw"><a class="ref-name" href="#jni-GlobalRef-from_raw">jni.GlobalRef.from_raw</a></div>

```blood sig
pub fn GlobalRef.from_raw(raw: u64) -> GlobalRef needs { std.Unsafe }
```

<div class="ref-item" id="jni-GlobalRef-into_raw"><a class="ref-name" href="#jni-GlobalRef-into_raw">jni.GlobalRef.into_raw</a></div>

```blood sig
pub fn GlobalRef.into_raw(move r: GlobalRef) -> u64
```

<div class="ref-item" id="jni-GlobalRef-is_null"><a class="ref-name" href="#jni-GlobalRef-is_null">jni.GlobalRef.is_null</a></div>

```blood sig
pub fn GlobalRef.is_null(r: GlobalRef) -> bool
```

<div class="ref-item" id="jni-GlobalRef-raw"><a class="ref-name" href="#jni-GlobalRef-raw">jni.GlobalRef.raw</a></div>

```blood sig
pub fn GlobalRef.raw(r: GlobalRef) -> u64
```

<div class="ref-item" id="jni-is_instance_of"><a class="ref-name" href="#jni-is_instance_of">jni.is_instance_of</a></div>

```blood sig
pub fn is_instance_of(env: JniEnv, obj: JObject, cls: JClass) -> bool needs { std.Unsafe, JniCall } fails { JniError }
```

<div class="ref-item" id="jni-is_same_object"><a class="ref-name" href="#jni-is_same_object">jni.is_same_object</a></div>

```blood sig
pub fn is_same_object(env: JniEnv, a: JObject, b: JObject) -> bool needs { std.Unsafe, JniCall } fails { JniError }
```

<div class="ref-item" id="jni-JavaVm-from_raw"><a class="ref-name" href="#jni-JavaVm-from_raw">jni.JavaVm.from_raw</a></div>

```blood sig
pub fn JavaVm.from_raw(raw: u64) -> JavaVm needs { std.Unsafe }
```

<div class="ref-item" id="jni-JavaVm-is_null"><a class="ref-name" href="#jni-JavaVm-is_null">jni.JavaVm.is_null</a></div>

```blood sig
pub fn JavaVm.is_null(vm: JavaVm) -> bool
```

<div class="ref-item" id="jni-JavaVm-null"><a class="ref-name" href="#jni-JavaVm-null">jni.JavaVm.null</a></div>

```blood sig
pub fn JavaVm.null() -> JavaVm
```

<div class="ref-item" id="jni-JavaVm-raw"><a class="ref-name" href="#jni-JavaVm-raw">jni.JavaVm.raw</a></div>

```blood sig
pub fn JavaVm.raw(vm: JavaVm) -> u64
```

<div class="ref-item" id="jni-JByteArray-as_object"><a class="ref-name" href="#jni-JByteArray-as_object">jni.JByteArray.as_object</a></div>

```blood sig
pub fn JByteArray.as_object(a: JByteArray) -> JObject
```

<div class="ref-item" id="jni-JByteArray-from_raw"><a class="ref-name" href="#jni-JByteArray-from_raw">jni.JByteArray.from_raw</a></div>

```blood sig
pub fn JByteArray.from_raw(raw: u64) -> JByteArray needs { std.Unsafe }
```

<div class="ref-item" id="jni-JByteArray-is_null"><a class="ref-name" href="#jni-JByteArray-is_null">jni.JByteArray.is_null</a></div>

```blood sig
pub fn JByteArray.is_null(a: JByteArray) -> bool
```

<div class="ref-item" id="jni-JByteArray-null"><a class="ref-name" href="#jni-JByteArray-null">jni.JByteArray.null</a></div>

```blood sig
pub fn JByteArray.null() -> JByteArray
```

<div class="ref-item" id="jni-JByteArray-raw"><a class="ref-name" href="#jni-JByteArray-raw">jni.JByteArray.raw</a></div>

```blood sig
pub fn JByteArray.raw(a: JByteArray) -> u64
```

<div class="ref-item" id="jni-JClass-as_object"><a class="ref-name" href="#jni-JClass-as_object">jni.JClass.as_object</a></div>

```blood sig
pub fn JClass.as_object(c: JClass) -> JObject
```

<div class="ref-item" id="jni-JClass-from_raw"><a class="ref-name" href="#jni-JClass-from_raw">jni.JClass.from_raw</a></div>

```blood sig
pub fn JClass.from_raw(raw: u64) -> JClass needs { std.Unsafe }
```

<div class="ref-item" id="jni-JClass-is_null"><a class="ref-name" href="#jni-JClass-is_null">jni.JClass.is_null</a></div>

```blood sig
pub fn JClass.is_null(c: JClass) -> bool
```

<div class="ref-item" id="jni-JClass-null"><a class="ref-name" href="#jni-JClass-null">jni.JClass.null</a></div>

```blood sig
pub fn JClass.null() -> JClass
```

<div class="ref-item" id="jni-JClass-raw"><a class="ref-name" href="#jni-JClass-raw">jni.JClass.raw</a></div>

```blood sig
pub fn JClass.raw(c: JClass) -> u64
```

<div class="ref-item" id="jni-JFieldId-from_raw"><a class="ref-name" href="#jni-JFieldId-from_raw">jni.JFieldId.from_raw</a></div>

```blood sig
pub fn JFieldId.from_raw(raw: u64) -> JFieldId needs { std.Unsafe }
```

<div class="ref-item" id="jni-JFieldId-is_null"><a class="ref-name" href="#jni-JFieldId-is_null">jni.JFieldId.is_null</a></div>

```blood sig
pub fn JFieldId.is_null(f: JFieldId) -> bool
```

<div class="ref-item" id="jni-JFieldId-null"><a class="ref-name" href="#jni-JFieldId-null">jni.JFieldId.null</a></div>

```blood sig
pub fn JFieldId.null() -> JFieldId
```

<div class="ref-item" id="jni-JFieldId-raw"><a class="ref-name" href="#jni-JFieldId-raw">jni.JFieldId.raw</a></div>

```blood sig
pub fn JFieldId.raw(f: JFieldId) -> u64
```

<div class="ref-item" id="jni-JMethodId-from_raw"><a class="ref-name" href="#jni-JMethodId-from_raw">jni.JMethodId.from_raw</a></div>

```blood sig
pub fn JMethodId.from_raw(raw: u64) -> JMethodId needs { std.Unsafe }
```

<div class="ref-item" id="jni-JMethodId-is_null"><a class="ref-name" href="#jni-JMethodId-is_null">jni.JMethodId.is_null</a></div>

```blood sig
pub fn JMethodId.is_null(m: JMethodId) -> bool
```

<div class="ref-item" id="jni-JMethodId-null"><a class="ref-name" href="#jni-JMethodId-null">jni.JMethodId.null</a></div>

```blood sig
pub fn JMethodId.null() -> JMethodId
```

<div class="ref-item" id="jni-JMethodId-raw"><a class="ref-name" href="#jni-JMethodId-raw">jni.JMethodId.raw</a></div>

```blood sig
pub fn JMethodId.raw(m: JMethodId) -> u64
```

<div class="ref-item" id="jni-JniEnv-from_raw"><a class="ref-name" href="#jni-JniEnv-from_raw">jni.JniEnv.from_raw</a></div>

```blood sig
pub fn JniEnv.from_raw(raw: u64) -> JniEnv needs { std.Unsafe }
```

<div class="ref-item" id="jni-JniEnv-is_null"><a class="ref-name" href="#jni-JniEnv-is_null">jni.JniEnv.is_null</a></div>

```blood sig
pub fn JniEnv.is_null(e: JniEnv) -> bool
```

<div class="ref-item" id="jni-JniEnv-null"><a class="ref-name" href="#jni-JniEnv-null">jni.JniEnv.null</a></div>

```blood sig
pub fn JniEnv.null() -> JniEnv
```

<div class="ref-item" id="jni-JniEnv-raw"><a class="ref-name" href="#jni-JniEnv-raw">jni.JniEnv.raw</a></div>

```blood sig
pub fn JniEnv.raw(e: JniEnv) -> u64
```

<div class="ref-item" id="jni-JObject-from_raw"><a class="ref-name" href="#jni-JObject-from_raw">jni.JObject.from_raw</a></div>

```blood sig
pub fn JObject.from_raw(raw: u64) -> JObject needs { std.Unsafe }
```

<div class="ref-item" id="jni-JObject-is_null"><a class="ref-name" href="#jni-JObject-is_null">jni.JObject.is_null</a></div>

```blood sig
pub fn JObject.is_null(o: JObject) -> bool
```

<div class="ref-item" id="jni-JObject-null"><a class="ref-name" href="#jni-JObject-null">jni.JObject.null</a></div>

```blood sig
pub fn JObject.null() -> JObject
```

<div class="ref-item" id="jni-JObject-raw"><a class="ref-name" href="#jni-JObject-raw">jni.JObject.raw</a></div>

```blood sig
pub fn JObject.raw(o: JObject) -> u64
```

<div class="ref-item" id="jni-JString-as_object"><a class="ref-name" href="#jni-JString-as_object">jni.JString.as_object</a></div>

```blood sig
pub fn JString.as_object(s: JString) -> JObject
```

<div class="ref-item" id="jni-JString-from_raw"><a class="ref-name" href="#jni-JString-from_raw">jni.JString.from_raw</a></div>

```blood sig
pub fn JString.from_raw(raw: u64) -> JString needs { std.Unsafe }
```

<div class="ref-item" id="jni-JString-is_null"><a class="ref-name" href="#jni-JString-is_null">jni.JString.is_null</a></div>

```blood sig
pub fn JString.is_null(s: JString) -> bool
```

<div class="ref-item" id="jni-JString-null"><a class="ref-name" href="#jni-JString-null">jni.JString.null</a></div>

```blood sig
pub fn JString.null() -> JString
```

<div class="ref-item" id="jni-JString-raw"><a class="ref-name" href="#jni-JString-raw">jni.JString.raw</a></div>

```blood sig
pub fn JString.raw(s: JString) -> u64
```

<div class="ref-item" id="jni-JValue-as_bool"><a class="ref-name" href="#jni-JValue-as_bool">jni.JValue.as_bool</a></div>

```blood sig
pub fn JValue.as_bool(v: JValue) -> bool
```

<div class="ref-item" id="jni-JValue-as_f32"><a class="ref-name" href="#jni-JValue-as_f32">jni.JValue.as_f32</a></div>

```blood sig
pub fn JValue.as_f32(v: JValue) -> f32
```

<div class="ref-item" id="jni-JValue-as_f64"><a class="ref-name" href="#jni-JValue-as_f64">jni.JValue.as_f64</a></div>

```blood sig
pub fn JValue.as_f64(v: JValue) -> f64
```

<div class="ref-item" id="jni-JValue-as_i16"><a class="ref-name" href="#jni-JValue-as_i16">jni.JValue.as_i16</a></div>

```blood sig
pub fn JValue.as_i16(v: JValue) -> i16
```

<div class="ref-item" id="jni-JValue-as_i32"><a class="ref-name" href="#jni-JValue-as_i32">jni.JValue.as_i32</a></div>

```blood sig
pub fn JValue.as_i32(v: JValue) -> i32
```

<div class="ref-item" id="jni-JValue-as_i64"><a class="ref-name" href="#jni-JValue-as_i64">jni.JValue.as_i64</a></div>

```blood sig
pub fn JValue.as_i64(v: JValue) -> i64
```

<div class="ref-item" id="jni-JValue-as_i8"><a class="ref-name" href="#jni-JValue-as_i8">jni.JValue.as_i8</a></div>

```blood sig
pub fn JValue.as_i8(v: JValue) -> i8
```

<div class="ref-item" id="jni-JValue-as_u16"><a class="ref-name" href="#jni-JValue-as_u16">jni.JValue.as_u16</a></div>

```blood sig
pub fn JValue.as_u16(v: JValue) -> u16
```

<div class="ref-item" id="jni-JValue-from_bool"><a class="ref-name" href="#jni-JValue-from_bool">jni.JValue.from_bool</a></div>

```blood sig
pub fn JValue.from_bool(v: bool) -> JValue
```

<div class="ref-item" id="jni-JValue-from_f32"><a class="ref-name" href="#jni-JValue-from_f32">jni.JValue.from_f32</a></div>

```blood sig
pub fn JValue.from_f32(v: f32) -> JValue
```

<div class="ref-item" id="jni-JValue-from_f64"><a class="ref-name" href="#jni-JValue-from_f64">jni.JValue.from_f64</a></div>

```blood sig
pub fn JValue.from_f64(v: f64) -> JValue
```

<div class="ref-item" id="jni-JValue-from_i16"><a class="ref-name" href="#jni-JValue-from_i16">jni.JValue.from_i16</a></div>

```blood sig
pub fn JValue.from_i16(v: i16) -> JValue
```

<div class="ref-item" id="jni-JValue-from_i32"><a class="ref-name" href="#jni-JValue-from_i32">jni.JValue.from_i32</a></div>

```blood sig
pub fn JValue.from_i32(v: i32) -> JValue
```

<div class="ref-item" id="jni-JValue-from_i64"><a class="ref-name" href="#jni-JValue-from_i64">jni.JValue.from_i64</a></div>

```blood sig
pub fn JValue.from_i64(v: i64) -> JValue
```

<div class="ref-item" id="jni-JValue-from_i8"><a class="ref-name" href="#jni-JValue-from_i8">jni.JValue.from_i8</a></div>

```blood sig
pub fn JValue.from_i8(v: i8) -> JValue
```

<div class="ref-item" id="jni-JValue-from_obj"><a class="ref-name" href="#jni-JValue-from_obj">jni.JValue.from_obj</a></div>

```blood sig
pub fn JValue.from_obj(v: JObject) -> JValue
```

<div class="ref-item" id="jni-JValue-from_u16"><a class="ref-name" href="#jni-JValue-from_u16">jni.JValue.from_u16</a></div>

```blood sig
pub fn JValue.from_u16(v: u16) -> JValue
```

<div class="ref-item" id="jni-JValue-null"><a class="ref-name" href="#jni-JValue-null">jni.JValue.null</a></div>

```blood sig
pub fn JValue.null() -> JValue
```

<div class="ref-item" id="jni-JValue-raw"><a class="ref-name" href="#jni-JValue-raw">jni.JValue.raw</a></div>

```blood sig
pub fn JValue.raw(v: JValue) -> u64
```

<div class="ref-item" id="jni-LocalRef-as_object"><a class="ref-name" href="#jni-LocalRef-as_object">jni.LocalRef.as_object</a></div>

```blood sig
pub fn LocalRef.as_object(r: LocalRef) -> JObject
```

<div class="ref-item" id="jni-LocalRef-from_raw"><a class="ref-name" href="#jni-LocalRef-from_raw">jni.LocalRef.from_raw</a></div>

```blood sig
pub fn LocalRef.from_raw(raw: u64) -> LocalRef needs { std.Unsafe }
```

<div class="ref-item" id="jni-LocalRef-into_raw"><a class="ref-name" href="#jni-LocalRef-into_raw">jni.LocalRef.into_raw</a></div>

```blood sig
pub fn LocalRef.into_raw(move r: LocalRef) -> u64
```

<div class="ref-item" id="jni-LocalRef-is_null"><a class="ref-name" href="#jni-LocalRef-is_null">jni.LocalRef.is_null</a></div>

```blood sig
pub fn LocalRef.is_null(r: LocalRef) -> bool
```

<div class="ref-item" id="jni-LocalRef-raw"><a class="ref-name" href="#jni-LocalRef-raw">jni.LocalRef.raw</a></div>

```blood sig
pub fn LocalRef.raw(r: LocalRef) -> u64
```

<div class="ref-item" id="jni-new_byte_array"><a class="ref-name" href="#jni-new_byte_array">jni.new_byte_array</a></div>

```blood sig
pub fn new_byte_array(env: JniEnv, len: i32) -> JByteArray needs { std.Unsafe, JniCall } fails { JniError }
```

<div class="ref-item" id="jni-new_global_ref"><a class="ref-name" href="#jni-new_global_ref">jni.new_global_ref</a></div>

```blood sig
pub fn new_global_ref(env: JniEnv, obj: JObject) -> GlobalRef needs { std.Unsafe, JniCall } fails { JniError }
```

<div class="ref-item" id="jni-new_object_a"><a class="ref-name" href="#jni-new_object_a">jni.new_object_a</a></div>

```blood sig
pub fn new_object_a(env: JniEnv, cls: JClass, mid: JMethodId, args: [JValue]) -> JObject needs { std.Unsafe, JniCall } fails { JniError }
```

<div class="ref-item" id="jni-new_object_array"><a class="ref-name" href="#jni-new_object_array">jni.new_object_array</a></div>

```blood sig
pub fn new_object_array(env: JniEnv, count: i32, cls: JClass, initial: JObject) -> JObject needs { std.Unsafe, JniCall } fails { JniError }
```

<div class="ref-item" id="jni-new_string_utf"><a class="ref-name" href="#jni-new_string_utf">jni.new_string_utf</a></div>

```blood sig
pub fn new_string_utf(env: JniEnv, text: str) -> JString needs { std.Unsafe, JniCall } fails { JniError }
```

Creates a Java `String` via `NewStringUTF`.
Rejects embedded NUL bytes and 4-byte supplementary UTF-8 scalars (lead byte `>= 0xF0`,
returning `JniError.InvalidUtf8`) before reading the vtable because JNI `NewStringUTF`
requires Modified UTF-8 (BMP UTF-8 without NUL matches verbatim). Callers must check
`exception_check` after any JNI call that may throw before invoking further JNI operations.

<div class="ref-item" id="jni-pop_local_frame"><a class="ref-name" href="#jni-pop_local_frame">jni.pop_local_frame</a></div>

```blood sig
pub fn pop_local_frame(env: JniEnv, result: JObject) -> JObject needs { std.Unsafe, JniCall } fails { JniError }
```

Pops the active local frame, preserving `result` (or `JObject.null()` for none) in the caller.

<div class="ref-item" id="jni-push_local_frame"><a class="ref-name" href="#jni-push_local_frame">jni.push_local_frame</a></div>

```blood sig
pub fn push_local_frame(env: JniEnv, cap: i32) needs { std.Unsafe, JniCall } fails { JniError }
```

<div class="ref-item" id="jni-set_boolean_field"><a class="ref-name" href="#jni-set_boolean_field">jni.set_boolean_field</a></div>

```blood sig
pub fn set_boolean_field(env: JniEnv, obj: JObject, field: JFieldId, value: bool) needs { std.Unsafe, JniCall } fails { JniError }
```

<div class="ref-item" id="jni-set_byte_array_region"><a class="ref-name" href="#jni-set_byte_array_region">jni.set_byte_array_region</a></div>

```blood sig
pub fn set_byte_array_region(env: JniEnv, arr: JByteArray, start: i32, data: [u8]) needs { std.Unsafe, JniCall } fails { JniError }
```

<div class="ref-item" id="jni-set_int_field"><a class="ref-name" href="#jni-set_int_field">jni.set_int_field</a></div>

```blood sig
pub fn set_int_field(env: JniEnv, obj: JObject, field: JFieldId, value: i32) needs { std.Unsafe, JniCall } fails { JniError }
```

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="jni-Eq_for_JavaVm">Eq for jni.JavaVm</code> <code id="jni-Eq_for_JByteArray">Eq for jni.JByteArray</code> <code id="jni-Eq_for_JClass">Eq for jni.JClass</code> <code id="jni-Eq_for_JFieldId">Eq for jni.JFieldId</code> <code id="jni-Eq_for_JMethodId">Eq for jni.JMethodId</code> <code id="jni-Eq_for_JniEnv">Eq for jni.JniEnv</code> <code id="jni-Eq_for_JniError">Eq for jni.JniError</code> <code id="jni-Eq_for_JObject">Eq for jni.JObject</code> <code id="jni-Eq_for_JString">Eq for jni.JString</code> <code id="jni-Eq_for_JValue">Eq for jni.JValue</code> <code id="jni-Show_for_JniError">Show for jni.JniError</code></p>

