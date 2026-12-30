---
title: Glossary
description: Short definitions of Blood's terms, each linked to the page that explains it and to a longer explanation elsewhere.
---

If you're new to Blood, take the [tour](tour) first. To look up one word, press `/` on any page and search.

Each definition ends with a link to the page on this site that covers it. The link after it, marked ↗, goes to a longer explanation elsewhere, usually another language's docs or a well-known article or paper.

<div class="gloss">

## A

### Affine type

A type whose values move to a new owner instead of being copied, and can be dropped at any time. Your own types are affine unless you say otherwise. <span class="more">[Copy, affine and linear](types#copy-affine-and-linear) · [Wikipedia: Affine type systems](https://en.wikipedia.org/wiki/Substructural_type_system#Affine_type_systems)</span>

### Arena

A block of memory shared by many small values, which are all freed together. <span class="more">[Arenas](memory#arenas) · [Ryan Fleury: Untangling lifetimes, the arena allocator](https://www.dgtlgrove.com/p/untangling-lifetimes-the-arena-allocator)</span>

### Atomic

A number or a `bool` that several threads can change safely without a lock. <span class="more">[Atomic](shared-state#atomic) · [Mara Bos: Rust Atomics and Locks, chapter 2](https://mara.nl/atomics/atomics.html)</span>

## B

### Binding

A name for a value, made with `let`. You can reassign it later without marking it first. <span class="more">[Variables](basics#variables) · [Crafting Interpreters: Statements and state](https://craftinginterpreters.com/statements-and-state.html)</span>

### Borrow

Using a value without taking it over. At any moment a value can have many readers or one writer, but not both. <span class="more">[Owners and borrows](ownership#owners-and-borrows) · [The Rust Book: References and borrowing](https://doc.rust-lang.org/book/ch04-02-references-and-borrowing.html)</span>

### Bound

The traits a generic type must have, written after a colon. `<T: std.Ord>` accepts only types that can be compared. <span class="more">[Generic functions](generic-functions) · [The Swift Programming Language: Type constraints](https://docs.swift.org/swift-book/documentation/the-swift-programming-language/generics#Type-Constraints)</span>

## C

### C string

Text in the form C expects: bytes ending in a NUL byte. In Blood its type is `std.ffi.CStr`, and `c"hi"` writes one. <span class="more">[Calling C](ffi-overview#calling-c) · [Rust: CStr](https://doc.rust-lang.org/std/ffi/struct.CStr.html)</span>

### Cancellation

Stopping a task before it finishes. The task doesn't stop at once: it stops at its next `sleep`, wait or `is_cancelled` check. <span class="more">[Cancellation](cancellation) · [Leonardo Benicio: Structured concurrency and cooperative cancellation](https://blog.lbenicio.dev/post/2026/10/30/structured-concurrency-scope-bound-tasks-cooperative-cancellation-and-the-semantics-of-failure/)</span>

### Capability

Permission for a package to touch something outside itself, such as files or the network. A package you download has none until you grant it. <span class="more">[Capabilities](capabilities) · [Wikipedia: Capability-based security](https://en.wikipedia.org/wiki/Capability-based_security)</span>

### Channel

A queue that carries values from one task to another, in the order they were sent. <span class="more">[Channel](channels-sync#channel) · [A Tour of Go: Channels](https://go.dev/tour/concurrency/2)</span>

### Clone

A full copy of a value. Blood makes one only when you write `.clone()`. <span class="more">[Copies are explicit](ownership#copies-are-explicit) · [Python docs: Shallow and deep copy](https://docs.python.org/3/library/copy.html)</span>

### Closure

A small function without a name, written where you need it, such as `{ x => x > 0 }`. <span class="more">[Closures](closures) · [MDN: Closures](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Closures)</span>

### Comptime

Code the compiler runs during the build, such as a function called from a `const`. The compiler builds the result into the program. <span class="more">[Compile-time code](comptime) · [Loris Cro: What is Zig's comptime?](https://kristoff.it/blog/what-is-zig-comptime/)</span>

### Composite layer

A name for a group of layers, written `layer Quiet = { std.sys.Clock.Fixed, Greeter.Plain }`. `provide { Quiet }` provides all of them. Older code calls this a bundle. <span class="more">[Declaring your own services](effects#declaring-your-own-services) · [Effect: Merging layers](https://effect.website/docs/requirements-management/layers/#merging-layers)</span>

### Comprehension

An expression that builds a list from a loop and a filter, such as `[x * 2 for x in xs if x > 1]`. <span class="more">[Comprehensions](comprehensions) · [Python tutorial: List comprehensions](https://docs.python.org/3/tutorial/datastructures.html#list-comprehensions)</span>

### Contract

A rule on a function. `requires` must be true when it's called, and `ensures` must be true of its result. <span class="more">[Contracts on functions](refinement-contracts#contracts-on-functions) · [Eiffel: Design by contract](https://www.eiffel.org/doc/solutions/Design_by_Contract_and_Assertions)</span>

### Copy type

A small type, such as a number, that's copied when you assign it instead of moved. <span class="more">[Copy, affine and linear](types#copy-affine-and-linear) · [The Swift Programming Language: Value types](https://docs.swift.org/swift-book/documentation/the-swift-programming-language/classesandstructures#Structures-and-Enumerations-Are-Value-Types)</span>

### Cross-compile

To build a program on one kind of machine for another, such as an arm64 Linux program on an x86-64 laptop. You add `--target` to `blood build`. <span class="more">[Cross-compile overview](cross-compile-overview) · [Wikipedia: Cross compiler](https://en.wikipedia.org/wiki/Cross_compiler)</span>

## D

### Data race

Two threads touching the same memory at the same time, with at least one of them writing. Blood refuses to compile a task that changes a local declared outside it. <span class="more">[Data races](blood-vs-go#data-races) · [Wikipedia: Data race](https://en.wikipedia.org/wiki/Race_condition#Data_race)</span>

### defer

Code that runs when its block ends, including after a `return` or a failure. `errdefer` runs only after a failure. <span class="more">[defer and errdefer](defer) · [The Go Blog: Defer, panic and recover](https://go.dev/blog/defer-panic-and-recover)</span>

### Definition hash

A hash computed from a function's code. Blood uses it to tell what an edit changed. <span class="more">[Content addressing](content-addressing) · [Unison: The big idea](https://www.unison-lang.org/docs/the-big-idea/)</span>

### Derive

Having the compiler write a trait's code for you. `@derive(Eq, Show)` above a type does it for `Eq` and `Show`. <span class="more">[Derive](derive) · [Learn You a Haskell: Derived instances](https://learnyouahaskell.github.io/making-our-own-types-and-typeclasses.html#derived-instances)</span>

## E

### Effect

Anything a function does besides computing its result, such as reading a file or checking the clock. <span class="more">[Effects](effects) · [Dan Abramov: Algebraic effects for the rest of us](https://overreacted.io/algebraic-effects-for-the-rest-of-us/)</span>

### Enum

A type whose value is one of a fixed set of choices, called variants. A variant can carry data, so `.Circle(5)` can hold its radius. <span class="more">[Enums](types#enums) · [The Swift Programming Language: Associated values](https://docs.swift.org/swift-book/documentation/the-swift-programming-language/enumerations#Associated-Values)</span>

### Export

A Blood function marked `@export("name")`, which C code can call by that name once you build a library with `--emit cdylib` or `--emit staticlib`. <span class="more">[Exporting Blood to C](ffi#exporting-blood-to-c) · [The Rustonomicon: Calling Rust code from C](https://doc.rust-lang.org/nomicon/ffi.html#calling-rust-code-from-c)</span>

### Expression

Code that gives back a value. In Blood, `if`, `match`, `loop` and blocks are expressions, so `let x = if ok { 1 } else { 2 }` works. <span class="more">[Control flow](control-flow) · [Wikipedia: Expression-oriented programming language](https://en.wikipedia.org/wiki/Expression-oriented_programming_language)</span>

### Extern service

A service whose operations are C functions. Each one names its C symbol after `=`, and the package manifest has to list that symbol. <span class="more">[FFI overview](ffi-overview) · [The Rust Reference: External blocks](https://doc.rust-lang.org/reference/items/external-blocks.html)</span>

## F

### fails

The part of a function's first line that lists the failures it can raise, as in `fails { TooLong }`. Each caller handles them or lists them in its own `fails`. <span class="more">[Effects in signatures](function-effects#fails) · [The Swift Programming Language: Error handling](https://docs.swift.org/swift-book/documentation/the-swift-programming-language/errorhandling/)</span>

### Failure

A problem the program should expect, such as a missing file. The function lists it in `fails`, and the caller has to handle it or pass it on. <span class="more">[Errors](errors) · [Joe Duffy: The error model](https://joeduffyblog.com/2016/02/07/the-error-model/)</span>

### FFI

Foreign function interface: calling C code from Blood, or Blood from C. <span class="more">[FFI overview](ffi-overview) · [C, Objective-C and Java](ffi) · [The Rustonomicon: FFI](https://doc.rust-lang.org/nomicon/ffi.html)</span>

## G

### Generic

Code written once for many types. `Vec<T>` is generic: `T` stands for whatever the list holds. <span class="more">[Generic functions](generic-functions) · [Go tutorial: Getting started with generics](https://go.dev/doc/tutorial/generics)</span>

### Grant

Approval in your workspace for a dependency of a dependency to use capabilities. A package you didn't add yourself gets none without one, even when the package that pulls it in has them. <span class="more">[Granting access](capabilities#granting-access) · [Deno: Security and permissions](https://docs.deno.com/runtime/fundamentals/security/)</span>

## H

### Heap

Memory for values that can grow or outlive the call that made them. A `Vec` keeps its items there. <span class="more">[Memory](memory) · [The Memory Management Reference: Heap](https://www.memorymanagement.org/glossary/h.html#term-heap)</span>

## I

### Incremental compilation

Checking only what an edit can affect, and reusing saved results for the rest. <span class="more">[Incremental compilation](incremental) · [Rust compiler guide: Incremental compilation in detail](https://rustc-dev-guide.rust-lang.org/queries/incremental-compilation-in-detail.html)</span>

### Invariant

A rule that must be true in every state, such as "both doors are never open". <span class="more">[Model checking](model-checking) · [Learn TLA+: Invariants](https://learntla.com/core/invariants.html)</span>

### Iterator

A value whose `next` method gives one item at a time, until it gives `.None`. `for` can walk any iterator. <span class="more">[Iterators](iterators) · [The Rust Book: Processing a series of items with iterators](https://doc.rust-lang.org/book/ch13-02-iterators.html)</span>

## K

### Keyword

A word the language gives a meaning, such as `fn` or `match`. Some can't be used as names, and others only mean something in one position. <span class="more">[Keywords](keywords) · [Wikipedia: Reserved word](https://en.wikipedia.org/wiki/Reserved_word)</span>

## L

### Layer

An implementation of a service. The file service has one layer for the real disk and one that keeps files in memory for tests. <span class="more">[Layers](layers) · [Effect: Layers](https://effect.website/docs/requirements-management/layers/)</span>

### Lifetime

In Rust, the part of a reference's type that says how long the reference is valid, written `'a`. Blood has none: the compiler works out each view's [origin](#origin) from your code, and `from { a }` limits it where you want to. <span class="more">[Lifetimes](references#lifetimes) · [The Rust Book: Lifetimes](https://doc.rust-lang.org/book/ch10-03-lifetime-syntax.html)</span>

### Linear type

A type whose values must be used up exactly once. An open file is linear, so code that forgets to close it doesn't compile. <span class="more">[Linear types](linear-types) · [Yoshua Wuyts: Linear types assume convergence](https://blog.yoshuawuyts.com/linear-types-assume-convergence/)</span>

### Linker

The tool that joins compiled object files and libraries into one program. For Linux, Windows and WebAssembly, Blood uses LLVM's linker, `lld`. <span class="more">[What you need to install](cross-compile-overview#what-you-need-to-install) · [LLD, the LLVM linker](https://lld.llvm.org/)</span>

### Lock file

`package.lock`, which records the exact version of everything a project depends on. <span class="more">[package.lock](package-format#package-lock) · [Andrew Nesbitt: In defence of lockfiles](https://nesbitt.io/2026/12/07/in-defence-of-lockfiles.html)</span>

## M

### Manifest

The `package.blood` file. It gives the package's name, what it depends on and what it may touch. <span class="more">[Package format](package-format) · [The Cargo Book: The manifest format](https://doc.rust-lang.org/cargo/reference/manifest.html)</span>

### Method

A function you call on a value, as in `p.sum()`. It's named after its type, `Point.sum`, and takes the value as its first parameter. <span class="more">[Methods](methods) · [A Tour of Go: Methods](https://go.dev/tour/methods/1)</span>

### Model checking

Checking every state a design can reach, to find an order of events that breaks it. <span class="more">[Model checking](model-checking) · [Hillel Wayne: Learn TLA+](https://learntla.com/)</span>

### Move

Handing a value to a new owner, written `move xs`. After that, the compiler refuses code that uses the old name. <span class="more">[Three ways to pass a value](ownership#three-ways-to-pass-a-value) · [The Rust Book: Move](https://doc.rust-lang.org/book/ch04-01-what-is-ownership.html#variables-and-data-interacting-with-move)</span>

### musl

A small C library for Linux that can be built into a program. A Blood program built for a musl target is one static file that runs on any Linux with the same CPU. <span class="more">[Static Linux binaries with musl](targets#static-linux-binaries-with-musl) · [musl libc](https://musl.libc.org/)</span>

### Mutex

A lock around a value, so only one task at a time can change it. <span class="more">[Mutex](shared-state#mutex) · [A Tour of Go: sync.Mutex](https://go.dev/tour/concurrency/9)</span>

## N

### Namespace

The first part of a definition's full name. In `std.text.join` it's `std.text`. <span class="more">[Files and namespaces](basics#files-and-namespaces) · [Wikipedia: Namespace](https://en.wikipedia.org/wiki/Namespace)</span>

### needs

The part of a function's first line that lists the services it uses, as in `needs { std.sys.Fs }`. <span class="more">[Declaring needs](effects#declaring-needs) · [Koka: Effect types](https://koka-lang.github.io/koka/doc/book.html#sec-effect-types)</span>

### Null

Blood doesn't have it. A value that may be missing is an `Option`, and the compiler refuses to use one as a plain value. <span class="more">[No null](common-types#no-null) · [Tony Hoare: Null references, the billion dollar mistake](https://www.infoq.com/presentations/Null-References-The-Billion-Dollar-Mistake-Tony-Hoare/)</span>

## O

### Option

A value that may be missing: `.Some(3)` or `.None`. Blood uses it where other languages use null. <span class="more">[Option](common-types#option) · [The Swift Programming Language: Optionals](https://docs.swift.org/swift-book/documentation/the-swift-programming-language/thebasics#Optionals)</span>

### Origin

The place a view points into. The compiler works this out, so you never write a lifetime as you would in Rust. <span class="more">[Where views come from](ownership#where-views-come-from) · [The Rust Book: Lifetimes](https://doc.rust-lang.org/book/ch10-03-lifetime-syntax.html)</span>

### Overflow

A result too big or too small for its type, such as `250 + 10` in a `u8`. Blood traps on it in every build, release builds included. `@overflow(wrap)` or a `wrapping_` method makes it wrap instead. <span class="more">[Arithmetic is checked](basics#arithmetic-is-checked) · [Wikipedia: Integer overflow](https://en.wikipedia.org/wiki/Integer_overflow)</span>

### Owner

The one binding responsible for a value. Blood frees the value when that binding goes out of scope, unless you moved the value somewhere else first. <span class="more">[Owners and borrows](ownership#owners-and-borrows) · [The Rust Book: Ownership rules](https://doc.rust-lang.org/book/ch04-01-what-is-ownership.html#ownership-rules)</span>

## P

### Package

A folder with a `package.blood` file in it. <span class="more">[Using packages](packages) · [Go docs: How to write Go code](https://go.dev/doc/code)</span>

### Pattern

A shape to match a value against. `.Circle(r)` matches a circle and puts its radius in `r`. <span class="more">[match and patterns](patterns) · [Real World OCaml: Lists and patterns](https://dev.realworldocaml.org/lists-and-patterns.html)</span>

### Prelude

The standard library names you can write without a path, such as `Vec` and `Option`. <span class="more">[Names that need no path](basics#names-that-need-no-path) · [Rust std: The prelude](https://doc.rust-lang.org/std/prelude/)</span>

### Property test

A test that states a rule, which Blood checks against inputs it generates. <span class="more">[Property testing](property-testing) · [Teleport: Property based thinking](https://goteleport.com/blog/property-based-thinking/)</span>

### provide

A block that picks the layer for each service the code inside it uses, as in `provide { std.sys.MemFs } { ... }`. <span class="more">[How provide orders layers](layers#how-provide-orders-layers) · [Koka: Effect handlers](https://koka-lang.github.io/koka/doc/book.html#sec-handlers)</span>

## R

### Refinement type

A type with a rule attached, such as `u64 where self <= 100`. The value is checked once, when it enters the type. <span class="more">[Refinement types](refinement-contracts#refinement-types) · [Jhala and Vazou: Refinement types, a tutorial](https://arxiv.org/abs/2010.07763)</span>

### Result

Either a value, `.Ok(3)`, or an error, `.Err(e)`. Most Blood functions declare `fails` instead of returning one. <span class="more">[Result](common-types#result) · [Scott Wlaschin: Railway oriented programming](https://fsharpforfunandprofit.com/rop/)</span>

## S

### Scope

A block where you start tasks with `fork`. It ends when they've all finished. <span class="more">[scope and fork](structured-concurrency#scope-and-fork) · [Ron Veen: JEP 543, structured concurrency in Java](https://ronveen.com/posts/jep-543-structured-concurrency/)</span>

### Seed

The number that random inputs are made from. The same seed gives the same run, so you can repeat a failure. <span class="more">[Seeds, fuzzing and replay](property-testing#more-seeds-fuzzing-and-replay) · [Hypothesis: Reproducing failures](https://hypothesis.readthedocs.io/en/latest/reproducing.html)</span>

### Service

A set of operations that a function lists in `needs`, such as `std.sys.Fs` for files. The function's caller decides how they're implemented by providing a layer. <span class="more">[Effects](effects) · [Will Richardson: Dependency injection is just effects](https://willhbr.net/2026/03/02/async-inject-and-effects/#dependency-injection-is-just-effects)</span>

### Shrinking

Reducing a failing input to a smaller one that still fails. <span class="more">[Property testing](property-testing) · [Hypothesis: Integrated vs type-based shrinking](https://hypothesis.works/articles/integrated-shrinking/)</span>

### Simulation

Running real code against a simulated disk, network and clock. The test decides when the disk crashes or a reply is slow. <span class="more">[Simulation testing](simulation) · [Unmesh Joshi: Deterministic simulation testing](https://martinfowler.com/articles/deterministic-simulation-testing.html)</span>

### Slice

Part of a list or a string, such as `xs[1..3]`, borrowed without copying it. <span class="more">[Vec and slices](common-types#vec-and-slices) · [The Go Blog: Slices, usage and internals](https://go.dev/blog/slices-intro)</span>

### Struct

A type made of named fields, such as a `Point` with an `x` and a `y`. <span class="more">[Structs](types#structs) · [A Tour of Go: Structs](https://go.dev/tour/moretypes/2)</span>

### Structured concurrency

The rule that a task belongs to the block that started it, and the block waits for it. <span class="more">[Structured concurrency](structured-concurrency) · [LWN: Zig explores structured concurrency](https://lwn.net/Articles/1068409/)</span>

### Sysroot

A folder laid out like another system's root, with its C headers and libraries. A cross build links against it instead of your machine's own files. <span class="more">[What you need to install](cross-compile-overview#what-you-need-to-install) · [Clang: Target-specific libraries](https://clang.llvm.org/docs/CrossCompilation.html#target-specific-libraries)</span>

## T

### Target

The system a program is built for, such as Linux, Windows or WebAssembly. <span class="more">[Targets](targets) · [Clang: Cross-compilation and target triples](https://clang.llvm.org/docs/CrossCompilation.html)</span>

### Task

A piece of work that can run at the same time as others. <span class="more">[Running tasks](structured-concurrency#running-tasks) · [Tokio tutorial: Spawning](https://tokio.rs/tokio/tutorial/spawning)</span>

### Toolchain

One installed version of the `blood` command and its standard library. `blood toolchain use {{VERSION}}` pins a project to it, and `blood` switches to the pinned version whenever you work in that project. <span class="more">[blood toolchain](cli#toolchain) · [rustup: Overrides](https://rust-lang.github.io/rustup/overrides.html)</span>

### Trait

A set of functions a type can implement. A type with the `Ord` trait can be compared and sorted. <span class="more">[Traits](generics-traits#traits) · [The Swift Programming Language: Protocols](https://docs.swift.org/swift-book/documentation/the-swift-programming-language/protocols)</span>

### Trap

A bug that stops the program and prints where, such as an index out of range. <span class="more">[Traps](errors#traps) · [Joe Duffy: Bugs aren't recoverable errors](https://joeduffyblog.com/2016/02/07/the-error-model/#bugs-arent-recoverable-errors)</span>

### Triple

LLVM's full name for a target, such as `aarch64-unknown-linux-gnu`. It names the CPU, the vendor, the system and the C library. `--target` takes a triple as well as a short name like `linux-arm64`. <span class="more">[Pick a target](cross-compile-overview#pick-a-target) · [Clang: Target triple](https://clang.llvm.org/docs/CrossCompilation.html#target-triple)</span>

### Tuple

A few values grouped without a name, such as the `(u64, u64)` a function returns. You read them with `.0` and `.1`, or take them apart with `let (lo, hi) = ...`. <span class="more">[Tuples](types#tuples) · [The Rust Book: The tuple type](https://doc.rust-lang.org/book/ch03-02-data-types.html#the-tuple-type)</span>

### Typed hole

A placeholder such as `?1: u64` that you write where code is missing. The compiler lists the variables that would fit there. <span class="more">[Typed holes](diagnostics#typed-holes) · [GHC User's Guide: Typed holes](https://downloads.haskell.org/ghc/latest/docs/users_guide/exts/typed_holes.html)</span>

## V

### Variant

One of the choices of an enum, written with a leading dot, such as `.None` or `.Circle(5)`. A variant can carry data. <span class="more">[Enums](types#enums) · [Wikipedia: Tagged union](https://en.wikipedia.org/wiki/Tagged_union)</span>

### View

A borrow kept in a variable, as in `let w = v[0]`. It's read-only unless it's a slice from `slice_mut`. Nothing else can change what it points at until you've finished with it. <span class="more">[Views](ownership#views) · [The Swift Programming Language: Conflicting access to memory](https://docs.swift.org/swift-book/documentation/the-swift-programming-language/memorysafety#Understanding-Conflicting-Access-to-Memory)</span>

## W

### WASI

A standard set of system calls for WebAssembly programs that run outside a browser, under a runtime such as wasmtime. Blood's `wasm32-wasi` programs can print, and little else so far. <span class="more">[WASI](webassembly#wasi) · [WASI.dev](https://wasi.dev/)</span>

### WebAssembly

A format for programs that run in a web browser. The [Lab](https://lab.blooddocs.dev/) compiles your code to it. <span class="more">[WebAssembly](webassembly) · [MDN: WebAssembly concepts](https://developer.mozilla.org/en-US/docs/WebAssembly/Guides/Concepts)</span>

### Workspace

Several packages kept in one project, listed in `workspace.blood`. <span class="more">[Several packages in one project](packages#several-packages-in-one-project) · [Andrew Nesbitt: Workspaces and monorepos in package managers](https://nesbitt.io/2026/01/18/workspaces-and-monorepos-in-package-managers.html)</span>

### Wrapping layer

A layer that sits on top of another layer of the same service and changes some of its operations. One can tag every line a library prints. Also called a wrapper or wrapped layer. <span class="more">[Wrapping layers](layers#wrapping-layers) · [Refactoring.Guru: The decorator pattern](https://refactoring.guru/design-patterns/decorator)</span>

</div>
