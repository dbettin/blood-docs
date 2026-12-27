---
title: Glossary
description: Short definitions of the words you'll run into while learning Blood, each with a link to the page that explains it.
---

If you're new, read the first group and look up the rest when you meet them. Press `/` to search for a word from any page.

<div class="gloss">

## Building blocks

### Binding

A name for a value, made with `let`. You can reassign it later without marking it first. [Variables](basics#variables)

### Struct

A type made of named fields, such as a `Point` with an `x` and a `y`. [Structs](types#structs)

### Enum

A type whose value is one of a fixed set of choices, called variants. A variant can carry data, so `.Circle(5)` can hold its radius. [Enums](types#enums)

### Option

A value that may be missing: `.Some(3)` or `.None`. Blood uses it where other languages use null. [Option](common-types#option)

### Result

Either a value, `.Ok(3)`, or an error, `.Err(e)`. Most Blood functions declare `fails` instead of returning one. [Result](common-types#result)

### Slice

A look at part of a list or a string, such as `xs[1..3]`, without copying it. [Vec and slices](common-types#vec-and-slices)

### Pattern

A shape you compare a value with, which can also pull out its parts. `.Circle(r)` fits a circle and names its radius `r`. [Patterns](patterns)

### Method

A function you call on a value, as in `p.sum()`. It's named after its type, `Point.sum`, and takes the value as its first parameter. [Methods](functions#methods)

### Closure

A small function without a name, written where you need it, such as `{ x => x > 0 }`. [Closures](functions#closures)

### Namespace

The first part of a definition's full name. In `std.text.join` it's `std.text`. [Files and namespaces](basics#files-and-namespaces)

### Prelude

The few standard library names you can write without a path, such as `Vec` and `Option`. [Names that need no path](basics#names-that-need-no-path)

## Types that work for many types

### Generic

Code written once for many types. `Vec<T>` is generic: `T` stands for whatever the list holds. [Generics](generics-traits#generic-functions)

### Trait

A list of functions a type can provide. A type with the `Ord` trait can be compared and sorted. [Traits](generics-traits#traits)

### Bound

The traits a generic type must have, written after a colon. `<T: std.Ord>` accepts only types that can be compared. [Generic functions](generics-traits#generic-functions)

### Derive

`@derive(Eq, Show)` above a type has the compiler write the code for those traits. [Derive](derive)

### Refinement type

A type with a rule attached, such as `u64 where self <= 100`. The value is checked once, when it enters the type. [Refinement types](refinement-contracts#refinement-types)

### Contract

A rule on a function. `requires` is what the caller must get right, and `ensures` is what the function promises about its answer. [Contracts on functions](refinement-contracts#contracts-on-functions)

### Comptime

Code the compiler runs during the build, such as a function called from a `const`. The program starts with the answer already stored in it. [Compile-time code](comptime)

## Memory

### Owner

The one binding responsible for a value. The value is freed when its owner goes away. [Owners and borrows](ownership#owners-and-borrows)

### Borrow

Using a value without taking it over. Many readers can borrow a value at once, or one writer. [Owners and borrows](ownership#owners-and-borrows)

### Move

Handing a value to a new owner, written `move xs`. After that, the compiler refuses code that uses the old name. [Three ways to pass a value](ownership#three-ways-to-pass-a-value)

### View

A read-only borrow kept in a variable, as in `let w = v[0]`. You can't change what it points at until you've finished with it. [Views](ownership#views)

### Origin

The place a view points into. The compiler works this out, so you never write a lifetime as you would in Rust. [Where views come from](ownership#where-views-come-from)

### Clone

A full second copy, made only when you write `.clone()`. [Copies are explicit](ownership#copies-are-explicit)

### Copy type

A small type, such as a number, that's copied when you assign it instead of moved. [Copy, affine and linear](types#copy-affine-and-linear)

### Affine type

A type whose values move when you assign them and can be dropped at any time. Your own types are affine unless you say otherwise. [Copy, affine and linear](types#copy-affine-and-linear)

### Linear type

A type whose values must be used up exactly once. An open file is linear, so code that forgets to close it doesn't compile. [Linear types](linear-types)

### Heap

Memory for values that can grow or outlive the call that made them. A `Vec` keeps its items there. [Memory](memory)

### Arena

A block of memory that many small values share. They're all freed together, in one go. [Arenas](memory#arenas)

## Effects and errors

### Effect

Anything a function does besides working out its answer, such as reading a file or checking the clock. [Effects](effects)

### needs

The part of a function's first line that lists the services it uses, as in `needs { std.sys.Fs }`. [Declaring needs](effects#declaring-needs)

### Service

A list of things a function can ask for. `std.sys.Fs` is the service for files. [Effects](effects)

### Layer

The code that answers for a service. One layer can use the real disk and another can keep files in memory for a test. [Layers](layers)

### provide

The block that picks which layer answers for a service. [How provide orders layers](layers#how-provide-orders-layers)

### Capability

Permission for a package to touch something outside itself, such as files or the network. A package you download has none until you grant it. [Capabilities](capabilities)

### Failure

A problem the program should expect, such as a missing file. The function lists it in `fails`, and the caller has to deal with it. [Errors](errors)

### Trap

A bug that stops the program and prints where, such as an index out of range. [Traps](errors#traps)

### defer

Cleanup that runs when you leave its block, whether by `return` or by a failure. `errdefer` runs only after a failure. [defer and errdefer](control-flow#defer-and-errdefer)

## Concurrency

### Task

A piece of work that can run at the same time as others. [Running tasks](structured-concurrency#running-tasks)

### Structured concurrency

The rule that a task belongs to the block that started it, and the block waits for it. [Structured concurrency](structured-concurrency)

### Scope

A block you can start any number of tasks in with `fork`. It ends when they've all finished. [scope and fork](structured-concurrency#scope-and-fork)

### Cancellation

Stopping a task before it finishes. It stops at its next sleep or wait. [Cancellation](structured-concurrency#cancellation)

### Channel

A queue that carries values from one task to another, in the order they were sent. [Channel](channels-sync#channel)

### Mutex

A lock around a value, so only one task at a time can change it. [Mutex](channels-sync#mutex)

### Atomic

A number or a `bool` that several threads can change safely without a lock. [Atomic](channels-sync#atomic)

## Testing

### Property test

A test that states a rule and lets Blood make up inputs to try to break it. [Property testing](property-testing)

### Shrinking

Cutting a failing input down to a smaller one that still fails, so it's easier to debug. [Property testing](property-testing)

### Seed

The number that random inputs are made from. The same seed gives the same run, so you can repeat a failure. [Seeds, fuzzing and replay](property-testing#more-seeds-fuzzing-and-replay)

### Model checking

Trying every state a design can reach, to find the unlucky order of events that breaks it. [Model checking](model-checking)

### Invariant

A rule that must be true in every state, such as "both doors are never open". [Model checking](model-checking)

### Simulation

Running real code against a pretend disk, network and clock, so a test can cause a crash or a slow reply. [Simulation testing](simulation)

## Tools and packages

### Package

A folder with a `package.blood` file in it. [Using packages](packages)

### Manifest

The `package.blood` file. It gives the package's name, what it depends on and what it may touch. [Package format](package-format)

### Lock file

`package.lock`, which records the exact version of everything a project depends on. [package.lock](package-format#package-lock)

### Workspace

Several packages kept in one project, listed in `workspace.blood`. [Several packages in one project](packages#several-packages-in-one-project)

### Target

The system a program is built for, such as Linux, Windows or WebAssembly. [Targets](targets)

### WebAssembly

A format for programs that run in a web browser. The [playground](playground) compiles your code to it. [WebAssembly](webassembly)

### FFI

Calling C code from Blood, or Blood from C. The letters stand for foreign function interface. [FFI](ffi)

### Definition hash

A fingerprint worked out from a function's code. Blood uses it to tell what an edit changed. [Content addressing](content-addressing)

### Incremental compilation

Checking only what an edit can affect, and reusing saved results for the rest. [Incremental compilation](incremental)

### Typed hole

A gap you leave in your code on purpose, written `?1: u64`. The compiler lists the variables that would fit. [Typed holes](diagnostics#typed-holes)

</div>
