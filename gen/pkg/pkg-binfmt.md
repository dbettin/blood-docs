---
title: binfmt
description: ELF, Mach-O, PE, archives and DWARF line tables. 405 public items.
---

```sh
blood pkg add binfmt
```

This page has the README from [pkg/binfmt](https://github.com/anomalyco/blood/tree/v0.0.29/pkg/binfmt) at v0.0.29, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

Pure-Blood readers and writers for native toolchain binary formats (`caps: []`, zero `unsafe`, zero `.copy()`). Every read is bounds-checked and malformed input returns a typed refusal or `None`.

## Files

- `elf64.blood` — ELF64 and `ar` archives
- `macho64.blood`, `codesign.blood` — Mach-O 64 and ad-hoc code signatures
- `pe.blood` — PE32 / PE32+
- `dwarf_line.blood` — DWARF line tables
- `symbols.blood` — symbol tables, build IDs, offset-to-vaddr, and line lookup
- `x86_isa_scan.blood` — x86-64 instruction scanning
- `endian.blood`, `patch.blood` — endian helpers and binary patching

## Tests

```sh
blood check pkg/binfmt/
blood test pkg/binfmt/
```

## API

Generated with `blood map` and `blood show` from blood 0.0.29. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="binfmt-AdhocSignPlan"><a class="ref-name" href="#binfmt-AdhocSignPlan">binfmt.AdhocSignPlan</a><a class="ref-of" href="#of-binfmt-AdhocSignPlan">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/codesign.blood#L226" target="_blank" rel="noopener" title="binfmt.AdhocSignPlan on GitHub">pkg/binfmt/codesign.blood ↗</a></div>

```blood sig
pub struct binfmt.AdhocSignPlan { parts: SignatureParts, sig_off: u64, hash_offset: u64, pages: u64, cd_len: u64, blob_len: u64, exec_flags: u64, linkedit_filesize: u64, linkedit_vmsize: u64, final_size: u64, .. }
```

Validated coordinates, sizes, and NUL-free signing identifier for an ad-hoc signature,
computed once from a Mach-O header prefix and total file length so in-memory and streaming
signers share every bound, alignment, `execSegFlags` choice, identifier, and size.
`identifier` is `priv` so plans are constructed only by `plan_adhoc` and cannot drift from
`hash_offset` or `cd_len`.

<div class="ref-members" id="of-binfmt-AdhocSignPlan">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="binfmt-AdhocSignPlan-patch_header" data-of="binfmt.AdhocSignPlan"><a class="ref-name" href="#binfmt-AdhocSignPlan-patch_header">binfmt.AdhocSignPlan.patch_header</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/codesign.blood#L567" target="_blank" rel="noopener" title="binfmt.AdhocSignPlan.patch_header on GitHub">pkg/binfmt/codesign.blood ↗</a></div>

```blood sig
pub fn binfmt.AdhocSignPlan.patch_header(plan: AdhocSignPlan, mut bytes: std.bytes.Bytes)
```

Patches `LC_CODE_SIGNATURE` and `__LINKEDIT.{filesize,vmsize}` in `bytes` (which starts at file
offset 0 and covers the load commands) before page 0 is hashed, because the directory covers
those very bytes.

<div class="ref-item" id="binfmt-AdhocSignPlan-start_code_directory" data-of="binfmt.AdhocSignPlan"><a class="ref-name" href="#binfmt-AdhocSignPlan-start_code_directory">binfmt.AdhocSignPlan.start_code_directory</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/codesign.blood#L576" target="_blank" rel="noopener" title="binfmt.AdhocSignPlan.start_code_directory on GitHub">pkg/binfmt/codesign.blood ↗</a></div>

```blood sig
pub fn binfmt.AdhocSignPlan.start_code_directory(plan: AdhocSignPlan) -> Vec<u8>
```

Allocates and encodes the `CS_CodeDirectory` header and NUL-terminated identifier stored in
`plan`, ready for `push_page_hashes` to append all `plan.pages` SHA-256 digests.

</div>

<div class="ref-item" id="binfmt-ArArchive"><a class="ref-name" href="#binfmt-ArArchive">binfmt.ArArchive</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/elf64.blood#L214" target="_blank" rel="noopener" title="binfmt.ArArchive on GitHub">pkg/binfmt/elf64.blood ↗</a></div>

```blood sig
pub struct binfmt.ArArchive { thin: bool, members: std.Vec<ArMember> }
```

A decoded `ar` or thin-`ar` archive: its members in header order.

<div class="ref-item" id="binfmt-ArHeader"><a class="ref-name" href="#binfmt-ArHeader">binfmt.ArHeader</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/elf64.blood#L198" target="_blank" rel="noopener" title="binfmt.ArHeader on GitHub">pkg/binfmt/elf64.blood ↗</a></div>

```blood sig
pub struct binfmt.ArHeader { name: ArName, size: u64 }
```

One decoded 60-byte `ar` member header (pure, zero-allocation).

<div class="ref-item" id="binfmt-ArMember"><a class="ref-name" href="#binfmt-ArMember">binfmt.ArMember</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/elf64.blood#L204" target="_blank" rel="noopener" title="binfmt.ArMember on GitHub">pkg/binfmt/elf64.blood ↗</a></div>

```blood sig
pub struct binfmt.ArMember { name: str, header_offset: u64, data_offset: u64, size: u64, is_symbol_table: bool, is_string_table: bool }
```

One member of an `ar` archive.

<div class="ref-item" id="binfmt-BuildVersion"><a class="ref-name" href="#binfmt-BuildVersion">binfmt.BuildVersion</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L212" target="_blank" rel="noopener" title="binfmt.BuildVersion on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub struct binfmt.BuildVersion { platform: u32, minos: u32, sdk: u32, ntools: u32 }
```

One `LC_BUILD_VERSION` command.

<div class="ref-item" id="binfmt-CodeDirectoryRef"><a class="ref-name" href="#binfmt-CodeDirectoryRef">binfmt.CodeDirectoryRef</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/codesign.blood#L174" target="_blank" rel="noopener" title="binfmt.CodeDirectoryRef on GitHub">pkg/binfmt/codesign.blood ↗</a></div>

```blood sig
pub struct binfmt.CodeDirectoryRef { file_off: u64, hash_offset: u64, ident_offset: u64, cd_len: u64, n_code: u64, code_limit: u64 }
```

The `CS_CodeDirectory` and its page-hash slots, located through the one layout table.

- `file_off: u64`: File offset of the `CS_CodeDirectory` structure itself.
- `hash_offset: u64`: Offset of slot 0 from `file_off`: page `p` hashes into `file_off + hash_offset + 32 * p`.
- `ident_offset: u64`: Offset of the identifier string from `file_off`.
- `cd_len: u64`: The directory's own declared length.
- `n_code: u64`: Number of code slots the directory holds.
- `code_limit: u64`: Bytes of the image the slots cover (`LC_CODE_SIGNATURE.dataoff`).

<div class="ref-item" id="binfmt-CodeSignature"><a class="ref-name" href="#binfmt-CodeSignature">binfmt.CodeSignature</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/codesign.blood#L126" target="_blank" rel="noopener" title="binfmt.CodeSignature on GitHub">pkg/binfmt/codesign.blood ↗</a></div>

```blood sig
pub struct binfmt.CodeSignature { dataoff: u64, datasize: u64, pages: u64, identifier: str }
```

A written signature's coordinates.

<div class="ref-item" id="binfmt-DirHeader"><a class="ref-name" href="#binfmt-DirHeader">binfmt.DirHeader</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/codesign.blood#L210" target="_blank" rel="noopener" title="binfmt.DirHeader on GitHub">pkg/binfmt/codesign.blood ↗</a></div>

```blood sig
pub struct binfmt.DirHeader { hash_offset: u64, ident_offset: u64, ident: str, n_code: u64, code_limit: u64, exec_base: u64, exec_limit: u64, exec_flags: u64 }
```

The bytes patched into a CodeDirectory header.

<div class="ref-item" id="binfmt-Dylib"><a class="ref-name" href="#binfmt-Dylib">binfmt.Dylib</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L202" target="_blank" rel="noopener" title="binfmt.Dylib on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub struct binfmt.Dylib { cmd: u32, name_off: u32, name_len: u32, current_version: u32, compatibility_version: u32 }
```

One dylib load command: `LC_LOAD_DYLIB`, its weak variant, a re-export, an upward link, or
the image's own install name.

<div class="ref-item" id="binfmt-DynamicInfo"><a class="ref-name" href="#binfmt-DynamicInfo">binfmt.DynamicInfo</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/elf64.blood#L155" target="_blank" rel="noopener" title="binfmt.DynamicInfo on GitHub">pkg/binfmt/elf64.blood ↗</a></div>

```blood sig
pub struct binfmt.DynamicInfo { needed: std.Vec<str>, soname: std.Option<str>, has_relr: bool, relr_size: u64 }
```

The facts the dynamic gate reads: every `DT_NEEDED` name, `DT_SONAME`, and whether a
`DT_RELR` table is present.

<div class="ref-item" id="binfmt-Dysymtab"><a class="ref-name" href="#binfmt-Dysymtab">binfmt.Dysymtab</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L230" target="_blank" rel="noopener" title="binfmt.Dysymtab on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub struct binfmt.Dysymtab { ilocalsym: u32, nlocalsym: u32, iextdefsym: u32, nextdefsym: u32, iundefsym: u32, nundefsym: u32, tocoff: u32, ntoc: u32, modtaboff: u32, nmodtab: u32, extrefsymoff: u32, nextrefsyms: u32, indirectsymoff: u32, nindirectsyms: u32, extreloff: u32, nextrel: u32, locreloff: u32, nlocrel: u32 }
```

The `LC_DYSYMTAB` fields a strip or a signing pass must update.

<div class="ref-item" id="binfmt-Ehdr"><a class="ref-name" href="#binfmt-Ehdr">binfmt.Ehdr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/elf64.blood#L102" target="_blank" rel="noopener" title="binfmt.Ehdr on GitHub">pkg/binfmt/elf64.blood ↗</a></div>

```blood sig
pub struct binfmt.Ehdr { e_type: u16, e_machine: u16, e_version: u32, e_entry: u64, e_phoff: u64, e_shoff: u64, e_flags: u32, e_ehsize: u16, e_phentsize: u16, e_phnum: u16, e_shentsize: u16, e_shnum: u64, e_shstrndx: u64 }
```

The 64-byte `Elf64_Ehdr`.

<div class="ref-item" id="binfmt-Elf64File"><a class="ref-name" href="#binfmt-Elf64File">binfmt.Elf64File</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/elf64.blood#L147" target="_blank" rel="noopener" title="binfmt.Elf64File on GitHub">pkg/binfmt/elf64.blood ↗</a></div>

```blood sig
pub struct binfmt.Elf64File { ehdr: Ehdr, phdrs: std.Vec<Phdr>, shdrs: std.Vec<Shdr> }
```

One decoded ELF64 image: its header plus owned program and section header tables.

<div class="ref-item" id="binfmt-Elf64SymbolAt"><a class="ref-name" href="#binfmt-Elf64SymbolAt">binfmt.Elf64SymbolAt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/patch.blood#L132" target="_blank" rel="noopener" title="binfmt.Elf64SymbolAt on GitHub">pkg/binfmt/patch.blood ↗</a></div>

```blood sig
pub struct binfmt.Elf64SymbolAt { vaddr: u64, file_offset: u64, size: u64 }
```

A function symbol resolved against the image that names it.

- `vaddr: u64`: Virtual address the symbol names.
- `file_offset: u64`: File offset that address translates to through its `PT_LOAD`.
- `size: u64`: Byte size the symbol table entry declares.

<div class="ref-item" id="binfmt-ElfPatchReceipt"><a class="ref-name" href="#binfmt-ElfPatchReceipt">binfmt.ElfPatchReceipt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/patch.blood#L92" target="_blank" rel="noopener" title="binfmt.ElfPatchReceipt on GitHub">pkg/binfmt/patch.blood ↗</a></div>

```blood sig
pub struct binfmt.ElfPatchReceipt { file_offset: u64, len: u64, segment_vaddr: u64, segment_offset: u64, segment_filesz: u64, pages_touched: u64 }
```

What an ELF64 patch proved and wrote.

- `file_offset: u64`: First file offset the patch wrote.
- `len: u64`: Number of bytes the patch wrote.
- `segment_vaddr: u64`: Virtual address of the executable `PT_LOAD` holding the window.
- `segment_offset: u64`: File offset of that segment.
- `segment_filesz: u64`: File size of that segment.
- `pages_touched: u64`: 4 KiB pages the window touches (informational: ELF carries no page hashes).

<div class="ref-item" id="binfmt-FatHeader"><a class="ref-name" href="#binfmt-FatHeader">binfmt.FatHeader</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L379" target="_blank" rel="noopener" title="binfmt.FatHeader on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub struct binfmt.FatHeader { slots: u32, wide: bool, swapped: bool }
```

A universal header: how many slice entries follow it, how wide one entry is, and whether its
fields are byte-swapped (`FAT_CIGAM*`).

<div class="ref-item" id="binfmt-FatSlice"><a class="ref-name" href="#binfmt-FatSlice">binfmt.FatSlice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L263" target="_blank" rel="noopener" title="binfmt.FatSlice on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub struct binfmt.FatSlice { cputype: u32, cpusubtype: u32, offset: u64, size: u64, align: u32 }
```

One 32-bit universal-binary slice.

<div class="ref-item" id="binfmt-FoundString"><a class="ref-name" href="#binfmt-FoundString">binfmt.FoundString</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/x86_isa_scan.blood#L78" target="_blank" rel="noopener" title="binfmt.FoundString on GitHub">pkg/binfmt/x86_isa_scan.blood ↗</a></div>

```blood sig
pub struct binfmt.FoundString { offset: u64, text: str, utf16: bool }
```

One printable string found in a binary.

<div class="ref-item" id="binfmt-GlibcNeeds"><a class="ref-name" href="#binfmt-GlibcNeeds">binfmt.GlibcNeeds</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/elf64.blood#L165" target="_blank" rel="noopener" title="binfmt.GlibcNeeds on GitHub">pkg/binfmt/elf64.blood ↗</a></div>

```blood sig
pub struct binfmt.GlibcNeeds { versions: std.Vec<str>, max: str }
```

The GLIBC symbol versions a `.gnu.version_r` section names. No ceiling is baked in: a caller
compares `max` against its own with `compare_versions`, and reads `versions` for the names
that are not numeric at all (`ABI_DT_RELR`, `PRIVATE`), which `max` never counts.

- `max: str`: The highest numeric version, or the empty string when none is numeric.

<div class="ref-item" id="binfmt-Instr"><a class="ref-name" href="#binfmt-Instr">binfmt.Instr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/x86_isa_scan.blood#L94" target="_blank" rel="noopener" title="binfmt.Instr on GitHub">pkg/binfmt/x86_isa_scan.blood ↗</a></div>

```blood sig
pub struct binfmt.Instr { len: u64, kind: std.Option<IsaKind>, opcode: u32 }
```

The decoded shape of one instruction.

<div class="ref-item" id="binfmt-IsaHit"><a class="ref-name" href="#binfmt-IsaHit">binfmt.IsaHit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/x86_isa_scan.blood#L62" target="_blank" rel="noopener" title="binfmt.IsaHit on GitHub">pkg/binfmt/x86_isa_scan.blood ↗</a></div>

```blood sig
pub struct binfmt.IsaHit { at: u64, kind: IsaKind, opcode: u32 }
```

One flagged instruction: where it starts and what it needs.

<div class="ref-item" id="binfmt-IsaScan"><a class="ref-name" href="#binfmt-IsaScan">binfmt.IsaScan</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/x86_isa_scan.blood#L70" target="_blank" rel="noopener" title="binfmt.IsaScan on GitHub">pkg/binfmt/x86_isa_scan.blood ↗</a></div>

```blood sig
pub struct binfmt.IsaScan { hits: std.Vec<IsaHit>, instructions: u64, undecodable: u64 }
```

The whole scan: every hit, how many instructions were decoded, and how many bytes could not be.

<div class="ref-item" id="binfmt-LeakFind"><a class="ref-name" href="#binfmt-LeakFind">binfmt.LeakFind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/x86_isa_scan.blood#L86" target="_blank" rel="noopener" title="binfmt.LeakFind on GitHub">pkg/binfmt/x86_isa_scan.blood ↗</a></div>

```blood sig
pub struct binfmt.LeakFind { offset: u64, needle: str, utf16: bool }
```

One private-reference needle found inside a printable string.

<div class="ref-item" id="binfmt-LineFile"><a class="ref-name" href="#binfmt-LineFile">binfmt.LineFile</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/dwarf_line.blood#L41" target="_blank" rel="noopener" title="binfmt.LineFile on GitHub">pkg/binfmt/dwarf_line.blood ↗</a></div>

```blood sig
pub struct binfmt.LineFile { name: str, dir: u64 }
```

One file a line program names: its name, and the 1-based `include_directories` entry it sits
in (`0` is the compile unit's own directory).

<div class="ref-item" id="binfmt-LineHit"><a class="ref-name" href="#binfmt-LineHit">binfmt.LineHit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/dwarf_line.blood#L75" target="_blank" rel="noopener" title="binfmt.LineHit on GitHub">pkg/binfmt/dwarf_line.blood ↗</a></div>

```blood sig
pub struct binfmt.LineHit { path: str, line: u64, column: u64 }
```

The source position an address resolves to.

<div class="ref-item" id="binfmt-LineProgram"><a class="ref-name" href="#binfmt-LineProgram">binfmt.LineProgram</a><a class="ref-of" href="#of-binfmt-LineProgram">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/dwarf_line.blood#L62" target="_blank" rel="noopener" title="binfmt.LineProgram on GitHub">pkg/binfmt/dwarf_line.blood ↗</a></div>

```blood sig
pub struct binfmt.LineProgram { version: u16, include_dirs: std.Vec<str>, files: std.Vec<LineFile>, rows: std.Vec<LineRow>, breaks: std.Vec<u64>, .. }
```

One compile unit's line-number program: its header tables and every row its opcodes append,
in program order. `breaks` indexes rows whose live run an address reset ended without
`DW_LNE_end_sequence`, so a lookup never extends them across the gap that follows.

<div class="ref-members" id="of-binfmt-LineProgram">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="binfmt-LineProgram-file_path" data-of="binfmt.LineProgram"><a class="ref-name" href="#binfmt-LineProgram-file_path">binfmt.LineProgram.file_path</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/dwarf_line.blood#L277" target="_blank" rel="noopener" title="binfmt.LineProgram.file_path on GitHub">pkg/binfmt/dwarf_line.blood ↗</a></div>

```blood sig
pub fn binfmt.LineProgram.file_path(p: LineProgram, index: u64) -> Option<str>
```

The path of file `index` (1-based, as a row's `file` register names it): its include
directory joined to its name, or the bare name when it sits in the compile unit's own
directory or is already absolute.

</div>

<div class="ref-item" id="binfmt-LineRow"><a class="ref-name" href="#binfmt-LineRow">binfmt.LineRow</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/dwarf_line.blood#L50" target="_blank" rel="noopener" title="binfmt.LineRow on GitHub">pkg/binfmt/dwarf_line.blood ↗</a></div>

```blood sig
pub struct binfmt.LineRow { address: u64, file: u64, line: u64, column: u64, is_stmt: bool, end_sequence: bool }
```

One row of the line-number matrix: the first address of a run of instructions and the source
position they were compiled from. `end_sequence` marks the first address past a contiguous
block of code; its position is not a source location.

<div class="ref-item" id="binfmt-LinkeditData"><a class="ref-name" href="#binfmt-LinkeditData">binfmt.LinkeditData</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L255" target="_blank" rel="noopener" title="binfmt.LinkeditData on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub struct binfmt.LinkeditData { command_offset: u64, dataoff: u32, datasize: u32 }
```

A linkedit data range named by `LC_CODE_SIGNATURE` or `LC_DYLD_CHAINED_FIXUPS`, and the
load command that carries it. The command offset is what a writer patches, so the reader owns
it instead of every writer walking the load commands again.

<div class="ref-item" id="binfmt-LoadCommand"><a class="ref-name" href="#binfmt-LoadCommand">binfmt.LoadCommand</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L292" target="_blank" rel="noopener" title="binfmt.LoadCommand on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub struct binfmt.LoadCommand { cmd: u32, at: u64, size: u32 }
```

One `load_command` header: its `cmd`, the file offset of that header, and its `cmdsize`.

<div class="ref-item" id="binfmt-LoadCommandCursor"><a class="ref-name" href="#binfmt-LoadCommandCursor">binfmt.LoadCommandCursor</a><a class="ref-of" href="#of-binfmt-LoadCommandCursor">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L284" target="_blank" rel="noopener" title="binfmt.LoadCommandCursor on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub struct binfmt.LoadCommandCursor { bounds: LoadCommands, at: u64, seen: u32 }
```

A cursor over a `LoadCommands` region: one command per `LoadCommandCursor.next`, advancing
only on success.

<div class="ref-members" id="of-binfmt-LoadCommandCursor">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="binfmt-LoadCommandCursor-done" data-of="binfmt.LoadCommandCursor"><a class="ref-name" href="#binfmt-LoadCommandCursor-done">binfmt.LoadCommandCursor.done</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L490" target="_blank" rel="noopener" title="binfmt.LoadCommandCursor.done on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub fn binfmt.LoadCommandCursor.done(c: LoadCommandCursor) -> bool
```

Whether every command the header declared has been read.

<div class="ref-item" id="binfmt-LoadCommandCursor-exhausted" data-of="binfmt.LoadCommandCursor"><a class="ref-name" href="#binfmt-LoadCommandCursor-exhausted">binfmt.LoadCommandCursor.exhausted</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L494" target="_blank" rel="noopener" title="binfmt.LoadCommandCursor.exhausted on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub fn binfmt.LoadCommandCursor.exhausted(c: LoadCommandCursor) -> bool
```

Whether the commands consumed exactly the declared region. Trailing or missing bytes answer
false, which is how an image whose `ncmds` and `sizeofcmds` disagree is refused.

<div class="ref-item" id="binfmt-LoadCommandCursor-next" data-of="binfmt.LoadCommandCursor"><a class="ref-name" href="#binfmt-LoadCommandCursor-next">binfmt.LoadCommandCursor.next</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L501" target="_blank" rel="noopener" title="binfmt.LoadCommandCursor.next on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub fn binfmt.LoadCommandCursor.next(mut c: LoadCommandCursor, bytes: [u8]) -> Option<LoadCommand>
```

Reads the next load command, or answers `.None` when the region is malformed: fewer bytes than
`ncmds`, a `cmdsize` under its own 8-byte header or not a multiple of four, or a command that
runs past the region. A refusal leaves the cursor where it was.

</div>

<div class="ref-item" id="binfmt-LoadCommands"><a class="ref-name" href="#binfmt-LoadCommands">binfmt.LoadCommands</a><a class="ref-of" href="#of-binfmt-LoadCommands">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L275" target="_blank" rel="noopener" title="binfmt.LoadCommands on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub struct binfmt.LoadCommands { first: u64, end: u64, count: u32 }
```

The load-command region a header declares: `count` commands from `first` to `end`, the bound
the header's own `sizeofcmds` set. Every walk reads this one region, so no walk re-derives the
bound (or fails to) and there is no `0` offset standing in for "no region".

<div class="ref-members" id="of-binfmt-LoadCommands">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="binfmt-LoadCommands-cursor" data-of="binfmt.LoadCommands"><a class="ref-name" href="#binfmt-LoadCommands-cursor">binfmt.LoadCommands.cursor</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L485" target="_blank" rel="noopener" title="binfmt.LoadCommands.cursor on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub fn binfmt.LoadCommands.cursor(bounds: LoadCommands) -> LoadCommandCursor
```

A cursor at the region's first command.

</div>

<div class="ref-item" id="binfmt-Mach64File"><a class="ref-name" href="#binfmt-Mach64File">binfmt.Mach64File</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L299" target="_blank" rel="noopener" title="binfmt.Mach64File on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub struct binfmt.Mach64File { header: MachHeader, slice_offset: u64, slice_size: u64, segments: std.Vec<Segment64>, sections: std.Vec<Section64>, dylibs: std.Vec<Dylib>, dylib_names: std.Vec<u8>, build: std.Option<BuildVersion>, uuid: std.Option<[u8; 16]>, uuid_command: std.Option<u64>, entryoff: std.Option<u64>, symtab: std.Option<Symtab>, dysymtab: std.Option<Dysymtab>, code_signature: std.Option<LinkeditData>, chained_fixups: std.Option<LinkeditData>, export_trie: std.Option<(u32, u32)> }
```

One decoded Mach-O 64 image.

- `uuid_command: std.Option<u64>`: Offset of the `LC_UUID` command whose 16-byte payload the compare ignores.
- `export_trie: std.Option<(u32, u32)>`: Export-trie slice-relative `(dataoff, datasize)` recorded from `LC_DYLD_EXPORTS_TRIE` or `LC_DYLD_INFO`/`LC_DYLD_INFO_ONLY` during `parse_macho64_at`.

<div class="ref-item" id="binfmt-MachHeader"><a class="ref-name" href="#binfmt-MachHeader">binfmt.MachHeader</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L159" target="_blank" rel="noopener" title="binfmt.MachHeader on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub struct binfmt.MachHeader { magic: u32, cputype: u32, cpusubtype: u32, filetype: u32, ncmds: u32, sizeofcmds: u32, flags: u32, reserved: u32 }
```

The 32-byte `mach_header_64`.

<div class="ref-item" id="binfmt-MachPatchReceipt"><a class="ref-name" href="#binfmt-MachPatchReceipt">binfmt.MachPatchReceipt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/patch.blood#L109" target="_blank" rel="noopener" title="binfmt.MachPatchReceipt on GitHub">pkg/binfmt/patch.blood ↗</a></div>

```blood sig
pub struct binfmt.MachPatchReceipt { file_offset: u64, len: u64, section_addr: u64, section_offset: u64, first_page: u64, pages_rehashed: u64, directory_offset: u64, first_slot_offset: u64, image_len: u64 }
```

What a Mach-O patch proved, wrote and re-hashed.

- `file_offset: u64`: First file offset the patch wrote.
- `len: u64`: Number of code bytes the patch wrote.
- `section_addr: u64`: Virtual address of `__TEXT,__text`.
- `section_offset: u64`: File offset of `__TEXT,__text`.
- `first_page: u64`: First 4 KiB page the patch dirtied.
- `pages_rehashed: u64`: Number of `CodeDirectory` page hashes recomputed (1 for a one-page edit).
- `directory_offset: u64`: File offset of the `CS_CodeDirectory` that was updated.
- `first_slot_offset: u64`: File offset of the first re-hashed slot.
- `image_len: u64`: Bytes in the image after the patch (the signature never changes its length).

<div class="ref-item" id="binfmt-NoiseRange"><a class="ref-name" href="#binfmt-NoiseRange">binfmt.NoiseRange</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L327" target="_blank" rel="noopener" title="binfmt.NoiseRange on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub struct binfmt.NoiseRange { start: u64, end: u64, reason: NoiseReason }
```

One half-open noise range, `[start, end)`.

<div class="ref-item" id="binfmt-PatchPlan"><a class="ref-name" href="#binfmt-PatchPlan">binfmt.PatchPlan</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/patch.blood#L32" target="_blank" rel="noopener" title="binfmt.PatchPlan on GitHub">pkg/binfmt/patch.blood ↗</a></div>

```blood sig
pub struct binfmt.PatchPlan { file_offset: u64, old_bytes: std.Vec<u8>, new_bytes: std.Vec<u8> }
```

One fail-closed byte patch: `new_bytes` replaces the same-length window at `file_offset`, and
when `old_bytes` is non-empty the window must currently hold exactly those bytes (an empty
pre-image means "overwrite whatever is there").

<div class="ref-item" id="binfmt-PeFile"><a class="ref-name" href="#binfmt-PeFile">binfmt.PeFile</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/pe.blood#L81" target="_blank" rel="noopener" title="binfmt.PeFile on GitHub">pkg/binfmt/pe.blood ↗</a></div>

```blood sig
pub struct binfmt.PeFile { header: PeHeader, sections: std.Vec<PeSection>, import_rva: u32, import_size: u32, export_rva: u32, export_size: u32, file_len: u64, header_limit: u64 }
```

One decoded PE image: its header, sections and the data directories the gate reads.

- `file_len: u64`: The length of the image buffer the file was parsed from.
- `header_limit: u64`: The exclusive end of the header-mapping fast path: the minimum of SizeOfHeaders, the lowest section RVA, and the image buffer's own length.

<div class="ref-item" id="binfmt-PeHeader"><a class="ref-name" href="#binfmt-PeHeader">binfmt.PeHeader</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/pe.blood#L42" target="_blank" rel="noopener" title="binfmt.PeHeader on GitHub">pkg/binfmt/pe.blood ↗</a></div>

```blood sig
pub struct binfmt.PeHeader { machine: u16, number_of_sections: u16, time_date_stamp: u32, pointer_to_symbol_table: u32, number_of_symbols: u32, size_of_optional_header: u16, characteristics: u16, magic: u16, pe32_plus: bool, address_of_entry_point: u32, image_base: u64, section_alignment: u32, file_alignment: u32, size_of_image: u32, size_of_headers: u32, checksum: u32, subsystem: u16, dll_characteristics: u16, number_of_rva_and_sizes: u32, dirs_offset: u64 }
```

The `IMAGE_FILE_MACHINE` plus optional-header facts the gate checks.

<div class="ref-item" id="binfmt-PeImport"><a class="ref-name" href="#binfmt-PeImport">binfmt.PeImport</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/pe.blood#L96" target="_blank" rel="noopener" title="binfmt.PeImport on GitHub">pkg/binfmt/pe.blood ↗</a></div>

```blood sig
pub struct binfmt.PeImport { dll: str, functions: std.Vec<str>, ordinals: std.Vec<u16> }
```

One imported DLL and the symbols the image takes from it.

<div class="ref-item" id="binfmt-PeSection"><a class="ref-name" href="#binfmt-PeSection">binfmt.PeSection</a><a class="ref-of" href="#of-binfmt-PeSection">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/pe.blood#L67" target="_blank" rel="noopener" title="binfmt.PeSection on GitHub">pkg/binfmt/pe.blood ↗</a></div>

```blood sig
pub struct binfmt.PeSection { name: [u8; 8], virtual_size: u32, virtual_address: u32, size_of_raw_data: u32, pointer_to_raw_data: u32, pointer_to_relocations: u32, pointer_to_linenumbers: u32, number_of_relocations: u16, number_of_linenumbers: u16, characteristics: u32 }
```

One 40-byte section-table entry.

<div class="ref-members" id="of-binfmt-PeSection">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="binfmt-PeSection-executable" data-of="binfmt.PeSection"><a class="ref-name" href="#binfmt-PeSection-executable">binfmt.PeSection.executable</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/pe.blood#L120" target="_blank" rel="noopener" title="binfmt.PeSection.executable on GitHub">pkg/binfmt/pe.blood ↗</a></div>

```blood sig
pub fn binfmt.PeSection.executable(sec: PeSection) -> bool
```

Whether section `sec` is executable.

<div class="ref-item" id="binfmt-PeSection-name" data-of="binfmt.PeSection"><a class="ref-name" href="#binfmt-PeSection-name">binfmt.PeSection.name</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/pe.blood#L114" target="_blank" rel="noopener" title="binfmt.PeSection.name on GitHub">pkg/binfmt/pe.blood ↗</a></div>

```blood sig
pub fn binfmt.PeSection.name(sec: PeSection) -> str
```

A section's NUL-trimmed eight-byte name.

<div class="ref-item" id="binfmt-PeSection-readable" data-of="binfmt.PeSection"><a class="ref-name" href="#binfmt-PeSection-readable">binfmt.PeSection.readable</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/pe.blood#L123" target="_blank" rel="noopener" title="binfmt.PeSection.readable on GitHub">pkg/binfmt/pe.blood ↗</a></div>

```blood sig
pub fn binfmt.PeSection.readable(sec: PeSection) -> bool
```

Whether section `sec` is readable.

</div>

<div class="ref-item" id="binfmt-Phdr"><a class="ref-name" href="#binfmt-Phdr">binfmt.Phdr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/elf64.blood#L120" target="_blank" rel="noopener" title="binfmt.Phdr on GitHub">pkg/binfmt/elf64.blood ↗</a></div>

```blood sig
pub struct binfmt.Phdr { p_type: u32, p_flags: u32, p_offset: u64, p_vaddr: u64, p_paddr: u64, p_filesz: u64, p_memsz: u64, p_align: u64 }
```

The 56-byte `Elf64_Phdr`.

<div class="ref-item" id="binfmt-Section64"><a class="ref-name" href="#binfmt-Section64">binfmt.Section64</a><a class="ref-of" href="#of-binfmt-Section64">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L187" target="_blank" rel="noopener" title="binfmt.Section64 on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub struct binfmt.Section64 { sectname: [u8; 16], segname: [u8; 16], addr: u64, size: u64, offset: u32, align: u32, reloff: u32, nreloc: u32, flags: u32 }
```

One `section_64` inside a segment command.

<div class="ref-members" id="of-binfmt-Section64">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="binfmt-Section64-executable" data-of="binfmt.Section64"><a class="ref-name" href="#binfmt-Section64-executable">binfmt.Section64.executable</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L359" target="_blank" rel="noopener" title="binfmt.Section64.executable on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub fn binfmt.Section64.executable(sec: Section64) -> bool
```

Whether a section is executable (`S_ATTR_PURE_INSTRUCTIONS`).

<div class="ref-item" id="binfmt-Section64-name" data-of="binfmt.Section64"><a class="ref-name" href="#binfmt-Section64-name">binfmt.Section64.name</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L356" target="_blank" rel="noopener" title="binfmt.Section64.name on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub fn binfmt.Section64.name(sec: Section64) -> str
```

A section's NUL-trimmed name.

<div class="ref-item" id="binfmt-Section64-segment_name" data-of="binfmt.Section64"><a class="ref-name" href="#binfmt-Section64-segment_name">binfmt.Section64.segment_name</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L362" target="_blank" rel="noopener" title="binfmt.Section64.segment_name on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub fn binfmt.Section64.segment_name(sec: Section64) -> str
```

A section's NUL-trimmed segment name.

</div>

<div class="ref-item" id="binfmt-Segment64"><a class="ref-name" href="#binfmt-Segment64">binfmt.Segment64</a><a class="ref-of" href="#of-binfmt-Segment64">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L172" target="_blank" rel="noopener" title="binfmt.Segment64 on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub struct binfmt.Segment64 { command_offset: u64, segname: [u8; 16], vmaddr: u64, vmsize: u64, fileoff: u64, filesize: u64, maxprot: u32, initprot: u32, nsects: u32, flags: u32 }
```

One `LC_SEGMENT_64` command.

<div class="ref-members" id="of-binfmt-Segment64">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="binfmt-Segment64-name" data-of="binfmt.Segment64"><a class="ref-name" href="#binfmt-Segment64-name">binfmt.Segment64.name</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L353" target="_blank" rel="noopener" title="binfmt.Segment64.name on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub fn binfmt.Segment64.name(seg: Segment64) -> str
```

A segment's NUL-trimmed name.

</div>

<div class="ref-item" id="binfmt-Shdr"><a class="ref-name" href="#binfmt-Shdr">binfmt.Shdr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/elf64.blood#L133" target="_blank" rel="noopener" title="binfmt.Shdr on GitHub">pkg/binfmt/elf64.blood ↗</a></div>

```blood sig
pub struct binfmt.Shdr { sh_name: u32, sh_type: u32, sh_flags: u64, sh_addr: u64, sh_offset: u64, sh_size: u64, sh_link: u32, sh_info: u32, sh_addralign: u64, sh_entsize: u64 }
```

The 64-byte `Elf64_Shdr`.

<div class="ref-item" id="binfmt-SignatureParts"><a class="ref-name" href="#binfmt-SignatureParts">binfmt.SignatureParts</a><a class="ref-of" href="#of-binfmt-SignatureParts">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/codesign.blood#L153" target="_blank" rel="noopener" title="binfmt.SignatureParts on GitHub">pkg/binfmt/codesign.blood ↗</a></div>

```blood sig
pub struct binfmt.SignatureParts { signature_cmd: u64, linkedit_cmd: u64, dataoff: u64, datasize: u64, text: std.Option<Segment64>, linkedit_fileoff: u64 }
```

The load commands a signer must rewrite and the ranges they name. Built only from a parsed
`Mach64File`, so a segment the image lacks is `.None` here rather than a zero offset standing
in for its absence.

- `text: std.Option<Segment64>`: `__TEXT`, whose file range the directory records as its exec segment.

<div class="ref-members" id="of-binfmt-SignatureParts">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="binfmt-SignatureParts-exec_range" data-of="binfmt.SignatureParts"><a class="ref-name" href="#binfmt-SignatureParts-exec_range">binfmt.SignatureParts.exec_range</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/codesign.blood#L165" target="_blank" rel="noopener" title="binfmt.SignatureParts.exec_range on GitHub">pkg/binfmt/codesign.blood ↗</a></div>

```blood sig
pub fn binfmt.SignatureParts.exec_range(parts: SignatureParts) -> (u64, u64)
```

The `execSegBase`/`execSegLimit` pair a CodeDirectory records: `__TEXT`'s file range, or the
zero pair the format itself uses for an image with no `__TEXT`.

</div>

<div class="ref-item" id="binfmt-SignedImage"><a class="ref-name" href="#binfmt-SignedImage">binfmt.SignedImage</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/codesign.blood#L134" target="_blank" rel="noopener" title="binfmt.SignedImage on GitHub">pkg/binfmt/codesign.blood ↗</a></div>

```blood sig
pub struct binfmt.SignedImage { image: std.Vec<u8>, signature: CodeSignature }
```

The image and the signature written into it.

<div class="ref-item" id="binfmt-Symbols"><a class="ref-name" href="#binfmt-Symbols">binfmt.Symbols</a><a class="ref-of" href="#of-binfmt-Symbols">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/symbols.blood#L157" target="_blank" rel="noopener" title="binfmt.Symbols on GitHub">pkg/binfmt/symbols.blood ↗</a></div>

```blood sig
pub struct binfmt.Symbols
```

Parsed function symbols, file-offset-to-vaddr segment map, build ID, and optional DWARF line
programs for one linked binary image.

Virtual addresses are in the image's own link-time space: ELF `p_vaddr` / `st_value`, Mach-O
`vmaddr` / `n_value`, and PE32+ `ImageBase + RVA`.

<div class="ref-members" id="of-binfmt-Symbols">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="binfmt-Symbols-build_id" data-of="binfmt.Symbols"><a class="ref-name" href="#binfmt-Symbols-build_id">binfmt.Symbols.build_id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/symbols.blood#L296" target="_blank" rel="noopener" title="binfmt.Symbols.build_id on GitHub">pkg/binfmt/symbols.blood ↗</a></div>

```blood sig
pub fn binfmt.Symbols.build_id(s: Symbols) -> [u8] from { s }
```

The embedded build ID borrowed from `s`, or an empty slice when absent or all-zero: ELF
`NT_GNU_BUILD_ID` descriptor bytes, Mach-O 16-byte `LC_UUID`, or PE32+ 20-byte CodeView `RSDS`
(16-byte GUID followed by 4-byte little-endian age).

<div class="ref-item" id="binfmt-Symbols-find" data-of="binfmt.Symbols"><a class="ref-name" href="#binfmt-Symbols-find">binfmt.Symbols.find</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/symbols.blood#L317" target="_blank" rel="noopener" title="binfmt.Symbols.find on GitHub">pkg/binfmt/symbols.blood ↗</a></div>

```blood sig
pub fn binfmt.Symbols.find(s: Symbols, vaddr: u64) -> Option<view Symbols.Hit> from { s }
```

Finds the function symbol covering `vaddr` in `O(log N)` without allocating or cloning its
name. When ranges overlap or nest, the symbol with the largest `start` wins (then `Exact` over
`Inferred`, then smallest `size`). Returns `.None` for gaps after `Exact` symbols, PLT/stub
sections, and addresses outside every symbol; `Inferred` entries extend to the next boundary or
section end and may include trailing alignment padding.

<div class="ref-item" id="binfmt-Symbols-find_line" data-of="binfmt.Symbols"><a class="ref-name" href="#binfmt-Symbols-find_line">binfmt.Symbols.find_line</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/symbols.blood#L333" target="_blank" rel="noopener" title="binfmt.Symbols.find_line on GitHub">pkg/binfmt/symbols.blood ↗</a></div>

```blood sig
pub fn binfmt.Symbols.find_line(s: Symbols, vaddr: u64) -> Option<LineHit>
```

Resolves `vaddr` to a source position using the decoded DWARF v2-v4 line table via
`line_for_address`, or `.None` when no line table was decoded or no sequence covers `vaddr`.
Unlike `Symbols.find`, `line_for_address` scans decoded compile-unit programs linearly, so
cost grows with the number of compile units per lookup.

<div class="ref-item" id="binfmt-Symbols-offset_to_vaddr" data-of="binfmt.Symbols"><a class="ref-name" href="#binfmt-Symbols-offset_to_vaddr">binfmt.Symbols.offset_to_vaddr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/symbols.blood#L303" target="_blank" rel="noopener" title="binfmt.Symbols.offset_to_vaddr on GitHub">pkg/binfmt/symbols.blood ↗</a></div>

```blood sig
pub fn binfmt.Symbols.offset_to_vaddr(s: Symbols, file_offset: u64) -> Option<u64>
```

Translates a file offset (for example `(pc - map_start) + pgoff` from a mapped segment) to the
image's link-time virtual address in `O(log S)` without allocating, or `.None` when no
file-backed segment covers `file_offset`.

<div class="ref-item" id="binfmt-Symbols-parse" data-of="binfmt.Symbols"><a class="ref-name" href="#binfmt-Symbols-parse">binfmt.Symbols.parse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/symbols.blood#L275" target="_blank" rel="noopener" title="binfmt.Symbols.parse on GitHub">pkg/binfmt/symbols.blood ↗</a></div>

```blood sig
pub fn binfmt.Symbols.parse(image: [u8], options: Symbols.Options = Symbols.Options {}) -> Symbols fails { Symbols.Error }
```

Parses a linked little-endian ELF64 (`ET_EXEC` / `ET_DYN`, including `objcopy
--only-keep-debug`), thin Mach-O 64 (`MH_EXECUTE`, `MH_DYLIB`, `MH_DYLINKER`, `MH_BUNDLE`,
`MH_DSYM`), or PE32+ image into a `Symbols` table.

- **ELF64:** reads `.symtab` and `.dynsym` (preferring `.symtab`), keeps defined `STT_FUNC` and
  `STT_GNU_IFUNC` symbols in executable non-PLT sections (excluding `.plt`, `.plt.*`, `.iplt`,
  and `SHN_UNDEF` canonical-PLT entries), and extracts `NT_GNU_BUILD_ID` from `PT_NOTE` and
  `SHF_ALLOC` `SHT_NOTE` sections (non-alloc note sections such as `.note.stapsdt` are ignored).
  Separate debug files produced by `eu-strip -f` that retain stale non-zero `PT_LOAD` /
  `PT_NOTE` file offsets are not supported and fail as `Symbols.Error.Malformed`.
- **Mach-O 64:** reads `LC_SYMTAB` `N_SECT` entries (external, private-external, and local;
  excluding `N_STAB`) in executable non-stub sections (excluding `S_SYMBOL_STUBS`, `__stubs`,
  `__auth_stubs`, `__stub_helper`, `__symbol_stub`, `__symbol_stub1`), bounds them with
  `LC_FUNCTION_STARTS`, sibling symbols, and section ends, and extracts `LC_UUID`.
- **PE32+:** reads COFF symbols and named non-forwarder exports in executable sections (and
  records ordinal-only executable export-table entries as boundaries), assigns `Exact` bounds
  from `.pdata` (`RUNTIME_FUNCTION` on x86-64, extending the primary across contiguous
  `UNW_FLAG_CHAININFO` / `RUNTIME_FUNCTION_INDIRECT` fragments chaining into it while keeping
  each fragment's own range for symbols at secondary entries, and ARM64) and `Inferred` bounds
  to leaf functions without `.pdata`, and extracts CodeView `RSDS` (16-byte GUID + 4-byte
  little-endian age) as the build ID. Every non-empty x86-64 `.pdata` entry must carry a
  non-zero, mapped unwind RVA (and in-bounds chained parent record when `UNW_FLAG_CHAININFO` is
  set), or parsing fails with `Symbols.Error.Malformed`.
- **Line tables:** when `options.include_lines` is `true`, locates and validates bounds on
  `.debug_line` / `__DWARF,__debug_line`, fails with `Symbols.Error.TooLarge` if it exceeds
  `options.max_debug_line_bytes` (checked before inspecting DWARF version), and delegates to
  `parse_debug_line`. When `include_lines` is `false`, line-section lookup and line-specific
  validation are skipped, while general container validation (such as PE section-table
  raw-extent checks) still applies. Compressed, unsupported (such as DWARF v5 or 64-bit DWARF),
  or undecodable line tables leave `Symbols.find_line` returning `.None` without failing
  symbol parsing.

</div>

<div class="ref-item" id="binfmt-Symbols-Hit"><a class="ref-name" href="#binfmt-Symbols-Hit">binfmt.Symbols.Hit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/symbols.blood#L103" target="_blank" rel="noopener" title="binfmt.Symbols.Hit on GitHub">pkg/binfmt/symbols.blood ↗</a></div>

```blood sig
pub struct binfmt.Symbols.Hit { name: str, start: u64, size: u64, bound: Bound }
```

One resolved function symbol covering the half-open virtual-address range
`[start, start + size)`. `name` is the raw, undemangled symbol string from the image (invalid
UTF-8 bytes replaced with `U+FFFD`).

<div class="ref-item" id="binfmt-Symbols-Options"><a class="ref-name" href="#binfmt-Symbols-Options">binfmt.Symbols.Options</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/symbols.blood#L78" target="_blank" rel="noopener" title="binfmt.Symbols.Options on GitHub">pkg/binfmt/symbols.blood ↗</a></div>

```blood sig
pub struct binfmt.Symbols.Options { max_file_bytes: u64, max_symbols: u64, max_name_bytes: u64, max_debug_line_bytes: u64, include_lines: bool }
```

Resource ceilings and optional DWARF line decoding for `Symbols.parse`.

- `max_file_bytes: u64`: Maximum accepted `image.len()` in bytes (default 512 MiB).
- `max_symbols: u64`: Maximum candidate function symbols collected before deduplication (also caps Mach-O `LC_FUNCTION_STARTS` and PE32+ `.pdata` entry counts, plus PE32+ export-table function/name and extra boundary counts with a fixed 4,096-entry slack).
- `max_name_bytes: u64`: Maximum cumulative decoded UTF-8 bytes of candidate symbol names before deduplication (default 64 MiB).
- `max_debug_line_bytes: u64`: Maximum uncompressed `.debug_line` / `__DWARF,__debug_line` bytes decoded when `include_lines` is `true` (default 16 MiB), checked before inspecting the DWARF version. Larger sections fail with `Symbols.Error.TooLarge`; pass `include_lines: false` to skip line-section lookup, line-specific validation, and decoding (general container validation, such as PE section-table raw-extent checks, still runs).
- `include_lines: bool`: Whether to locate, validate, and decode an embedded 32-bit DWARF v2-v4 line table for `Symbols.find_line`.

<div class="ref-item" id="binfmt-Symtab"><a class="ref-name" href="#binfmt-Symtab">binfmt.Symtab</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L221" target="_blank" rel="noopener" title="binfmt.Symtab on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub struct binfmt.Symtab { symoff: u32, nsyms: u32, stroff: u32, strsize: u32 }
```

The `LC_SYMTAB` fields.

<div class="ref-item" id="binfmt-VerifiedSignature"><a class="ref-name" href="#binfmt-VerifiedSignature">binfmt.VerifiedSignature</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/codesign.blood#L141" target="_blank" rel="noopener" title="binfmt.VerifiedSignature on GitHub">pkg/binfmt/codesign.blood ↗</a></div>

```blood sig
pub struct binfmt.VerifiedSignature { dataoff: u64, datasize: u64, pages: u64, code_limit: u64, identifier: str }
```

What a verified signature proves.

<div class="ref-item" id="binfmt-Version"><a class="ref-name" href="#binfmt-Version">binfmt.Version</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L1001" target="_blank" rel="noopener" title="binfmt.Version on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub struct binfmt.Version { major: u64, minor: u64, patch: u64 }
```

A packed `xxxx.yy.zz` version's three components.

<div class="ref-item" id="binfmt-X86IsaNote"><a class="ref-name" href="#binfmt-X86IsaNote">binfmt.X86IsaNote</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/elf64.blood#L173" target="_blank" rel="noopener" title="binfmt.X86IsaNote on GitHub">pkg/binfmt/elf64.blood ↗</a></div>

```blood sig
pub struct binfmt.X86IsaNote { present: bool, needed: u32 }
```

The `GNU_PROPERTY_X86_ISA_1_NEEDED` bits a `.note.gnu.property` declares.


## Enums

<div class="ref-item" id="binfmt-ArName"><a class="ref-name" href="#binfmt-ArName">binfmt.ArName</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/elf64.blood#L180" target="_blank" rel="noopener" title="binfmt.ArName on GitHub">pkg/binfmt/elf64.blood ↗</a></div>

```blood sig
pub enum binfmt.ArName { SymbolTable, SymbolTable64, StringTable, GnuLong { offset: u64 }, BsdInline { len: u64 }, Short { start: u8, end: u8 } }
```

How a 60-byte `ar` member header encodes its member name.

- `SymbolTable`: `/` 32-bit symbol table.
- `SymbolTable64`: `/SYM64/` 64-bit symbol table.
- `StringTable`: GNU `//` extended-name string table.
- `GnuLong { offset: u64 }`: GNU `/<offset>` byte offset into the preceding `//` string table.
- `BsdInline { len: u64 }`: BSD `#1/<len>` inline name stored before the payload (`len <= size` and `len <= AR_MAX_NAME_BYTES`).
- `Short { start: u8, end: u8 }`: Short inline name at `header[start..end]` (`0 <= start <= end <= 16`), with surrounding spaces/NULs trimmed and one trailing `/` stripped when the trimmed field is longer than 1 byte.

<div class="ref-item" id="binfmt-CodeDirectoryError"><a class="ref-name" href="#binfmt-CodeDirectoryError">binfmt.CodeDirectoryError</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/codesign.blood#L192" target="_blank" rel="noopener" title="binfmt.CodeDirectoryError on GitHub">pkg/binfmt/codesign.blood ↗</a></div>

```blood sig
pub enum binfmt.CodeDirectoryError { BadBlob, BadDirectory, UnsupportedVersion { version: u32 }, NotAdhoc, BadHashType, BadCodeLimit, Truncated }
```

Every way a `CS_SuperBlob`/`CS_CodeDirectory` can be wrong. One decoder answers these, and both
the verifier and the incremental patcher map them, so neither re-reads the layout by hand.

- `BadBlob`: The SuperBlob magic, length or index is wrong.
- `BadDirectory`: The CodeDirectory's own magic, length, offsets or reserved words are wrong.
- `UnsupportedVersion { version: u32 }`: A CodeDirectory version this writer does not implement.
- `NotAdhoc`: The directory is not ad-hoc.
- `BadHashType`: The directory does not use SHA-256 or 4 KiB pages.
- `BadCodeLimit`: The directory covers a different region than the signature command names.
- `Truncated`: The image or one of its structures is truncated.

<div class="ref-item" id="binfmt-CodeSignError"><a class="ref-name" href="#binfmt-CodeSignError">binfmt.CodeSignError</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/codesign.blood#L80" target="_blank" rel="noopener" title="binfmt.CodeSignError on GitHub">pkg/binfmt/codesign.blood ↗</a></div>

```blood sig
pub enum binfmt.CodeSignError { NotMachO, FatUnsupported, NoCodeSignature, NoLinkedit, BadSignature, TooShort }
```

Why a Mach-O image cannot be signed.

- `NotMachO`: No `MH_MAGIC_64` at offset 0.
- `FatUnsupported`: A universal binary; sign each slice, not the container.
- `NoCodeSignature`: The image has no `LC_CODE_SIGNATURE` command to replace.
- `NoLinkedit`: The image has no `__LINKEDIT` segment.
- `BadSignature`: The signature command's range is outside the image, it is not the last region, or the signing identifier cannot be encoded (for example, it contains an embedded NUL byte).
- `TooShort`: The image is too short to hold its own header.

<div class="ref-item" id="binfmt-DllKind"><a class="ref-name" href="#binfmt-DllKind">binfmt.DllKind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/pe.blood#L111" target="_blank" rel="noopener" title="binfmt.DllKind on GitHub">pkg/binfmt/pe.blood ↗</a></div>

```blood sig
pub enum binfmt.DllKind { System, Forbidden, Unlisted }
```

How a PE import's DLL name fares against the release gate.

<div class="ref-item" id="binfmt-IsaKind"><a class="ref-name" href="#binfmt-IsaKind">binfmt.IsaKind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/x86_isa_scan.blood#L13" target="_blank" rel="noopener" title="binfmt.IsaKind on GitHub">pkg/binfmt/x86_isa_scan.blood ↗</a></div>

```blood sig
pub enum binfmt.IsaKind { Vex, Evex, Bmi1, Bmi2, Fma, Tzcnt, Lzcnt, Popcnt, Movbe, Crc32, Sse3, Ssse3, Sse41, Sse42, Aes, Pclmul, Sha, Adx, LegacyExt }
```

The ISA feature a flagged instruction requires.

- `Vex`: Any of AVX/AVX2/AVX-512 encoded with a two- or three-byte VEX prefix.
- `Evex`: AVX-512's four-byte EVEX prefix.
- `Bmi1`: BMI1 (`andn`, `bextr`, `blsi`, `blsmsk`, `blsr`, `tzcnt`).
- `Bmi2`: BMI2 (`bzhi`, `mulx`, `pdep`, `pext`, `rorx`, `sarx`, `shlx`, `shrx`).
- `Fma`: FMA3.
- `Tzcnt`: TZCNT (F3 0F BC).
- `Lzcnt`: LZCNT (F3 0F BD).
- `Popcnt`: POPCNT (F3 0F B8).
- `Movbe`: MOVBE ([66] 0F 38 F0/F1).
- `Crc32`: CRC32 (F2 0F 38 F0/F1).
- `Sse3`: SSE3: prefix-dependent 0F opcodes (`movsldup`, `movddup`, `movshdup`, `haddpd`, `haddps`, `hsubpd`, `hsubps`, `addsubpd`, `addsubps`, `lddqu`) and x87 `fisttp` (`DB`/`DD`/`DF /1` with a memory ModRM operand).
- `Ssse3`: SSSE3: the 66-prefixed horizontal-add, shuffle and sign opcodes of the 0F 38/0F 3A maps.
- `Sse41`: SSE4.1: `ptest`, `round*`, `blend*`, `pmovsx`/`pmovzx`, `pmin`/`pmax`, `pmuldq`, `pmulld` and `phminposuw`.
- `Sse42`: SSE4.2: `pcmpgtq` and the `pcmpestri`/`pcmpestrm`/`pcmpistri`/`pcmpistrm` opcodes.
- `Aes`: Legacy-encoded AES-NI (`66 0F 38 DB..DF`, `66 0F 3A DF`); VEX `vaes*` stays `IsaKind.Vex`.
- `Pclmul`: Legacy-encoded PCLMULQDQ (`66 0F 3A 44`); VEX `vpclmulqdq` stays `IsaKind.Vex`.
- `Sha`: Legacy-encoded SHA-NI (`0F 38 C8..CD`, `0F 3A CC`, no mandatory prefix).
- `Adx`: Legacy-encoded ADX (`adcx` `66 0F 38 F6`, `adox` `F3 0F 38 F6`).
- `LegacyExt`: Any other 0F 38/0F 3A opcode not classified above (MMX SSSE3, wrong-prefix encodings, invalid register-form encodings of memory-only 0F 38 opcodes, and the remaining legacy-map extensions), 3DNow! (`0F 0F /r ib`), SSE4a `EXTRQ`/`INSERTQ` (`66`/`F2 0F 78`/`79`), or AMD XOP (`8F` maps 8 to 10), none of which is baseline.

<div class="ref-item" id="binfmt-MachMagic"><a class="ref-name" href="#binfmt-MachMagic">binfmt.MachMagic</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L367" target="_blank" rel="noopener" title="binfmt.MachMagic on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub enum binfmt.MachMagic { Thin64, Universal, Other }
```

What a Mach-O file's leading magic word names. One classification answers every caller, so no
site spells the ordering rule that decides a universal container before a thin image.

- `Thin64`: `MH_MAGIC_64`: one thin 64-bit image this reader parses.
- `Universal`: `FAT_MAGIC`, `FAT_CIGAM`, `FAT_MAGIC_64` or `FAT_CIGAM_64`: a universal container.
- `Other`: Neither: not an image this reader reads.

<div class="ref-item" id="binfmt-NoiseReason"><a class="ref-name" href="#binfmt-NoiseReason">binfmt.NoiseReason</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L323" target="_blank" rel="noopener" title="binfmt.NoiseReason on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub enum binfmt.NoiseReason { Uuid, CodeSignature }
```

A byte range a reproducible compare ignores, and why.

<div class="ref-item" id="binfmt-PatchError"><a class="ref-name" href="#binfmt-PatchError">binfmt.PatchError</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/patch.blood#L51" target="_blank" rel="noopener" title="binfmt.PatchError on GitHub">pkg/binfmt/patch.blood ↗</a></div>

```blood sig
pub enum binfmt.PatchError { EmptyPatch, LengthMismatch { old_len: u64, new_len: u64 }, OutOfBounds { at: u64, len: u64, image_len: u64 }, NotElf64, UnsupportedElf, OutsideExecutableSegment { at: u64 }, OutsideTextSection { at: u64 }, OverlapsHeaderTable { at: u64 }, PreimageMismatch { at: u64 }, HeaderTableChanged { at: u64 }, NotMachO64, FatUnsupported, NoCodeSignature, CrossesCodeSignature { at: u64 }, NoTextSection, OutsideMachText { at: u64 }, BadCodeDirectory, CodeSlotOutOfRange { page: u64 } }
```

Why a patch is refused. Every variant names the fact that failed, so a caller can log the
refusal instead of reading a partially patched image.

- `EmptyPatch`: `new_bytes` is empty, so the patch would write nothing.
- `LengthMismatch { old_len: u64, new_len: u64 }`: A pre-image was supplied at a different length than its replacement.
- `OutOfBounds { at: u64, len: u64, image_len: u64 }`: The window leaves the image.
- `NotElf64`: The image is not a little-endian 64-bit ELF.
- `UnsupportedElf`: The ELF is not `ET_EXEC`/`ET_DYN`, has bad fixed sizes, or has an unreadable `.shstrtab`.
- `OutsideExecutableSegment { at: u64 }`: No executable `PT_LOAD` holds the whole window.
- `OutsideTextSection { at: u64 }`: A `.text` section exists and does not hold the whole window.
- `OverlapsHeaderTable { at: u64 }`: The window would overwrite the program- or section-header table.
- `PreimageMismatch { at: u64 }`: The window does not currently hold the plan's pre-image.
- `HeaderTableChanged { at: u64 }`: The program- or section-header table changed across the patch.
- `NotMachO64`: The image is not a thin 64-bit Mach-O.
- `FatUnsupported`: A universal binary; patch one slice, never the container.
- `NoCodeSignature`: The Mach-O has no `LC_CODE_SIGNATURE`.
- `CrossesCodeSignature { at: u64 }`: The window overlaps the signature blob.
- `NoTextSection`: The Mach-O has no executable `__TEXT,__text` section.
- `OutsideMachText { at: u64 }`: The window leaves `__TEXT,__text`.
- `BadCodeDirectory`: The signature blob is not one ad-hoc SHA-256 4 KiB `CS_CodeDirectory`.
- `CodeSlotOutOfRange { page: u64 }`: A dirtied page has no hash slot inside the signature blob.

<div class="ref-item" id="binfmt-PeValidation"><a class="ref-name" href="#binfmt-PeValidation">binfmt.PeValidation</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/pe.blood#L104" target="_blank" rel="noopener" title="binfmt.PeValidation on GitHub">pkg/binfmt/pe.blood ↗</a></div>

```blood sig
pub enum binfmt.PeValidation { Valid { machine: u16 }, Invalid { reason: str } }
```

A header verdict, with the reason a shipping build would be refused.

<div class="ref-item" id="binfmt-Symbols-Bound"><a class="ref-name" href="#binfmt-Symbols-Bound">binfmt.Symbols.Bound</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/symbols.blood#L66" target="_blank" rel="noopener" title="binfmt.Symbols.Bound on GitHub">pkg/binfmt/symbols.blood ↗</a></div>

```blood sig
pub enum binfmt.Symbols.Bound { Exact, Inferred }
```

How a symbol's exclusive upper bound (`start + size`) was determined.

- `Exact`: Declared directly by the image and contained within its section (ELF `st_size > 0`, or a PE32+ `.pdata` `RUNTIME_FUNCTION` entry).
- `Inferred`: Bounded by the next function start, symbol, enclosing end, or containing section end (Mach-O 64, ELF `st_size == 0`, PE32+ leaf functions without `.pdata`, or a declared size clamped to its section end).

<div class="ref-item" id="binfmt-Symbols-Error"><a class="ref-name" href="#binfmt-Symbols-Error">binfmt.Symbols.Error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/symbols.blood#L112" target="_blank" rel="noopener" title="binfmt.Symbols.Error on GitHub">pkg/binfmt/symbols.blood ↗</a></div>

```blood sig
pub enum binfmt.Symbols.Error { UnknownFormat, Malformed { at: u64 }, Stripped { build_id: std.Vec<u8> }, TooLarge { message: str } }
```

Why `Symbols.parse` refused an image.

- `UnknownFormat`: Not a supported linked image (for example ELF32, big-endian ELF, `ET_REL`, universal Mach-O, `MH_OBJECT`, PE32, or unrecognized magic). For universal Mach-O, pick a thin slice with `pick_slice` or `fat_slices` first.
- `Malformed { at: u64 }`: Truncated, out-of-bounds, overflowing, or inconsistent container metadata near byte `at`.
- `Stripped { build_id: std.Vec<u8> }`: Valid image with zero usable named function symbols. `build_id` carries the embedded build ID when present and non-zero, or is empty otherwise.
- `TooLarge { message: str }`: A configured ceiling in `Symbols.Options` (or a fixed cap: 128-byte ELF build ID, 1,024 ELF notes per `PT_NOTE` or allocated `SHT_NOTE` pass, or 1,024 PE debug-directory entries) was hit.

<div class="ref-item" id="binfmt-VerifyError"><a class="ref-name" href="#binfmt-VerifyError">binfmt.VerifyError</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/codesign.blood#L98" target="_blank" rel="noopener" title="binfmt.VerifyError on GitHub">pkg/binfmt/codesign.blood ↗</a></div>

```blood sig
pub enum binfmt.VerifyError { NotMachO, FatUnsupported, NoSignature, BadBlob, BadDirectory, UnsupportedVersion { version: u32 }, NotAdhoc, BadHashType, BadCodeLimit, BadHash { page: u64 }, Truncated }
```

Why a signature does not verify.

- `NotMachO`: No `MH_MAGIC_64` at offset 0.
- `FatUnsupported`: A universal binary; verify a slice.
- `NoSignature`: The image has no `LC_CODE_SIGNATURE` command.
- `BadBlob`: The SuperBlob magic, length or index is wrong.
- `BadDirectory`: The CodeDirectory's own magic, length or hash offset is wrong.
- `UnsupportedVersion { version: u32 }`: A CodeDirectory version this verifier does not implement.
- `NotAdhoc`: The directory is not ad-hoc.
- `BadHashType`: The directory does not use SHA-256 or a supported page size (4 KiB or 16 KiB).
- `BadCodeLimit`: The directory covers a different region than the signature command names, or the signature placement/alignment in `__LINKEDIT` is invalid.
- `BadHash { page: u64 }`: Page `page` does not hash to its stored digest.
- `Truncated`: The image or one of its structures is truncated.


## Functions

<div class="ref-item" id="binfmt-align"><a class="ref-name" href="#binfmt-align">binfmt.align</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/endian.blood#L145" target="_blank" rel="noopener" title="binfmt.align on GitHub">pkg/binfmt/endian.blood ↗</a></div>

```blood sig
pub fn binfmt.align(mut out: Vec<u8>, alignment: u64, fill: u8) -> u64
```

Pads `out` with `fill` to the next multiple of `alignment` (a power of two, or `1`) and answers
the new length.

<div class="ref-item" id="binfmt-align_up"><a class="ref-name" href="#binfmt-align_up">binfmt.align_up</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/codesign.blood#L246" target="_blank" rel="noopener" title="binfmt.align_up on GitHub">pkg/binfmt/codesign.blood ↗</a></div>

```blood sig
pub fn binfmt.align_up(v: u64, align: u64) -> u64
```

Rounds `v` up to the next multiple of `align` (a power of two).

<div class="ref-item" id="binfmt-align4"><a class="ref-name" href="#binfmt-align4">binfmt.align4</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/elf64.blood#L1016" target="_blank" rel="noopener" title="binfmt.align4 on GitHub">pkg/binfmt/elf64.blood ↗</a></div>

```blood sig
pub fn binfmt.align4(v: u64) -> u64
```

Rounds v up to the next multiple of four, saturating at u64.MAX instead of overflowing.

<div class="ref-item" id="binfmt-align8"><a class="ref-name" href="#binfmt-align8">binfmt.align8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/elf64.blood#L1021" target="_blank" rel="noopener" title="binfmt.align8 on GitHub">pkg/binfmt/elf64.blood ↗</a></div>

```blood sig
pub fn binfmt.align8(v: u64) -> u64
```

Rounds v up to the next multiple of eight, saturating at u64.MAX instead of overflowing.

<div class="ref-item" id="binfmt-ar_gnu_name_len"><a class="ref-name" href="#binfmt-ar_gnu_name_len">binfmt.ar_gnu_name_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/elf64.blood#L1063" target="_blank" rel="noopener" title="binfmt.ar_gnu_name_len on GitHub">pkg/binfmt/elf64.blood ↗</a></div>

```blood sig
pub fn binfmt.ar_gnu_name_len(raw: [u8]) -> Option<u64>
```

Trimmed raw byte length of a GNU `//` long name starting at `raw[0]`, scanning at most
`AR_MAX_NAME_BYTES + 2` bytes up to `\n` or NUL and stripping one trailing `/` when longer than
1 byte. Returns `None` when the trimmed raw slice exceeds `AR_MAX_NAME_BYTES`. Callers must pass
at least `min(remaining, AR_MAX_NAME_BYTES + 2)` bytes from the string table so a truncated
prefix is not mistaken for an EOF-terminated name (4096 bytes plus `/\n` returns `Some(4096)`,
while 4097 bytes plus `/` returns `None`).

<div class="ref-item" id="binfmt-builds_for_macos_15"><a class="ref-name" href="#binfmt-builds_for_macos_15">binfmt.builds_for_macos_15</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L1013" target="_blank" rel="noopener" title="binfmt.builds_for_macos_15 on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub fn binfmt.builds_for_macos_15(file: Mach64File) -> bool
```

Whether the image declares macOS 15.0 or newer (the floor `link_exec` emits).

<div class="ref-item" id="binfmt-checked_add"><a class="ref-name" href="#binfmt-checked_add">binfmt.checked_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/endian.blood#L46" target="_blank" rel="noopener" title="binfmt.checked_add on GitHub">pkg/binfmt/endian.blood ↗</a></div>

```blood sig
pub fn binfmt.checked_add(a: u64, b: u64) -> Option<u64>
```

`a + b`, or `None` when the sum does not fit in 64 bits. Every file offset that comes out of a
parsed header goes through this before it is used, so a crafted `u64` offset is a value the
caller refuses rather than an `integer_overflow` trap.

<div class="ref-item" id="binfmt-checksum_finalize"><a class="ref-name" href="#binfmt-checksum_finalize">binfmt.checksum_finalize</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/pe.blood#L1086" target="_blank" rel="noopener" title="binfmt.checksum_finalize on GitHub">pkg/binfmt/pe.blood ↗</a></div>

```blood sig
pub fn binfmt.checksum_finalize(folded: u32, length: u32) -> u32
```

Adds the file length to the folded sum as a wrapping 32-bit value.

<div class="ref-item" id="binfmt-checksum_matches"><a class="ref-name" href="#binfmt-checksum_matches">binfmt.checksum_matches</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/pe.blood#L1097" target="_blank" rel="noopener" title="binfmt.checksum_matches on GitHub">pkg/binfmt/pe.blood ↗</a></div>

```blood sig
pub fn binfmt.checksum_matches(bytes: [u8], file: PeFile) -> bool
```

Whether the stored checksum equals the recomputed one.

<div class="ref-item" id="binfmt-checksum_offset"><a class="ref-name" href="#binfmt-checksum_offset">binfmt.checksum_offset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/pe.blood#L1091" target="_blank" rel="noopener" title="binfmt.checksum_offset on GitHub">pkg/binfmt/pe.blood ↗</a></div>

```blood sig
pub fn binfmt.checksum_offset(bytes: [u8]) -> Option<u64>
```

The offset of the optional header's `CheckSum` field in `bytes`.

<div class="ref-item" id="binfmt-classify_dll"><a class="ref-name" href="#binfmt-classify_dll">binfmt.classify_dll</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/pe.blood#L313" target="_blank" rel="noopener" title="binfmt.classify_dll on GitHub">pkg/binfmt/pe.blood ↗</a></div>

```blood sig
pub fn binfmt.classify_dll(name: str) -> DllKind
```

Classifies an import against the documented Windows allowlist.

<div class="ref-item" id="binfmt-code_page_count"><a class="ref-name" href="#binfmt-code_page_count">binfmt.code_page_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/codesign.blood#L241" target="_blank" rel="noopener" title="binfmt.code_page_count on GitHub">pkg/binfmt/codesign.blood ↗</a></div>

```blood sig
pub fn binfmt.code_page_count(code_limit: u64) -> u64
```

Number of `CS_PAGE_BYTES` pages required to cover `code_limit` bytes without overflowing.

<div class="ref-item" id="binfmt-code_signature_bytes"><a class="ref-name" href="#binfmt-code_signature_bytes">binfmt.code_signature_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/patch.blood#L828" target="_blank" rel="noopener" title="binfmt.code_signature_bytes on GitHub">pkg/binfmt/patch.blood ↗</a></div>

```blood sig
pub fn binfmt.code_signature_bytes(bytes: [u8]) -> Option<[u8]>
```

The `LC_CODE_SIGNATURE` bytes of a thin Mach-O, or `None` when it is unsigned or truncated.

<div class="ref-item" id="binfmt-compare_versions"><a class="ref-name" href="#binfmt-compare_versions">binfmt.compare_versions</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/elf64.blood#L752" target="_blank" rel="noopener" title="binfmt.compare_versions on GitHub">pkg/binfmt/elf64.blood ↗</a></div>

```blood sig
pub fn binfmt.compare_versions(a: str, b: str) -> Option<Ordering>
```

Compares two dotted versions component by component, missing components counting as zero, so
`2.34.0.1` is greater than `2.34`. Answers `None` when either side is not numeric.

<div class="ref-item" id="binfmt-cstr"><a class="ref-name" href="#binfmt-cstr">binfmt.cstr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/endian.blood#L60" target="_blank" rel="noopener" title="binfmt.cstr on GitHub">pkg/binfmt/endian.blood ↗</a></div>

```blood sig
pub fn binfmt.cstr(bytes: [u8], at: u64, cap: u64) -> Option<str>
```

Answers the NUL-terminated printable prefix of `bytes[at .. at + cap]` as a lossy UTF-8 string,
or `None` when `at` is outside the buffer. A buffer with no NUL yields the whole window.

<div class="ref-item" id="binfmt-cut_at_newline"><a class="ref-name" href="#binfmt-cut_at_newline">binfmt.cut_at_newline</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/elf64.blood#L1162" target="_blank" rel="noopener" title="binfmt.cut_at_newline on GitHub">pkg/binfmt/elf64.blood ↗</a></div>

```blood sig
pub fn binfmt.cut_at_newline(name: str) -> str
```

Cuts a GNU long name at its `/\n` terminator.

<div class="ref-item" id="binfmt-declares_above_baseline"><a class="ref-name" href="#binfmt-declares_above_baseline">binfmt.declares_above_baseline</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/elf64.blood#L1011" target="_blank" rel="noopener" title="binfmt.declares_above_baseline on GitHub">pkg/binfmt/elf64.blood ↗</a></div>

```blood sig
pub fn binfmt.declares_above_baseline(note: X86IsaNote) -> bool
```

Whether the note declares anything above the x86-64 baseline.

<div class="ref-item" id="binfmt-declares_x86_64_v3"><a class="ref-name" href="#binfmt-declares_x86_64_v3">binfmt.declares_x86_64_v3</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/elf64.blood#L1006" target="_blank" rel="noopener" title="binfmt.declares_x86_64_v3 on GitHub">pkg/binfmt/elf64.blood ↗</a></div>

```blood sig
pub fn binfmt.declares_x86_64_v3(note: X86IsaNote) -> bool
```

Whether the note declares x86-64-v3 (or v4, which includes v3).

<div class="ref-item" id="binfmt-decode_instruction"><a class="ref-name" href="#binfmt-decode_instruction">binfmt.decode_instruction</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/x86_isa_scan.blood#L340" target="_blank" rel="noopener" title="binfmt.decode_instruction on GitHub">pkg/binfmt/x86_isa_scan.blood ↗</a></div>

```blood sig
pub fn binfmt.decode_instruction(code: [u8], at: u64) -> Instr
```

Decodes the length and feature of the instruction at `at`, answering `len = 0` on truncation,
encodings over x86-64's 15-byte maximum length, or rejected invalid or reserved encodings
(invalid 64-bit one-byte opcodes, reserved `0x8f` forms, and reserved prefix or ModRM forms on
prefix-gated plain `0F` opcodes).

<div class="ref-item" id="binfmt-decode_version"><a class="ref-name" href="#binfmt-decode_version">binfmt.decode_version</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L1008" target="_blank" rel="noopener" title="binfmt.decode_version on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub fn binfmt.decode_version(v: u32) -> Version
```

Splits a Mach-O packed version word into its components.

<div class="ref-item" id="binfmt-defined_external_symbols"><a class="ref-name" href="#binfmt-defined_external_symbols">binfmt.defined_external_symbols</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L814" target="_blank" rel="noopener" title="binfmt.defined_external_symbols on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub fn binfmt.defined_external_symbols(bytes: [u8], file: Mach64File) -> Option<Vec<str>>
```

Every `MH_DYLIB`-style exported (defined external) symbol name in `LC_SYMTAB`, in table order.
Keeps only `N_ABS`, `N_INDR`, and `N_SECT` entries with `N_EXT` set and both `N_STAB` and
`N_PEXT` clear; excludes debug (`N_STAB`), private-external (`N_PEXT`), local (`!N_EXT`),
undefined (`N_UNDF`, including `MH_OBJECT` common symbols with non-zero `n_value`),
prebound-undefined (`N_PBUD`), and reserved `N_TYPE` tags (`0x04`, `0x06`, `0x08`). Per
`<mach-o/nlist.h>`, `n_strx == 0` yields `""` without reading `strtab[0]`. Answers `.None` when
`LC_SYMTAB` is absent, either table overflows or leaves the parsed slice, a kept entry's
non-zero string offset is out of range or lacks a NUL terminator inside the string table, or
cumulative decoded symbol bytes exceed the bounded string-table output budget (at least 4 MiB,
scaling linearly with `strsize`).

<div class="ref-item" id="binfmt-dyld_exported_symbols"><a class="ref-name" href="#binfmt-dyld_exported_symbols">binfmt.dyld_exported_symbols</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L859" target="_blank" rel="noopener" title="binfmt.dyld_exported_symbols on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub fn binfmt.dyld_exported_symbols(bytes: [u8], file: Mach64File) -> Option<Vec<str>>
```

Every symbol name in `LC_DYLD_EXPORTS_TRIE` or `LC_DYLD_INFO`/`LC_DYLD_INFO_ONLY` (in DFS
order), or an empty list when neither command carries a non-zero export trie. Reads the range
recorded during `parse_macho64_at` without re-walking load commands, and answers `.None` on
out-of-range offsets, malformed or truncated entries, unknown/conflicting terminal flags,
cycles, shared DAG nodes, tries whose cumulative scanned terminal and edge bytes exceed the
trie size, or tries exceeding the cumulative decoded output-byte budget (at least 4 MiB, scaling
linearly with the trie size).

<div class="ref-item" id="binfmt-dylib_name"><a class="ref-name" href="#binfmt-dylib_name">binfmt.dylib_name</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L978" target="_blank" rel="noopener" title="binfmt.dylib_name on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub fn binfmt.dylib_name(file: Mach64File, d: Dylib) -> str
```

The name of one dylib command, read from the name slab.

<div class="ref-item" id="binfmt-dynamic_info"><a class="ref-name" href="#binfmt-dynamic_info">binfmt.dynamic_info</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/elf64.blood#L613" target="_blank" rel="noopener" title="binfmt.dynamic_info on GitHub">pkg/binfmt/elf64.blood ↗</a></div>

```blood sig
pub fn binfmt.dynamic_info(bytes: [u8], file: Elf64File) -> Option<DynamicInfo>
```

The dynamic linking facts: `DT_NEEDED` names, `DT_SONAME`, and the `DT_RELR` presence gate, or
`None` when a `PT_LOAD` or the single `PT_DYNAMIC` table fails validation, lacks `DT_NULL`,
repeats `DT_STRTAB`/`DT_STRSZ`/`DT_SONAME`, or any name cannot be resolved.

<div class="ref-item" id="binfmt-elf64_find_mangled_symbol"><a class="ref-name" href="#binfmt-elf64_find_mangled_symbol">binfmt.elf64_find_mangled_symbol</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/patch.blood#L642" target="_blank" rel="noopener" title="binfmt.elf64_find_mangled_symbol on GitHub">pkg/binfmt/patch.blood ↗</a></div>

```blood sig
pub fn binfmt.elf64_find_mangled_symbol(bytes: [u8], file: Elf64File, needle: str) -> Option<Elf64SymbolAt>
```

The file coordinates of the first defined function whose name contains `needle`, for the
mangled `blood$pkg.name$hash` symbols the toolchain's own symbol table uses.

<div class="ref-item" id="binfmt-elf64_find_symbol"><a class="ref-name" href="#binfmt-elf64_find_symbol">binfmt.elf64_find_symbol</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/patch.blood#L627" target="_blank" rel="noopener" title="binfmt.elf64_find_symbol on GitHub">pkg/binfmt/patch.blood ↗</a></div>

```blood sig
pub fn binfmt.elf64_find_symbol(bytes: [u8], file: Elf64File, name: str) -> Option<Elf64SymbolAt>
```

The file coordinates of the defined symbol `name`, or `None` when no symbol table names it or
its virtual address falls outside every `PT_LOAD`.

<div class="ref-item" id="binfmt-elf64_symbol_vaddr"><a class="ref-name" href="#binfmt-elf64_symbol_vaddr">binfmt.elf64_symbol_vaddr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/patch.blood#L216" target="_blank" rel="noopener" title="binfmt.elf64_symbol_vaddr on GitHub">pkg/binfmt/patch.blood ↗</a></div>

```blood sig
pub fn binfmt.elf64_symbol_vaddr(bytes: [u8], file: Elf64File, name: str) -> Option<(u64, u64)>
```

The `(value, size)` of the first defined symbol called `name` in `.symtab` or `.dynsym`.
Function symbols win over any other definition that shares the name, so a data label never
shadows the code a caller asked for.

<div class="ref-item" id="binfmt-elf64_symbol_vaddr_matching"><a class="ref-name" href="#binfmt-elf64_symbol_vaddr_matching">binfmt.elf64_symbol_vaddr_matching</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/patch.blood#L390" target="_blank" rel="noopener" title="binfmt.elf64_symbol_vaddr_matching on GitHub">pkg/binfmt/patch.blood ↗</a></div>

```blood sig
pub fn binfmt.elf64_symbol_vaddr_matching(bytes: [u8], file: Elf64File, needle: str, exact: bool) -> Option<(u64, u64)>
```

The `(value, size)` of the first defined symbol whose name answers `matches`, where `exact`
selects a whole-name comparison and otherwise a substring one (the mangled
`blood$pkg.name$hash` spelling a linked image carries).

<div class="ref-item" id="binfmt-encode_code_directory"><a class="ref-name" href="#binfmt-encode_code_directory">binfmt.encode_code_directory</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/codesign.blood#L641" target="_blank" rel="noopener" title="binfmt.encode_code_directory on GitHub">pkg/binfmt/codesign.blood ↗</a></div>

```blood sig
pub fn binfmt.encode_code_directory(header: DirHeader, cd_len: u64) -> Vec<u8>
```

Builds the linker-signed (`CS_ADHOC | CS_LINKER_SIGNED`) `CS_CodeDirectory` header and
identifier; page hashes follow it. Every field is patched at its `CS_CD_MAGIC_OFF` offset,
the same table `read_code_directory` decodes, so the encoder's push order is not a second,
silently drifting statement of the layout.

<div class="ref-item" id="binfmt-encode_superblob_header"><a class="ref-name" href="#binfmt-encode_superblob_header">binfmt.encode_superblob_header</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/codesign.blood#L606" target="_blank" rel="noopener" title="binfmt.encode_superblob_header on GitHub">pkg/binfmt/codesign.blood ↗</a></div>

```blood sig
pub fn binfmt.encode_superblob_header(blob_len: u64) -> Vec<u8>
```

Encodes the `CS_SuperBlob` header and single `CSSLOT_CODEDIRECTORY` index entry for a blob of
`blob_len` bytes, patching every field at its `CS_SB_MAGIC_OFF` layout-table offset.

<div class="ref-item" id="binfmt-exports_dynamic_symbols"><a class="ref-name" href="#binfmt-exports_dynamic_symbols">binfmt.exports_dynamic_symbols</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/elf64.blood#L669" target="_blank" rel="noopener" title="binfmt.exports_dynamic_symbols on GitHub">pkg/binfmt/elf64.blood ↗</a></div>

```blood sig
pub fn binfmt.exports_dynamic_symbols(bytes: [u8], file: Elf64File, names: [str]) -> Option<bool>
```

Whether `file`'s `DT_GNU_HASH` table directly exports every name in `names` as a defined,
default-version, `GLOBAL`/`WEAK`, `DEFAULT`/`PROTECTED` symbol (only `DT_GNU_HASH` is read;
`DT_HASH`-only images answer `.None`). Shares `PT_LOAD`/`PT_DYNAMIC` validation with
`dynamic_info` and answers `.None` when required headers, tags, or a probed chain, symbol,
version, or string entry are absent, duplicated, malformed, or over bounds (`PT_DYNAMIC` >
64 KiB, chain > 4,096). Validates the table before returning `.Some(true)` on empty `names`,
and returns `.Some(false)` on the first missing or non-exported name.

<div class="ref-item" id="binfmt-fat_header"><a class="ref-name" href="#binfmt-fat_header">binfmt.fat_header</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L396" target="_blank" rel="noopener" title="binfmt.fat_header on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub fn binfmt.fat_header(bytes: [u8]) -> Option<FatHeader>
```

The universal header `bytes` starts with, or `.None` for a thin image. Both byte orders are
read, so a `FAT_CIGAM*` container is a universal container rather than a thin image whose
magic is broken.

<div class="ref-item" id="binfmt-fat_slices"><a class="ref-name" href="#binfmt-fat_slices">binfmt.fat_slices</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L425" target="_blank" rel="noopener" title="binfmt.fat_slices on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub fn binfmt.fat_slices(bytes: [u8]) -> Vec<FatSlice>
```

Every universal slice in `bytes` (an empty list for a thin image). The one `fat_header`
decode answers the count, the entry stride and the byte order, so the 32-bit and 64-bit forms
share one loop instead of two near-identical ones.

<div class="ref-item" id="binfmt-find_ascii_strings"><a class="ref-name" href="#binfmt-find_ascii_strings">binfmt.find_ascii_strings</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/x86_isa_scan.blood#L649" target="_blank" rel="noopener" title="binfmt.find_ascii_strings on GitHub">pkg/binfmt/x86_isa_scan.blood ↗</a></div>

```blood sig
pub fn binfmt.find_ascii_strings(bytes: [u8], min_len: u64) -> Vec<FoundString>
```

Every printable ASCII run of at least `min_len` bytes.

<div class="ref-item" id="binfmt-find_executable_segment"><a class="ref-name" href="#binfmt-find_executable_segment">binfmt.find_executable_segment</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/patch.blood#L198" target="_blank" rel="noopener" title="binfmt.find_executable_segment on GitHub">pkg/binfmt/patch.blood ↗</a></div>

```blood sig
pub fn binfmt.find_executable_segment(file: Elf64File, at: u64, end: u64, image_len: u64) -> Option<Phdr>
```

The first `PT_LOAD` that is executable and holds `[at, end)` inside its file bytes.

<div class="ref-item" id="binfmt-find_phdr"><a class="ref-name" href="#binfmt-find_phdr">binfmt.find_phdr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/elf64.blood#L384" target="_blank" rel="noopener" title="binfmt.find_phdr on GitHub">pkg/binfmt/elf64.blood ↗</a></div>

```blood sig
pub fn binfmt.find_phdr(file: Elf64File, p_type: u32) -> Option<Phdr>
```

The first program header of `p_type`.

<div class="ref-item" id="binfmt-find_section"><a class="ref-name" href="#binfmt-find_section">binfmt.find_section</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/elf64.blood#L345" target="_blank" rel="noopener" title="binfmt.find_section on GitHub">pkg/binfmt/elf64.blood ↗</a></div>

```blood sig
pub fn binfmt.find_section(bytes: [u8], file: Elf64File, name: str) -> Option<u64>
```

The first section named `name`, or `None` if absent, unreadable, or not NUL-terminated.

<div class="ref-item" id="binfmt-find_section_by_type"><a class="ref-name" href="#binfmt-find_section_by_type">binfmt.find_section_by_type</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/elf64.blood#L823" target="_blank" rel="noopener" title="binfmt.find_section_by_type on GitHub">pkg/binfmt/elf64.blood ↗</a></div>

```blood sig
pub fn binfmt.find_section_by_type(file: Elf64File, sh_type: u32) -> Option<u64>
```

The first section of `sh_type`.

<div class="ref-item" id="binfmt-find_strings"><a class="ref-name" href="#binfmt-find_strings">binfmt.find_strings</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/x86_isa_scan.blood#L756" target="_blank" rel="noopener" title="binfmt.find_strings on GitHub">pkg/binfmt/x86_isa_scan.blood ↗</a></div>

```blood sig
pub fn binfmt.find_strings(bytes: [u8], min_len: u64) -> Vec<FoundString>
```

Every printable string, ASCII and UTF-16LE, of at least `min_len` characters.

<div class="ref-item" id="binfmt-find_utf16_strings"><a class="ref-name" href="#binfmt-find_utf16_strings">binfmt.find_utf16_strings</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/x86_isa_scan.blood#L692" target="_blank" rel="noopener" title="binfmt.find_utf16_strings on GitHub">pkg/binfmt/x86_isa_scan.blood ↗</a></div>

```blood sig
pub fn binfmt.find_utf16_strings(bytes: [u8], min_len: u64) -> Vec<FoundString>
```

Every UTF-16LE ASCII run of at least `min_len` characters (printable byte followed by `0`).

<div class="ref-item" id="binfmt-fixed16"><a class="ref-name" href="#binfmt-fixed16">binfmt.fixed16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L340" target="_blank" rel="noopener" title="binfmt.fixed16 on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub fn binfmt.fixed16(raw: [u8]) -> [u8; 16]
```

Copies sixteen name bytes into a fixed array.

<div class="ref-item" id="binfmt-fixed8"><a class="ref-name" href="#binfmt-fixed8">binfmt.fixed8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/pe.blood#L245" target="_blank" rel="noopener" title="binfmt.fixed8 on GitHub">pkg/binfmt/pe.blood ↗</a></div>

```blood sig
pub fn binfmt.fixed8(raw: [u8]) -> [u8; 8]
```

Copies eight section-name bytes into a fixed array.

<div class="ref-item" id="binfmt-forbidden_dll_imports"><a class="ref-name" href="#binfmt-forbidden_dll_imports">binfmt.forbidden_dll_imports</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/pe.blood#L975" target="_blank" rel="noopener" title="binfmt.forbidden_dll_imports on GitHub">pkg/binfmt/pe.blood ↗</a></div>

```blood sig
pub fn binfmt.forbidden_dll_imports(bytes: [u8], file: PeFile) -> Vec<str>
```

Every eager or delay-loaded DLL the Windows gate refuses (MinGW/MSYS/libgcc/libstdc++ and
friends). Calls `imported_dlls`; use `try_imported_dlls` to fail closed on exhaustion or a
malformed or unterminated eager or delay-load directory.

<div class="ref-item" id="binfmt-glibc_needs"><a class="ref-name" href="#binfmt-glibc_needs">binfmt.glibc_needs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/elf64.blood#L760" target="_blank" rel="noopener" title="binfmt.glibc_needs on GitHub">pkg/binfmt/elf64.blood ↗</a></div>

```blood sig
pub fn binfmt.glibc_needs(bytes: [u8], file: Elf64File) -> Option<GlibcNeeds>
```

Every version named by `.gnu.version_r`, and the highest numeric one, or `None` when the
table or its string table is unreadable, unterminated, or holds a non-UTF-8 `vna_name`.

<div class="ref-item" id="binfmt-identifier_bytes"><a class="ref-name" href="#binfmt-identifier_bytes">binfmt.identifier_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/codesign.blood#L671" target="_blank" rel="noopener" title="binfmt.identifier_bytes on GitHub">pkg/binfmt/codesign.blood ↗</a></div>

```blood sig
pub fn binfmt.identifier_bytes(identifier: str) -> Vec<u8>
```

The identifier's UTF-8 bytes.

<div class="ref-item" id="binfmt-imported_dlls"><a class="ref-name" href="#binfmt-imported_dlls">binfmt.imported_dlls</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/pe.blood#L968" target="_blank" rel="noopener" title="binfmt.imported_dlls on GitHub">pkg/binfmt/pe.blood ↗</a></div>

```blood sig
pub fn binfmt.imported_dlls(bytes: [u8], file: PeFile) -> Vec<str>
```

Every eager and delay-loaded DLL name in descriptor order. Returns the prefix decoded before
stopping on budget exhaustion or a malformed or unterminated eager or delay-load directory; use `try_imported_dlls` to
fail closed.

<div class="ref-item" id="binfmt-install_name"><a class="ref-name" href="#binfmt-install_name">binfmt.install_name</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L789" target="_blank" rel="noopener" title="binfmt.install_name on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub fn binfmt.install_name(file: Mach64File) -> Option<str>
```

The image's unique `LC_ID_DYLIB` install name, or `.None` when absent or duplicated.

<div class="ref-item" id="binfmt-interp"><a class="ref-name" href="#binfmt-interp">binfmt.interp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/elf64.blood#L396" target="_blank" rel="noopener" title="binfmt.interp on GitHub">pkg/binfmt/elf64.blood ↗</a></div>

```blood sig
pub fn binfmt.interp(bytes: [u8], file: Elf64File) -> Option<str>
```

`PT_INTERP`'s interpreter path, or `None` when absent, empty, out of bounds, or not
NUL-terminated within `p_filesz`.

<div class="ref-item" id="binfmt-is_baseline_compatible"><a class="ref-name" href="#binfmt-is_baseline_compatible">binfmt.is_baseline_compatible</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/x86_isa_scan.blood#L621" target="_blank" rel="noopener" title="binfmt.is_baseline_compatible on GitHub">pkg/binfmt/x86_isa_scan.blood ↗</a></div>

```blood sig
pub fn binfmt.is_baseline_compatible(scan: IsaScan) -> bool
```

Returns `true` only when `scan` reports no above-baseline (post-SSE2) instructions and no
undecodable bytes.

<div class="ref-item" id="binfmt-is_forbidden_runtime_dll"><a class="ref-name" href="#binfmt-is_forbidden_runtime_dll">binfmt.is_forbidden_runtime_dll</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/pe.blood#L308" target="_blank" rel="noopener" title="binfmt.is_forbidden_runtime_dll on GitHub">pkg/binfmt/pe.blood ↗</a></div>

```blood sig
pub fn binfmt.is_forbidden_runtime_dll(name: str) -> bool
```

Whether `name` is a non-Windows runtime DLL the gate refuses (lowercased prefix match).

<div class="ref-item" id="binfmt-is_legacy_prefix"><a class="ref-name" href="#binfmt-is_legacy_prefix">binfmt.is_legacy_prefix</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/x86_isa_scan.blood#L164" target="_blank" rel="noopener" title="binfmt.is_legacy_prefix on GitHub">pkg/binfmt/x86_isa_scan.blood ↗</a></div>

```blood sig
pub fn binfmt.is_legacy_prefix(b: u8) -> bool
```

Whether `b` is a legacy prefix the decoder accepts before an opcode.

<div class="ref-item" id="binfmt-is_printable"><a class="ref-name" href="#binfmt-is_printable">binfmt.is_printable</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/x86_isa_scan.blood#L646" target="_blank" rel="noopener" title="binfmt.is_printable on GitHub">pkg/binfmt/x86_isa_scan.blood ↗</a></div>

```blood sig
pub fn binfmt.is_printable(b: u8) -> bool
```

Whether `b` is printable ASCII.

<div class="ref-item" id="binfmt-is_rex"><a class="ref-name" href="#binfmt-is_rex">binfmt.is_rex</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/x86_isa_scan.blood#L167" target="_blank" rel="noopener" title="binfmt.is_rex on GitHub">pkg/binfmt/x86_isa_scan.blood ↗</a></div>

```blood sig
pub fn binfmt.is_rex(b: u8) -> bool
```

Whether `b` is a REX prefix (0x40..0x4F).

<div class="ref-item" id="binfmt-is_signed"><a class="ref-name" href="#binfmt-is_signed">binfmt.is_signed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/codesign.blood#L747" target="_blank" rel="noopener" title="binfmt.is_signed on GitHub">pkg/binfmt/codesign.blood ↗</a></div>

```blood sig
pub fn binfmt.is_signed(bytes: [u8]) -> bool
```

Whether `image` carries a `CS_SuperBlob` at the range `LC_CODE_SIGNATURE` names.

<div class="ref-item" id="binfmt-line_for_address"><a class="ref-name" href="#binfmt-line_for_address">binfmt.line_for_address</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/dwarf_line.blood#L289" target="_blank" rel="noopener" title="binfmt.line_for_address on GitHub">pkg/binfmt/dwarf_line.blood ↗</a></div>

```blood sig
pub fn binfmt.line_for_address(programs: Vec<LineProgram>, address: u64) -> Option<LineHit>
```

The source position of `address`: the row that opens the run of instructions holding it, in
whichever program's sequence covers it. Of several rows at one address the last is the
position, as every DWARF consumer reads it. `None` when no sequence covers the address.

<div class="ref-item" id="binfmt-linked_dylibs"><a class="ref-name" href="#binfmt-linked_dylibs">binfmt.linked_dylibs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L777" target="_blank" rel="noopener" title="binfmt.linked_dylibs on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub fn binfmt.linked_dylibs(file: Mach64File) -> Vec<str>
```

Every library the image links, excluding its own `LC_ID_DYLIB` install name.

<div class="ref-item" id="binfmt-load_commands"><a class="ref-name" href="#binfmt-load_commands">binfmt.load_commands</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L480" target="_blank" rel="noopener" title="binfmt.load_commands on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub fn binfmt.load_commands(file: Mach64File) -> Option<LoadCommands>
```

The load-command region of a parsed image.

<div class="ref-item" id="binfmt-mach_magic"><a class="ref-name" href="#binfmt-mach_magic">binfmt.mach_magic</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L387" target="_blank" rel="noopener" title="binfmt.mach_magic on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub fn binfmt.mach_magic(bytes: [u8]) -> MachMagic
```

What the first four bytes of `bytes` name. The universal forms are classified before
`MH_MAGIC_64`, which is what keeps `FatUnsupported` reachable in the signer and verifier.

<div class="ref-item" id="binfmt-macho_name"><a class="ref-name" href="#binfmt-macho_name">binfmt.macho_name</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L334" target="_blank" rel="noopener" title="binfmt.macho_name on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub fn binfmt.macho_name(raw: [u8]) -> str
```

Reads a fixed-width NUL-padded Mach-O name (`segname`, `sectname`).

<div class="ref-item" id="binfmt-macho_text_window"><a class="ref-name" href="#binfmt-macho_text_window">binfmt.macho_text_window</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/patch.blood#L746" target="_blank" rel="noopener" title="binfmt.macho_text_window on GitHub">pkg/binfmt/patch.blood ↗</a></div>

```blood sig
pub fn binfmt.macho_text_window(file: Mach64File, at: u64, end: u64, parts: SignatureParts) -> Result<Section64, PatchError>
```

Whether the `[at, end)` window leaves `__TEXT,__text`, never touches `LC_CODE_SIGNATURE`, and
never touches the load commands, answering the section it proved.

<div class="ref-item" id="binfmt-modrm_bytes"><a class="ref-name" href="#binfmt-modrm_bytes">binfmt.modrm_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/x86_isa_scan.blood#L414" target="_blank" rel="noopener" title="binfmt.modrm_bytes on GitHub">pkg/binfmt/x86_isa_scan.blood ↗</a></div>

```blood sig
pub fn binfmt.modrm_bytes(code: [u8], at: u64) -> u64
```

The bytes a ModRM byte implies: itself, a SIB byte, and the displacement.

<div class="ref-item" id="binfmt-noise_ranges"><a class="ref-name" href="#binfmt-noise_ranges">binfmt.noise_ranges</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L1022" target="_blank" rel="noopener" title="binfmt.noise_ranges on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub fn binfmt.noise_ranges(bytes: [u8], file: Mach64File) -> Vec<NoiseRange>
```

The noise ranges a byte-for-byte compare of two links of one source must ignore: the 16-byte
`LC_UUID` payload and the whole `LC_CODE_SIGNATURE` blob.

<div class="ref-item" id="binfmt-non_system_dylibs"><a class="ref-name" href="#binfmt-non_system_dylibs">binfmt.non_system_dylibs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L987" target="_blank" rel="noopener" title="binfmt.non_system_dylibs on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub fn binfmt.non_system_dylibs(file: Mach64File) -> Vec<str>
```

Every linked library that is not `/usr/lib/libSystem.B.dylib`, so an empty list is the point of
the macOS release gate.

<div class="ref-item" id="binfmt-page_of"><a class="ref-name" href="#binfmt-page_of">binfmt.page_of</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/patch.blood#L172" target="_blank" rel="noopener" title="binfmt.page_of on GitHub">pkg/binfmt/patch.blood ↗</a></div>

```blood sig
pub fn binfmt.page_of(at: u64) -> u64
```

`start / 4096`, the page index a file offset falls on.

<div class="ref-item" id="binfmt-parse_ar"><a class="ref-name" href="#binfmt-parse_ar">binfmt.parse_ar</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/elf64.blood#L1073" target="_blank" rel="noopener" title="binfmt.parse_ar on GitHub">pkg/binfmt/elf64.blood ↗</a></div>

```blood sig
pub fn binfmt.parse_ar(bytes: [u8]) -> Option<ArArchive>
```

Parses an `ar` or thin-`ar` archive, resolving GNU `//` long names, `/N` offsets, BSD `#1/N`
inline names, and the `/` symbol table.

<div class="ref-item" id="binfmt-parse_ar_header"><a class="ref-name" href="#binfmt-parse_ar_header">binfmt.parse_ar_header</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/elf64.blood#L1028" target="_blank" rel="noopener" title="binfmt.parse_ar_header on GitHub">pkg/binfmt/elf64.blood ↗</a></div>

```blood sig
pub fn binfmt.parse_ar_header(header: [u8]) -> Option<ArHeader>
```

Parses one 60-byte `ar` member header, returning `None` when `header.len != AR_HEADER_BYTES`,
the trailing `` `\n `` marker is missing, the decimal size field is invalid, or the name field
is malformed (including BSD `#1/<len>` with `len > size` or `len > AR_MAX_NAME_BYTES`).

<div class="ref-item" id="binfmt-parse_debug_line"><a class="ref-name" href="#binfmt-parse_debug_line">binfmt.parse_debug_line</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/dwarf_line.blood#L83" target="_blank" rel="noopener" title="binfmt.parse_debug_line on GitHub">pkg/binfmt/dwarf_line.blood ↗</a></div>

```blood sig
pub fn binfmt.parse_debug_line(section: [u8]) -> Option<Vec<LineProgram>>
```

Decodes every line-number program in `section` (`.debug_line` or `__DWARF,__debug_line`), one
per compile unit, or `None` when any unit is truncated, 64-bit or outside versions 2 to 4.

<div class="ref-item" id="binfmt-parse_decimal"><a class="ref-name" href="#binfmt-parse_decimal">binfmt.parse_decimal</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/elf64.blood#L1195" target="_blank" rel="noopener" title="binfmt.parse_decimal on GitHub">pkg/binfmt/elf64.blood ↗</a></div>

```blood sig
pub fn binfmt.parse_decimal(raw: [u8]) -> Option<u64>
```

Parses a decimal field padded with spaces, refusing an empty or overflowing one.

<div class="ref-item" id="binfmt-parse_decimal_view"><a class="ref-name" href="#binfmt-parse_decimal_view">binfmt.parse_decimal_view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/elf64.blood#L1204" target="_blank" rel="noopener" title="binfmt.parse_decimal_view on GitHub">pkg/binfmt/elf64.blood ↗</a></div>

```blood sig
pub fn binfmt.parse_decimal_view(s: str, from: u64, to: u64) -> Option<u64>
```

Parses the decimal digits in `s[from .. to]`, refusing an empty run or a 64-bit overflow.

<div class="ref-item" id="binfmt-parse_elf64"><a class="ref-name" href="#binfmt-parse_elf64">binfmt.parse_elf64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/elf64.blood#L222" target="_blank" rel="noopener" title="binfmt.parse_elf64 on GitHub">pkg/binfmt/elf64.blood ↗</a></div>

```blood sig
pub fn binfmt.parse_elf64(bytes: [u8]) -> Option<Elf64File>
```

Parses the ELF64 file header and both header tables, honouring the `e_shnum == 0`,
`e_phnum == SHN_XINDEX` and `e_shstrndx == SHN_XINDEX` extended forms. Answers `None` for a
non-ELF64-LE image or any table that does not fit its own buffer.

<div class="ref-item" id="binfmt-parse_imports"><a class="ref-name" href="#binfmt-parse_imports">binfmt.parse_imports</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/pe.blood#L741" target="_blank" rel="noopener" title="binfmt.parse_imports on GitHub">pkg/binfmt/pe.blood ↗</a></div>

```blood sig
pub fn binfmt.parse_imports(bytes: [u8], file: view PeFile) -> Vec<PeImport>
```

Every eagerly imported DLL name (directory 1) and its symbols, in descriptor order; delay-load
entries (directory 13) are not decoded here. Bounded to at most 4096 descriptors, 65,536
decoded thunks total, 4 MiB of
decoded DLL-name bytes, and a separate 4 MiB of decoded function-name bytes so aliased tables
cannot trigger unbounded allocation. Exhausting the function-name budget stops decoding further
thunks while continuing to enumerate subsequent DLL descriptors; exhausting the DLL-name budget
stops the descriptor walk and returns a partial result. Callers that need fail-closed DLL
enumeration must use `try_imported_dlls`.

<div class="ref-item" id="binfmt-parse_line_program"><a class="ref-name" href="#binfmt-parse_line_program">binfmt.parse_line_program</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/dwarf_line.blood#L116" target="_blank" rel="noopener" title="binfmt.parse_line_program on GitHub">pkg/binfmt/dwarf_line.blood ↗</a></div>

```blood sig
pub fn binfmt.parse_line_program(unit: [u8]) -> Option<LineProgram>
```

Decodes one program. `unit` is the unit past its `unit_length`: the version, the header and
the opcodes that run the state machine from its initial registers to the last sequence's end.

<div class="ref-item" id="binfmt-parse_macho64"><a class="ref-name" href="#binfmt-parse_macho64">binfmt.parse_macho64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L515" target="_blank" rel="noopener" title="binfmt.parse_macho64 on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub fn binfmt.parse_macho64(bytes: [u8]) -> Option<Mach64File>
```

Parses the first (or only) Mach-O 64 slice.

<div class="ref-item" id="binfmt-parse_macho64_at"><a class="ref-name" href="#binfmt-parse_macho64_at">binfmt.parse_macho64_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L521" target="_blank" rel="noopener" title="binfmt.parse_macho64_at on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub fn binfmt.parse_macho64_at(bytes: [u8], off: u64, size: u64) -> Option<Mach64File>
```

Parses the Mach-O 64 image in `bytes[off .. off + size]`.

<div class="ref-item" id="binfmt-parse_pe"><a class="ref-name" href="#binfmt-parse_pe">binfmt.parse_pe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/pe.blood#L188" target="_blank" rel="noopener" title="binfmt.parse_pe on GitHub">pkg/binfmt/pe.blood ↗</a></div>

```blood sig
pub fn binfmt.parse_pe(bytes: [u8]) -> Option<PeFile>
```

Parses a PE32 or PE32+ image: DOS stub pointer, `PE\0\0`, COFF header, optional header, section
table and the import/export data directories.

<div class="ref-item" id="binfmt-parse_version"><a class="ref-name" href="#binfmt-parse_version">binfmt.parse_version</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/elf64.blood#L722" target="_blank" rel="noopener" title="binfmt.parse_version on GitHub">pkg/binfmt/elf64.blood ↗</a></div>

```blood sig
pub fn binfmt.parse_version(s: str) -> Option<Vec<u64>>
```

Parses a dotted version (`2.34`, `2.2.5`) into its decimal components, refusing an empty
string, an empty component, a non-digit, and a component that does not fit in 64 bits.
`GLIBC_ABI_DT_RELR` and `GLIBC_PRIVATE` are not versions and answer `None`.

<div class="ref-item" id="binfmt-patch_bytes"><a class="ref-name" href="#binfmt-patch_bytes">binfmt.patch_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/endian.blood#L102" target="_blank" rel="noopener" title="binfmt.patch_bytes on GitHub">pkg/binfmt/endian.blood ↗</a></div>

```blood sig
pub fn binfmt.patch_bytes(mut out: Vec<u8>, at: u64, xs: [u8]) -> bool
```

Overwrites `xs.len()` bytes at `at` with `xs`, refusing a patch that does not fit.

<div class="ref-item" id="binfmt-patch_elf64_image"><a class="ref-name" href="#binfmt-patch_elf64_image">binfmt.patch_elf64_image</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/patch.blood#L660" target="_blank" rel="noopener" title="binfmt.patch_elf64_image on GitHub">pkg/binfmt/patch.blood ↗</a></div>

```blood sig
pub fn binfmt.patch_elf64_image(mut image: Vec<u8>, plan: PatchPlan) -> Result<ElfPatchReceipt, PatchError>
```

Patches one window of an ELF64 image in place. The window must sit inside an executable
`PT_LOAD` (and inside `.text` when a section table names one), must not touch the 64-byte image
header or either header table, and must match the plan's pre-image when one is given.
Afterwards both header tables are compared against their pre-patch digests and the whole file is
re-parsed, so a patch that moved a structural byte is a refusal rather than a broken binary.

<div class="ref-item" id="binfmt-patch_linkedit_data"><a class="ref-name" href="#binfmt-patch_linkedit_data">binfmt.patch_linkedit_data</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L743" target="_blank" rel="noopener" title="binfmt.patch_linkedit_data on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub fn binfmt.patch_linkedit_data(mut bytes: std.bytes.Bytes, command_offset: u64, dataoff: u32, datasize: u32)
```

Writes a `linkedit_data_command`'s `dataoff` and `datasize` at the command the parse recorded,
so a signer never re-walks the load commands it just parsed.

<div class="ref-item" id="binfmt-patch_macho64_image"><a class="ref-name" href="#binfmt-patch_macho64_image">binfmt.patch_macho64_image</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/patch.blood#L774" target="_blank" rel="noopener" title="binfmt.patch_macho64_image on GitHub">pkg/binfmt/patch.blood ↗</a></div>

```blood sig
pub fn binfmt.patch_macho64_image(mut image: Vec<u8>, plan: PatchPlan) -> Result<MachPatchReceipt, PatchError>
```

Patches one window of a signed Mach-O 64 image in place and re-hashes exactly the 4 KiB pages
the window dirtied in its existing `CS_CodeDirectory`. The window must sit strictly inside
`__TEXT,__text`, must match the plan's pre-image when one is given, and is refused when the
signature is missing or is not one ad-hoc SHA-256 4 KiB directory. Load commands are compared
against their pre-patch digest afterwards, so a patch can never move the image's structure.

<div class="ref-item" id="binfmt-patch_plan"><a class="ref-name" href="#binfmt-patch_plan">binfmt.patch_plan</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/patch.blood#L39" target="_blank" rel="noopener" title="binfmt.patch_plan on GitHub">pkg/binfmt/patch.blood ↗</a></div>

```blood sig
pub fn binfmt.patch_plan(file_offset: u64, new_bytes: [u8]) -> PatchPlan
```

A plan that overwrites its window without a pre-image check.

<div class="ref-item" id="binfmt-patch_plan_checked"><a class="ref-name" href="#binfmt-patch_plan_checked">binfmt.patch_plan_checked</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/patch.blood#L44" target="_blank" rel="noopener" title="binfmt.patch_plan_checked on GitHub">pkg/binfmt/patch.blood ↗</a></div>

```blood sig
pub fn binfmt.patch_plan_checked(file_offset: u64, old_bytes: [u8], new_bytes: [u8]) -> PatchPlan
```

A plan that refuses unless its window still holds `old_bytes`.

<div class="ref-item" id="binfmt-patch_preimage_ok"><a class="ref-name" href="#binfmt-patch_preimage_ok">binfmt.patch_preimage_ok</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/patch.blood#L183" target="_blank" rel="noopener" title="binfmt.patch_preimage_ok on GitHub">pkg/binfmt/patch.blood ↗</a></div>

```blood sig
pub fn binfmt.patch_preimage_ok(bytes: [u8], at: u64, end: u64, old: [u8]) -> bool
```

Whether `bytes[at .. end)` still holds `old`; an empty `old` accepts anything.

<div class="ref-item" id="binfmt-patch_segment64_sizes"><a class="ref-name" href="#binfmt-patch_segment64_sizes">binfmt.patch_segment64_sizes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L749" target="_blank" rel="noopener" title="binfmt.patch_segment64_sizes on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub fn binfmt.patch_segment64_sizes(mut bytes: std.bytes.Bytes, command_offset: u64, filesize: u64, vmsize: u64)
```

Writes an `LC_SEGMENT_64`'s `filesize` and `vmsize`: the two sizes appending a signature grows.

<div class="ref-item" id="binfmt-patch_u16_le"><a class="ref-name" href="#binfmt-patch_u16_le">binfmt.patch_u16_le</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/endian.blood#L109" target="_blank" rel="noopener" title="binfmt.patch_u16_le on GitHub">pkg/binfmt/endian.blood ↗</a></div>

```blood sig
pub fn binfmt.patch_u16_le(mut out: Vec<u8>, at: u64, v: u16) -> bool
```

Overwrites the two bytes at `at` with `v`, refusing an out-of-bounds patch.

<div class="ref-item" id="binfmt-patch_u32_be"><a class="ref-name" href="#binfmt-patch_u32_be">binfmt.patch_u32_be</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/endian.blood#L130" target="_blank" rel="noopener" title="binfmt.patch_u32_be on GitHub">pkg/binfmt/endian.blood ↗</a></div>

```blood sig
pub fn binfmt.patch_u32_be(mut out: Vec<u8>, at: u64, v: u32) -> bool
```

Overwrites the four bytes at `at` with `v` big-endian, refusing an out-of-bounds patch.

<div class="ref-item" id="binfmt-patch_u32_le"><a class="ref-name" href="#binfmt-patch_u32_le">binfmt.patch_u32_le</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/endian.blood#L116" target="_blank" rel="noopener" title="binfmt.patch_u32_le on GitHub">pkg/binfmt/endian.blood ↗</a></div>

```blood sig
pub fn binfmt.patch_u32_le(mut out: Vec<u8>, at: u64, v: u32) -> bool
```

Overwrites the four bytes at `at` with `v`, refusing an out-of-bounds patch.

<div class="ref-item" id="binfmt-patch_u64_be"><a class="ref-name" href="#binfmt-patch_u64_be">binfmt.patch_u64_be</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/endian.blood#L137" target="_blank" rel="noopener" title="binfmt.patch_u64_be on GitHub">pkg/binfmt/endian.blood ↗</a></div>

```blood sig
pub fn binfmt.patch_u64_be(mut out: Vec<u8>, at: u64, v: u64) -> bool
```

Overwrites the eight bytes at `at` with `v` big-endian, refusing an out-of-bounds patch.

<div class="ref-item" id="binfmt-patch_u64_le"><a class="ref-name" href="#binfmt-patch_u64_le">binfmt.patch_u64_le</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/endian.blood#L123" target="_blank" rel="noopener" title="binfmt.patch_u64_le on GitHub">pkg/binfmt/endian.blood ↗</a></div>

```blood sig
pub fn binfmt.patch_u64_le(mut out: Vec<u8>, at: u64, v: u64) -> bool
```

Overwrites the eight bytes at `at` with `v`, refusing an out-of-bounds patch.

<div class="ref-item" id="binfmt-patch_u8"><a class="ref-name" href="#binfmt-patch_u8">binfmt.patch_u8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/endian.blood#L95" target="_blank" rel="noopener" title="binfmt.patch_u8 on GitHub">pkg/binfmt/endian.blood ↗</a></div>

```blood sig
pub fn binfmt.patch_u8(mut out: Vec<u8>, at: u64, v: u8) -> bool
```

Overwrites the byte at `at`, refusing an out-of-bounds patch.

<div class="ref-item" id="binfmt-patch_window_ok"><a class="ref-name" href="#binfmt-patch_window_ok">binfmt.patch_window_ok</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/patch.blood#L143" target="_blank" rel="noopener" title="binfmt.patch_window_ok on GitHub">pkg/binfmt/patch.blood ↗</a></div>

```blood sig
pub fn binfmt.patch_window_ok(at: u64, old_len: u64, new_len: u64, image_len: u64) -> Result<u64, PatchError>
```

The plan's window end, refusing an empty patch, a pre-image/replacement length mismatch and a
window that leaves `image_len`.

<div class="ref-item" id="binfmt-patch_write"><a class="ref-name" href="#binfmt-patch_write">binfmt.patch_write</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/patch.blood#L190" target="_blank" rel="noopener" title="binfmt.patch_write on GitHub">pkg/binfmt/patch.blood ↗</a></div>

```blood sig
pub fn binfmt.patch_write(mut image: Vec<u8>, at: u64, new: [u8])
```

Overwrites `image[at .. at + new.len)` with `new`; the caller has already proved the window.

<div class="ref-item" id="binfmt-pe_checksum"><a class="ref-name" href="#binfmt-pe_checksum">binfmt.pe_checksum</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/pe.blood#L1053" target="_blank" rel="noopener" title="binfmt.pe_checksum on GitHub">pkg/binfmt/pe.blood ↗</a></div>

```blood sig
pub fn binfmt.pe_checksum(bytes: [u8], checksum_offset: u64) -> u32
```

<div class="ref-item" id="binfmt-pe_offset"><a class="ref-name" href="#binfmt-pe_offset">binfmt.pe_offset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/pe.blood#L127" target="_blank" rel="noopener" title="binfmt.pe_offset on GitHub">pkg/binfmt/pe.blood ↗</a></div>

```blood sig
pub fn binfmt.pe_offset(bytes: [u8]) -> Option<u64>
```

Reads the `e_lfanew` pointer of a DOS header, or `None` without an `MZ` signature or a full
`e_lfanew` field.

<div class="ref-item" id="binfmt-pick_slice"><a class="ref-name" href="#binfmt-pick_slice">binfmt.pick_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L448" target="_blank" rel="noopener" title="binfmt.pick_slice on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub fn binfmt.pick_slice(bytes: [u8], want: u32) -> Option<(u64, u64)>
```

Picks the slice whose `cputype` is `want`, or the first slice when `want` is absent. A thin
image answers its whole extent.

<div class="ref-item" id="binfmt-plan_adhoc"><a class="ref-name" href="#binfmt-plan_adhoc">binfmt.plan_adhoc</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/codesign.blood#L498" target="_blank" rel="noopener" title="binfmt.plan_adhoc on GitHub">pkg/binfmt/codesign.blood ↗</a></div>

```blood sig
pub fn binfmt.plan_adhoc(header: [u8], file_size: u64, identifier: str) -> AdhocSignPlan fails { CodeSignError }
```

Validates `header` (the full image, or a prefix starting at offset 0 that covers `mach_header_64`
and every load command) against `file_size` and computes the canonical ad-hoc signing plan for
`identifier`. Requires the existing `LC_CODE_SIGNATURE` to sit inside `__LINKEDIT` and past the
load commands, end flush with both `__LINKEDIT` and `file_size`, and follow every other
file-backed region; rejects violations or any `identifier` containing a NUL byte with
`CodeSignError.BadSignature`.

<div class="ref-item" id="binfmt-push_page_hashes"><a class="ref-name" href="#binfmt-push_page_hashes">binfmt.push_page_hashes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/codesign.blood#L594" target="_blank" rel="noopener" title="binfmt.push_page_hashes on GitHub">pkg/binfmt/codesign.blood ↗</a></div>

```blood sig
pub fn binfmt.push_page_hashes(mut cd: Vec<u8>, bytes: [u8])
```

Appends one SHA-256 digest per `CS_PAGE_BYTES` slice of `bytes` to `cd`. Streaming callers may
invoke this across consecutive chunks as long as every chunk before the final one has a length
divisible by `CS_PAGE_BYTES`.

<div class="ref-item" id="binfmt-push_sleb128"><a class="ref-name" href="#binfmt-push_sleb128">binfmt.push_sleb128</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/endian.blood#L230" target="_blank" rel="noopener" title="binfmt.push_sleb128 on GitHub">pkg/binfmt/endian.blood ↗</a></div>

```blood sig
pub fn binfmt.push_sleb128(mut out: Vec<u8>, v: i64)
```

Appends a signed LEB128 value.

<div class="ref-item" id="binfmt-push_uleb128"><a class="ref-name" href="#binfmt-push_uleb128">binfmt.push_uleb128</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/endian.blood#L206" target="_blank" rel="noopener" title="binfmt.push_uleb128 on GitHub">pkg/binfmt/endian.blood ↗</a></div>

```blood sig
pub fn binfmt.push_uleb128(mut out: Vec<u8>, v: u64)
```

Appends an unsigned LEB128 value.

<div class="ref-item" id="binfmt-push_zeros"><a class="ref-name" href="#binfmt-push_zeros">binfmt.push_zeros</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/endian.blood#L83" target="_blank" rel="noopener" title="binfmt.push_zeros on GitHub">pkg/binfmt/endian.blood ↗</a></div>

```blood sig
pub fn binfmt.push_zeros(mut out: Vec<u8>, count: u64)
```

Appends `count` zero bytes to `out`.

<div class="ref-item" id="binfmt-ranges_overlap"><a class="ref-name" href="#binfmt-ranges_overlap">binfmt.ranges_overlap</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/patch.blood#L158" target="_blank" rel="noopener" title="binfmt.ranges_overlap on GitHub">pkg/binfmt/patch.blood ↗</a></div>

```blood sig
pub fn binfmt.ranges_overlap(a: u64, a_len: u64, b: u64, b_len: u64) -> bool
```

Whether `[a, a + a_len)` shares a byte with `[b, b + b_len)`. An empty range shares nothing,
and a range whose end would wrap answers "overlap" so an untrusted offset can never fail open.

<div class="ref-item" id="binfmt-read_code_directory"><a class="ref-name" href="#binfmt-read_code_directory">binfmt.read_code_directory</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/codesign.blood#L388" target="_blank" rel="noopener" title="binfmt.read_code_directory on GitHub">pkg/binfmt/codesign.blood ↗</a></div>

```blood sig
pub fn binfmt.read_code_directory(bytes: [u8], parts: SignatureParts) -> CodeDirectoryRef fails { CodeDirectoryError }
```

Decodes the one ad-hoc SHA-256 4 KiB v0x20400 `CS_CodeDirectory` a SuperBlob may hold, using
the `CS_CD_MAGIC_OFF` layout table the encoder writes. Stays strict to 4 KiB v0x20400 for
the incremental patcher, and rejects non-zero slack bytes, overlapping offsets, non-zero
`spare2`/`spare3` or `teamOffset`, and unterminated identifiers.

<div class="ref-item" id="binfmt-read_cstr"><a class="ref-name" href="#binfmt-read_cstr">binfmt.read_cstr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/endian.blood#L70" target="_blank" rel="noopener" title="binfmt.read_cstr on GitHub">pkg/binfmt/endian.blood ↗</a></div>

```blood sig
pub fn binfmt.read_cstr(mut r: std.bytes.Reader, max: u64) -> Option<str>
```

Reads a NUL-terminated string within the next `max` bytes (including the terminator) and
advances past the terminator, or answers `None` without moving when no terminator is found
within `max` bytes.

<div class="ref-item" id="binfmt-read_phdr"><a class="ref-name" href="#binfmt-read_phdr">binfmt.read_phdr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/elf64.blood#L325" target="_blank" rel="noopener" title="binfmt.read_phdr on GitHub">pkg/binfmt/elf64.blood ↗</a></div>

```blood sig
pub fn binfmt.read_phdr(bytes: [u8], at: u64) -> Option<Phdr>
```

Reads one `Elf64_Phdr` at `at`.

<div class="ref-item" id="binfmt-read_shdr"><a class="ref-name" href="#binfmt-read_shdr">binfmt.read_shdr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/elf64.blood#L306" target="_blank" rel="noopener" title="binfmt.read_shdr on GitHub">pkg/binfmt/elf64.blood ↗</a></div>

```blood sig
pub fn binfmt.read_shdr(bytes: [u8], at: u64) -> Option<Shdr>
```

Reads one `Elf64_Shdr` at `at`.

<div class="ref-item" id="binfmt-read_sleb128"><a class="ref-name" href="#binfmt-read_sleb128">binfmt.read_sleb128</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/endian.blood#L190" target="_blank" rel="noopener" title="binfmt.read_sleb128 on GitHub">pkg/binfmt/endian.blood ↗</a></div>

```blood sig
pub fn binfmt.read_sleb128(mut r: std.bytes.Reader) -> Option<i64>
```

Reads a signed LEB128 value, refusing a truncated stream and a value outside 64-bit range:
the tenth byte carries bit 63 plus six sign bits, so only `0x00` and `0x7F` are in range.

<div class="ref-item" id="binfmt-read_uleb128"><a class="ref-name" href="#binfmt-read_uleb128">binfmt.read_uleb128</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/endian.blood#L155" target="_blank" rel="noopener" title="binfmt.read_uleb128 on GitHub">pkg/binfmt/endian.blood ↗</a></div>

```blood sig
pub fn binfmt.read_uleb128(mut r: std.bytes.Reader) -> Option<u64>
```

Reads an unsigned LEB128 value, refusing a truncated stream, a ninth continuation byte, and a
value that does not fit in 64 bits.

<div class="ref-item" id="binfmt-region_digest"><a class="ref-name" href="#binfmt-region_digest">binfmt.region_digest</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/patch.blood#L175" target="_blank" rel="noopener" title="binfmt.region_digest on GitHub">pkg/binfmt/patch.blood ↗</a></div>

```blood sig
pub fn binfmt.region_digest(bytes: [u8], at: u64, len: u64) -> [u8; 32]
```

The SHA-256 of `bytes[at .. at + len)`, or all zeros when the range is empty or outside.

<div class="ref-item" id="binfmt-reserve_zeros"><a class="ref-name" href="#binfmt-reserve_zeros">binfmt.reserve_zeros</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/endian.blood#L88" target="_blank" rel="noopener" title="binfmt.reserve_zeros on GitHub">pkg/binfmt/endian.blood ↗</a></div>

```blood sig
pub fn binfmt.reserve_zeros(mut out: Vec<u8>, count: u64) -> u64
```

Appends `count` zero bytes to `out` and answers the offset at which they start.

<div class="ref-item" id="binfmt-rva_to_offset"><a class="ref-name" href="#binfmt-rva_to_offset">binfmt.rva_to_offset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/pe.blood#L255" target="_blank" rel="noopener" title="binfmt.rva_to_offset on GitHub">pkg/binfmt/pe.blood ↗</a></div>

```blood sig
pub fn binfmt.rva_to_offset(file: view PeFile, rva: u32) -> Option<u64>
```

Translates an RVA to a file offset through the header area or the section that holds it,
answering `None` for an RVA in a section's virtual-only tail, outside every section, or whose
mapped byte lies past the image buffer.

<div class="ref-item" id="binfmt-scan_leaks"><a class="ref-name" href="#binfmt-scan_leaks">binfmt.scan_leaks</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/x86_isa_scan.blood#L788" target="_blank" rel="noopener" title="binfmt.scan_leaks on GitHub">pkg/binfmt/x86_isa_scan.blood ↗</a></div>

```blood sig
pub fn binfmt.scan_leaks(bytes: [u8], needles: [str]) -> Vec<LeakFind>
```

Finds every `needle` inside the printable strings of `bytes`.

<div class="ref-item" id="binfmt-scan_properties"><a class="ref-name" href="#binfmt-scan_properties">binfmt.scan_properties</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/elf64.blood#L972" target="_blank" rel="noopener" title="binfmt.scan_properties on GitHub">pkg/binfmt/elf64.blood ↗</a></div>

```blood sig
pub fn binfmt.scan_properties(desc: [u8]) -> Option<X86IsaNote>
```

Scans one property array for `GNU_PROPERTY_X86_ISA_1_NEEDED`.

<div class="ref-item" id="binfmt-scan_property_notes"><a class="ref-name" href="#binfmt-scan_property_notes">binfmt.scan_property_notes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/elf64.blood#L881" target="_blank" rel="noopener" title="binfmt.scan_property_notes on GitHub">pkg/binfmt/elf64.blood ↗</a></div>

```blood sig
pub fn binfmt.scan_property_notes(notes: [u8]) -> Option<X86IsaNote>
```

Scans one note blob for `NT_GNU_PROPERTY_TYPE_0` with `GNU_PROPERTY_X86_ISA_1_NEEDED`.

<div class="ref-item" id="binfmt-scan_x86_64"><a class="ref-name" href="#binfmt-scan_x86_64">binfmt.scan_x86_64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/x86_isa_scan.blood#L557" target="_blank" rel="noopener" title="binfmt.scan_x86_64 on GitHub">pkg/binfmt/x86_isa_scan.blood ↗</a></div>

```blood sig
pub fn binfmt.scan_x86_64(code: [u8]) -> IsaScan
```

Scans `code` instruction by instruction.

<div class="ref-item" id="binfmt-section_by_name"><a class="ref-name" href="#binfmt-section_by_name">binfmt.section_by_name</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L766" target="_blank" rel="noopener" title="binfmt.section_by_name on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub fn binfmt.section_by_name(file: Mach64File, segname: str, sectname: str) -> Option<Section64>
```

The first section whose `segname` and `sectname` both match.

<div class="ref-item" id="binfmt-section_bytes"><a class="ref-name" href="#binfmt-section_bytes">binfmt.section_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/elf64.blood#L376" target="_blank" rel="noopener" title="binfmt.section_bytes on GitHub">pkg/binfmt/elf64.blood ↗</a></div>

```blood sig
pub fn binfmt.section_bytes(bytes: [u8], file: Elf64File, index: u64) -> Option<[u8]>
```

The contents of section `index`, or `None` for out-of-range or `SHT_NOBITS` sections.

<div class="ref-item" id="binfmt-section_for_rva"><a class="ref-name" href="#binfmt-section_for_rva">binfmt.section_for_rva</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/pe.blood#L269" target="_blank" rel="noopener" title="binfmt.section_for_rva on GitHub">pkg/binfmt/pe.blood ↗</a></div>

```blood sig
pub fn binfmt.section_for_rva(file: view PeFile, rva: u32) -> Option<PeSection>
```

The section that holds `rva`.

<div class="ref-item" id="binfmt-section_name"><a class="ref-name" href="#binfmt-section_name">binfmt.section_name</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/elf64.blood#L332" target="_blank" rel="noopener" title="binfmt.section_name on GitHub">pkg/binfmt/elf64.blood ↗</a></div>

```blood sig
pub fn binfmt.section_name(bytes: [u8], file: Elf64File, index: u64) -> Option<str>
```

The name of section `index`, or `None` when its string table or name is out of bounds,
`SHT_NOBITS`, or not NUL-terminated.

<div class="ref-item" id="binfmt-segment_by_name"><a class="ref-name" href="#binfmt-segment_by_name">binfmt.segment_by_name</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L755" target="_blank" rel="noopener" title="binfmt.segment_by_name on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub fn binfmt.segment_by_name(file: Mach64File, name: str) -> Option<Segment64>
```

The first segment named `name` (`"__TEXT"`, `"__LINKEDIT"`).

<div class="ref-item" id="binfmt-sign_adhoc"><a class="ref-name" href="#binfmt-sign_adhoc">binfmt.sign_adhoc</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/codesign.blood#L619" target="_blank" rel="noopener" title="binfmt.sign_adhoc on GitHub">pkg/binfmt/codesign.blood ↗</a></div>

```blood sig
pub fn binfmt.sign_adhoc(move image: Vec<u8>, identifier: str) -> SignedImage fails { CodeSignError }
```

Signs `image` with a linker-signed ad-hoc signature (`CS_ADHOC | CS_LINKER_SIGNED`),
replacing any existing signature and answering the new image and its signature coordinates.

<div class="ref-item" id="binfmt-signature_parts"><a class="ref-name" href="#binfmt-signature_parts">binfmt.signature_parts</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/codesign.blood#L255" target="_blank" rel="noopener" title="binfmt.signature_parts on GitHub">pkg/binfmt/codesign.blood ↗</a></div>

```blood sig
pub fn binfmt.signature_parts(file: Mach64File) -> Option<SignatureParts>
```

The signing commands and ranges of an already-parsed image. The load-command walk happened
once in `parse_macho64_at`; this reads its result, so there is no second iterator to drift.

<div class="ref-item" id="binfmt-span"><a class="ref-name" href="#binfmt-span">binfmt.span</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/endian.blood#L53" target="_blank" rel="noopener" title="binfmt.span on GitHub">pkg/binfmt/endian.blood ↗</a></div>

```blood sig
pub fn binfmt.span(bytes: [u8], at: u64, len: u64) -> Option<[u8]>
```

Answers `bytes[at .. at + len]`, or `None` when the half-open span leaves the buffer. The
addition never overflows: `len` is compared against what remains first.

<div class="ref-item" id="binfmt-stabilize_image"><a class="ref-name" href="#binfmt-stabilize_image">binfmt.stabilize_image</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L1050" target="_blank" rel="noopener" title="binfmt.stabilize_image on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub fn binfmt.stabilize_image(image: Vec<u8>, file: Mach64File) -> Vec<u8>
```

Answers a copy of `image` with every `NoiseRange` zeroed, so two links compare equal.

<div class="ref-item" id="binfmt-strip_glibc"><a class="ref-name" href="#binfmt-strip_glibc">binfmt.strip_glibc</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/elf64.blood#L714" target="_blank" rel="noopener" title="binfmt.strip_glibc on GitHub">pkg/binfmt/elf64.blood ↗</a></div>

```blood sig
pub fn binfmt.strip_glibc(name: str) -> str
```

Strips a leading `GLIBC_` from `name`.

<div class="ref-item" id="binfmt-thin_macho"><a class="ref-name" href="#binfmt-thin_macho">binfmt.thin_macho</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/patch.blood#L733" target="_blank" rel="noopener" title="binfmt.thin_macho on GitHub">pkg/binfmt/patch.blood ↗</a></div>

```blood sig
pub fn binfmt.thin_macho(bytes: [u8]) -> Result<Mach64File, PatchError>
```

A thin Mach-O 64 image, refusing a universal container explicitly.

<div class="ref-item" id="binfmt-trim_ascii"><a class="ref-name" href="#binfmt-trim_ascii">binfmt.trim_ascii</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/elf64.blood#L1153" target="_blank" rel="noopener" title="binfmt.trim_ascii on GitHub">pkg/binfmt/elf64.blood ↗</a></div>

```blood sig
pub fn binfmt.trim_ascii(raw: [u8]) -> str
```

Trims surrounding spaces from a fixed-width archive name.

<div class="ref-item" id="binfmt-trim_trailing_slash"><a class="ref-name" href="#binfmt-trim_trailing_slash">binfmt.trim_trailing_slash</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/elf64.blood#L1172" target="_blank" rel="noopener" title="binfmt.trim_trailing_slash on GitHub">pkg/binfmt/elf64.blood ↗</a></div>

```blood sig
pub fn binfmt.trim_trailing_slash(name: str) -> str
```

Drops the single trailing `/` GNU writes after a short archive member name.

<div class="ref-item" id="binfmt-try_imported_dlls"><a class="ref-name" href="#binfmt-try_imported_dlls">binfmt.try_imported_dlls</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/pe.blood#L958" target="_blank" rel="noopener" title="binfmt.try_imported_dlls on GitHub">pkg/binfmt/pe.blood ↗</a></div>

```blood sig
pub fn binfmt.try_imported_dlls(bytes: [u8], file: view PeFile) -> Option<Vec<str>>
```

Every eager and delay-loaded DLL name in descriptor order, or `None` when the shared descriptor
cap or `PE_MAX_IMPORT_STRING_BYTES` DLL-name budget is exhausted, or when the eager or
delay-load directory is malformed, truncated, unmapped, unterminated, or non-RVA. Does not
decode thunk tables or function names; call `parse_imports` when eager import symbol names
are required.

<div class="ref-item" id="binfmt-u16_be"><a class="ref-name" href="#binfmt-u16_be">binfmt.u16_be</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/endian.blood#L14" target="_blank" rel="noopener" title="binfmt.u16_be on GitHub">pkg/binfmt/endian.blood ↗</a></div>

```blood sig
pub fn binfmt.u16_be(bytes: [u8], at: u64) -> Option<u16>
```

Reads a big-endian `u16` at `at`, or `None` when fewer than two bytes remain.

<div class="ref-item" id="binfmt-u16_le"><a class="ref-name" href="#binfmt-u16_le">binfmt.u16_le</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/endian.blood#L8" target="_blank" rel="noopener" title="binfmt.u16_le on GitHub">pkg/binfmt/endian.blood ↗</a></div>

```blood sig
pub fn binfmt.u16_le(bytes: [u8], at: u64) -> Option<u16>
```

Reads a little-endian `u16` at `at`, or `None` when fewer than two bytes remain.

<div class="ref-item" id="binfmt-u32_be"><a class="ref-name" href="#binfmt-u32_be">binfmt.u32_be</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/endian.blood#L26" target="_blank" rel="noopener" title="binfmt.u32_be on GitHub">pkg/binfmt/endian.blood ↗</a></div>

```blood sig
pub fn binfmt.u32_be(bytes: [u8], at: u64) -> Option<u32>
```

Reads a big-endian `u32` at `at`, or `None` when fewer than four bytes remain.

<div class="ref-item" id="binfmt-u32_le"><a class="ref-name" href="#binfmt-u32_le">binfmt.u32_le</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/endian.blood#L20" target="_blank" rel="noopener" title="binfmt.u32_le on GitHub">pkg/binfmt/endian.blood ↗</a></div>

```blood sig
pub fn binfmt.u32_le(bytes: [u8], at: u64) -> Option<u32>
```

Reads a little-endian `u32` at `at`, or `None` when fewer than four bytes remain.

<div class="ref-item" id="binfmt-u64_be"><a class="ref-name" href="#binfmt-u64_be">binfmt.u64_be</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/endian.blood#L38" target="_blank" rel="noopener" title="binfmt.u64_be on GitHub">pkg/binfmt/endian.blood ↗</a></div>

```blood sig
pub fn binfmt.u64_be(bytes: [u8], at: u64) -> Option<u64>
```

Reads a big-endian `u64` at `at`, or `None` when fewer than eight bytes remain.

<div class="ref-item" id="binfmt-u64_le"><a class="ref-name" href="#binfmt-u64_le">binfmt.u64_le</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/endian.blood#L32" target="_blank" rel="noopener" title="binfmt.u64_le on GitHub">pkg/binfmt/endian.blood ↗</a></div>

```blood sig
pub fn binfmt.u64_le(bytes: [u8], at: u64) -> Option<u64>
```

Reads a little-endian `u64` at `at`, or `None` when fewer than eight bytes remain.

<div class="ref-item" id="binfmt-uses_bmi_or_fma"><a class="ref-name" href="#binfmt-uses_bmi_or_fma">binfmt.uses_bmi_or_fma</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/x86_isa_scan.blood#L635" target="_blank" rel="noopener" title="binfmt.uses_bmi_or_fma on GitHub">pkg/binfmt/x86_isa_scan.blood ↗</a></div>

```blood sig
pub fn binfmt.uses_bmi_or_fma(scan: IsaScan) -> bool
```

Whether the text uses BMI1, BMI2, FMA, TZCNT or LZCNT.

<div class="ref-item" id="binfmt-uses_vex"><a class="ref-name" href="#binfmt-uses_vex">binfmt.uses_vex</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/x86_isa_scan.blood#L624" target="_blank" rel="noopener" title="binfmt.uses_vex on GitHub">pkg/binfmt/x86_isa_scan.blood ↗</a></div>

```blood sig
pub fn binfmt.uses_vex(scan: IsaScan) -> bool
```

Whether the text uses any VEX or EVEX encoding (AVX/AVX2/AVX-512).

<div class="ref-item" id="binfmt-vaddr_to_offset"><a class="ref-name" href="#binfmt-vaddr_to_offset">binfmt.vaddr_to_offset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/elf64.blood#L406" target="_blank" rel="noopener" title="binfmt.vaddr_to_offset on GitHub">pkg/binfmt/elf64.blood ↗</a></div>

```blood sig
pub fn binfmt.vaddr_to_offset(file: Elf64File, addr: u64) -> Option<u64>
```

Translates a virtual address to a file offset through the `PT_LOAD` segment that holds it.

<div class="ref-item" id="binfmt-validate_pe32_plus"><a class="ref-name" href="#binfmt-validate_pe32_plus">binfmt.validate_pe32_plus</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/pe.blood#L283" target="_blank" rel="noopener" title="binfmt.validate_pe32_plus on GitHub">pkg/binfmt/pe.blood ↗</a></div>

```blood sig
pub fn binfmt.validate_pe32_plus(bytes: [u8]) -> PeValidation
```

Validates the Windows gate: `MZ`, `PE\0\0`, PE32+ `0x020B`, and machine `0x8664` or `0xAA64`.

<div class="ref-item" id="binfmt-verify_adhoc"><a class="ref-name" href="#binfmt-verify_adhoc">binfmt.verify_adhoc</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/codesign.blood#L680" target="_blank" rel="noopener" title="binfmt.verify_adhoc on GitHub">pkg/binfmt/codesign.blood ↗</a></div>

```blood sig
pub fn binfmt.verify_adhoc(bytes: [u8]) -> VerifiedSignature fails { VerifyError }
```

Verifies a single-slot ad-hoc signature (v0x20400, or v0x20500 with zero `preEncryptOffset`;
4 KiB or 16 KiB SHA-256 pages) by recomputing every page hash. Requires `LC_CODE_SIGNATURE` to
be 16-byte aligned past the load commands and flush with the end of `__LINKEDIT`, all slack
bytes to be zero, `ident` to be NUL-terminated before `hash_offset`, and
`CS_EXECSEG_MAIN_BINARY` to be clear on `MH_DYLIB`.

<div class="ref-item" id="binfmt-x86_isa_needed"><a class="ref-name" href="#binfmt-x86_isa_needed">binfmt.x86_isa_needed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/elf64.blood#L840" target="_blank" rel="noopener" title="binfmt.x86_isa_needed on GitHub">pkg/binfmt/elf64.blood ↗</a></div>

```blood sig
pub fn binfmt.x86_isa_needed(bytes: [u8], file: Elf64File) -> Option<X86IsaNote>
```

The `GNU_PROPERTY_X86_ISA_1_NEEDED` bits in the image's `NT_GNU_PROPERTY_TYPE_0` note. Every
`PT_NOTE`/`PT_GNU_PROPERTY` segment and then every `SHT_NOTE` section is scanned, because an
image may carry several notes (build id, ABI tag, gold version) or multiple property entries;
all matching `GNU_PROPERTY_X86_ISA_1_NEEDED` bitmasks are OR-ed together.
`present = false` means no property note exists at all, never that the first note was another
kind; `None` means a note segment, section, header or property entry is out of bounds,
truncated, overflowing or exceeds the note scan bound.


## Constants

<div class="ref-item" id="binfmt-AR_HEADER_BYTES"><a class="ref-name" href="#binfmt-AR_HEADER_BYTES">binfmt.AR_HEADER_BYTES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/elf64.blood#L57" target="_blank" rel="noopener" title="binfmt.AR_HEADER_BYTES on GitHub">pkg/binfmt/elf64.blood ↗</a></div>

```blood sig
pub const binfmt.AR_HEADER_BYTES: u64
```

Byte length of one fixed-width `ar` member header.

<div class="ref-item" id="binfmt-AR_MAGIC_BYTES"><a class="ref-name" href="#binfmt-AR_MAGIC_BYTES">binfmt.AR_MAGIC_BYTES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/elf64.blood#L55" target="_blank" rel="noopener" title="binfmt.AR_MAGIC_BYTES on GitHub">pkg/binfmt/elf64.blood ↗</a></div>

```blood sig
pub const binfmt.AR_MAGIC_BYTES: u64
```

Byte length of the `!<arch>\n` and `!<thin>\n` archive magic headers.

<div class="ref-item" id="binfmt-AR_MAX_MEMBERS"><a class="ref-name" href="#binfmt-AR_MAX_MEMBERS">binfmt.AR_MAX_MEMBERS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/elf64.blood#L63" target="_blank" rel="noopener" title="binfmt.AR_MAX_MEMBERS on GitHub">pkg/binfmt/elf64.blood ↗</a></div>

```blood sig
pub const binfmt.AR_MAX_MEMBERS: u64
```

Maximum number of member headers accepted in one `ar` archive.

<div class="ref-item" id="binfmt-AR_MAX_NAME_BYTES"><a class="ref-name" href="#binfmt-AR_MAX_NAME_BYTES">binfmt.AR_MAX_NAME_BYTES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/elf64.blood#L59" target="_blank" rel="noopener" title="binfmt.AR_MAX_NAME_BYTES on GitHub">pkg/binfmt/elf64.blood ↗</a></div>

```blood sig
pub const binfmt.AR_MAX_NAME_BYTES: u64
```

Maximum decoded byte length of one `ar` member name accepted by `parse_ar`.

<div class="ref-item" id="binfmt-AR_MAX_TOTAL_NAME_BYTES"><a class="ref-name" href="#binfmt-AR_MAX_TOTAL_NAME_BYTES">binfmt.AR_MAX_TOTAL_NAME_BYTES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/elf64.blood#L61" target="_blank" rel="noopener" title="binfmt.AR_MAX_TOTAL_NAME_BYTES on GitHub">pkg/binfmt/elf64.blood ↗</a></div>

```blood sig
pub const binfmt.AR_MAX_TOTAL_NAME_BYTES: u64
```

Maximum combined decoded byte length of all member names in one `ar` archive.

<div class="ref-item" id="binfmt-CPU_TYPE_ARM64"><a class="ref-name" href="#binfmt-CPU_TYPE_ARM64">binfmt.CPU_TYPE_ARM64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L30" target="_blank" rel="noopener" title="binfmt.CPU_TYPE_ARM64 on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub const binfmt.CPU_TYPE_ARM64: u32
```

`CPU_TYPE_ARM64`.

<div class="ref-item" id="binfmt-CPU_TYPE_X86_64"><a class="ref-name" href="#binfmt-CPU_TYPE_X86_64">binfmt.CPU_TYPE_X86_64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L28" target="_blank" rel="noopener" title="binfmt.CPU_TYPE_X86_64 on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub const binfmt.CPU_TYPE_X86_64: u32
```

`CPU_TYPE_X86_64`.

<div class="ref-item" id="binfmt-CS_ADHOC"><a class="ref-name" href="#binfmt-CS_ADHOC">binfmt.CS_ADHOC</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/codesign.blood#L14" target="_blank" rel="noopener" title="binfmt.CS_ADHOC on GitHub">pkg/binfmt/codesign.blood ↗</a></div>

```blood sig
pub const binfmt.CS_ADHOC: u32
```

`CS_ADHOC`.

<div class="ref-item" id="binfmt-CS_CD_CODE_LIMIT_OFF"><a class="ref-name" href="#binfmt-CS_CD_CODE_LIMIT_OFF">binfmt.CS_CD_CODE_LIMIT_OFF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/codesign.blood#L63" target="_blank" rel="noopener" title="binfmt.CS_CD_CODE_LIMIT_OFF on GitHub">pkg/binfmt/codesign.blood ↗</a></div>

```blood sig
pub const binfmt.CS_CD_CODE_LIMIT_OFF: u64
```

<div class="ref-item" id="binfmt-CS_CD_CODE_LIMIT64_OFF"><a class="ref-name" href="#binfmt-CS_CD_CODE_LIMIT64_OFF">binfmt.CS_CD_CODE_LIMIT64_OFF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/codesign.blood#L72" target="_blank" rel="noopener" title="binfmt.CS_CD_CODE_LIMIT64_OFF on GitHub">pkg/binfmt/codesign.blood ↗</a></div>

```blood sig
pub const binfmt.CS_CD_CODE_LIMIT64_OFF: u64
```

<div class="ref-item" id="binfmt-CS_CD_EXEC_SEG_BASE_OFF"><a class="ref-name" href="#binfmt-CS_CD_EXEC_SEG_BASE_OFF">binfmt.CS_CD_EXEC_SEG_BASE_OFF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/codesign.blood#L73" target="_blank" rel="noopener" title="binfmt.CS_CD_EXEC_SEG_BASE_OFF on GitHub">pkg/binfmt/codesign.blood ↗</a></div>

```blood sig
pub const binfmt.CS_CD_EXEC_SEG_BASE_OFF: u64
```

<div class="ref-item" id="binfmt-CS_CD_EXEC_SEG_FLAGS_OFF"><a class="ref-name" href="#binfmt-CS_CD_EXEC_SEG_FLAGS_OFF">binfmt.CS_CD_EXEC_SEG_FLAGS_OFF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/codesign.blood#L75" target="_blank" rel="noopener" title="binfmt.CS_CD_EXEC_SEG_FLAGS_OFF on GitHub">pkg/binfmt/codesign.blood ↗</a></div>

```blood sig
pub const binfmt.CS_CD_EXEC_SEG_FLAGS_OFF: u64
```

<div class="ref-item" id="binfmt-CS_CD_EXEC_SEG_LIMIT_OFF"><a class="ref-name" href="#binfmt-CS_CD_EXEC_SEG_LIMIT_OFF">binfmt.CS_CD_EXEC_SEG_LIMIT_OFF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/codesign.blood#L74" target="_blank" rel="noopener" title="binfmt.CS_CD_EXEC_SEG_LIMIT_OFF on GitHub">pkg/binfmt/codesign.blood ↗</a></div>

```blood sig
pub const binfmt.CS_CD_EXEC_SEG_LIMIT_OFF: u64
```

<div class="ref-item" id="binfmt-CS_CD_FLAGS_OFF"><a class="ref-name" href="#binfmt-CS_CD_FLAGS_OFF">binfmt.CS_CD_FLAGS_OFF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/codesign.blood#L58" target="_blank" rel="noopener" title="binfmt.CS_CD_FLAGS_OFF on GitHub">pkg/binfmt/codesign.blood ↗</a></div>

```blood sig
pub const binfmt.CS_CD_FLAGS_OFF: u64
```

<div class="ref-item" id="binfmt-CS_CD_HASH_OFFSET_OFF"><a class="ref-name" href="#binfmt-CS_CD_HASH_OFFSET_OFF">binfmt.CS_CD_HASH_OFFSET_OFF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/codesign.blood#L59" target="_blank" rel="noopener" title="binfmt.CS_CD_HASH_OFFSET_OFF on GitHub">pkg/binfmt/codesign.blood ↗</a></div>

```blood sig
pub const binfmt.CS_CD_HASH_OFFSET_OFF: u64
```

<div class="ref-item" id="binfmt-CS_CD_HASH_SIZE_OFF"><a class="ref-name" href="#binfmt-CS_CD_HASH_SIZE_OFF">binfmt.CS_CD_HASH_SIZE_OFF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/codesign.blood#L64" target="_blank" rel="noopener" title="binfmt.CS_CD_HASH_SIZE_OFF on GitHub">pkg/binfmt/codesign.blood ↗</a></div>

```blood sig
pub const binfmt.CS_CD_HASH_SIZE_OFF: u64
```

<div class="ref-item" id="binfmt-CS_CD_HASH_TYPE_OFF"><a class="ref-name" href="#binfmt-CS_CD_HASH_TYPE_OFF">binfmt.CS_CD_HASH_TYPE_OFF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/codesign.blood#L65" target="_blank" rel="noopener" title="binfmt.CS_CD_HASH_TYPE_OFF on GitHub">pkg/binfmt/codesign.blood ↗</a></div>

```blood sig
pub const binfmt.CS_CD_HASH_TYPE_OFF: u64
```

<div class="ref-item" id="binfmt-CS_CD_HEADER_LEN"><a class="ref-name" href="#binfmt-CS_CD_HEADER_LEN">binfmt.CS_CD_HEADER_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/codesign.blood#L37" target="_blank" rel="noopener" title="binfmt.CS_CD_HEADER_LEN on GitHub">pkg/binfmt/codesign.blood ↗</a></div>

```blood sig
pub const binfmt.CS_CD_HEADER_LEN: u64
```

The fixed CodeDirectory v0x20400 header length.

<div class="ref-item" id="binfmt-CS_CD_HEADER_LEN_RUNTIME"><a class="ref-name" href="#binfmt-CS_CD_HEADER_LEN_RUNTIME">binfmt.CS_CD_HEADER_LEN_RUNTIME</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/codesign.blood#L39" target="_blank" rel="noopener" title="binfmt.CS_CD_HEADER_LEN_RUNTIME on GitHub">pkg/binfmt/codesign.blood ↗</a></div>

```blood sig
pub const binfmt.CS_CD_HEADER_LEN_RUNTIME: u64
```

The fixed CodeDirectory v0x20500 header length (`runtime` + `preEncryptOffset`).

<div class="ref-item" id="binfmt-CS_CD_IDENT_OFFSET_OFF"><a class="ref-name" href="#binfmt-CS_CD_IDENT_OFFSET_OFF">binfmt.CS_CD_IDENT_OFFSET_OFF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/codesign.blood#L60" target="_blank" rel="noopener" title="binfmt.CS_CD_IDENT_OFFSET_OFF on GitHub">pkg/binfmt/codesign.blood ↗</a></div>

```blood sig
pub const binfmt.CS_CD_IDENT_OFFSET_OFF: u64
```

<div class="ref-item" id="binfmt-CS_CD_LENGTH_OFF"><a class="ref-name" href="#binfmt-CS_CD_LENGTH_OFF">binfmt.CS_CD_LENGTH_OFF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/codesign.blood#L56" target="_blank" rel="noopener" title="binfmt.CS_CD_LENGTH_OFF on GitHub">pkg/binfmt/codesign.blood ↗</a></div>

```blood sig
pub const binfmt.CS_CD_LENGTH_OFF: u64
```

<div class="ref-item" id="binfmt-CS_CD_MAGIC_OFF"><a class="ref-name" href="#binfmt-CS_CD_MAGIC_OFF">binfmt.CS_CD_MAGIC_OFF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/codesign.blood#L55" target="_blank" rel="noopener" title="binfmt.CS_CD_MAGIC_OFF on GitHub">pkg/binfmt/codesign.blood ↗</a></div>

```blood sig
pub const binfmt.CS_CD_MAGIC_OFF: u64
```

<div class="ref-item" id="binfmt-CS_CD_N_CODE_SLOTS_OFF"><a class="ref-name" href="#binfmt-CS_CD_N_CODE_SLOTS_OFF">binfmt.CS_CD_N_CODE_SLOTS_OFF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/codesign.blood#L62" target="_blank" rel="noopener" title="binfmt.CS_CD_N_CODE_SLOTS_OFF on GitHub">pkg/binfmt/codesign.blood ↗</a></div>

```blood sig
pub const binfmt.CS_CD_N_CODE_SLOTS_OFF: u64
```

<div class="ref-item" id="binfmt-CS_CD_N_SPECIAL_SLOTS_OFF"><a class="ref-name" href="#binfmt-CS_CD_N_SPECIAL_SLOTS_OFF">binfmt.CS_CD_N_SPECIAL_SLOTS_OFF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/codesign.blood#L61" target="_blank" rel="noopener" title="binfmt.CS_CD_N_SPECIAL_SLOTS_OFF on GitHub">pkg/binfmt/codesign.blood ↗</a></div>

```blood sig
pub const binfmt.CS_CD_N_SPECIAL_SLOTS_OFF: u64
```

<div class="ref-item" id="binfmt-CS_CD_PAGE_SIZE_OFF"><a class="ref-name" href="#binfmt-CS_CD_PAGE_SIZE_OFF">binfmt.CS_CD_PAGE_SIZE_OFF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/codesign.blood#L67" target="_blank" rel="noopener" title="binfmt.CS_CD_PAGE_SIZE_OFF on GitHub">pkg/binfmt/codesign.blood ↗</a></div>

```blood sig
pub const binfmt.CS_CD_PAGE_SIZE_OFF: u64
```

<div class="ref-item" id="binfmt-CS_CD_PLATFORM_OFF"><a class="ref-name" href="#binfmt-CS_CD_PLATFORM_OFF">binfmt.CS_CD_PLATFORM_OFF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/codesign.blood#L66" target="_blank" rel="noopener" title="binfmt.CS_CD_PLATFORM_OFF on GitHub">pkg/binfmt/codesign.blood ↗</a></div>

```blood sig
pub const binfmt.CS_CD_PLATFORM_OFF: u64
```

<div class="ref-item" id="binfmt-CS_CD_PRE_ENCRYPT_OFFSET_OFF"><a class="ref-name" href="#binfmt-CS_CD_PRE_ENCRYPT_OFFSET_OFF">binfmt.CS_CD_PRE_ENCRYPT_OFFSET_OFF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/codesign.blood#L76" target="_blank" rel="noopener" title="binfmt.CS_CD_PRE_ENCRYPT_OFFSET_OFF on GitHub">pkg/binfmt/codesign.blood ↗</a></div>

```blood sig
pub const binfmt.CS_CD_PRE_ENCRYPT_OFFSET_OFF: u64
```

<div class="ref-item" id="binfmt-CS_CD_SCATTER_OFFSET_OFF"><a class="ref-name" href="#binfmt-CS_CD_SCATTER_OFFSET_OFF">binfmt.CS_CD_SCATTER_OFFSET_OFF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/codesign.blood#L69" target="_blank" rel="noopener" title="binfmt.CS_CD_SCATTER_OFFSET_OFF on GitHub">pkg/binfmt/codesign.blood ↗</a></div>

```blood sig
pub const binfmt.CS_CD_SCATTER_OFFSET_OFF: u64
```

<div class="ref-item" id="binfmt-CS_CD_SPARE2_OFF"><a class="ref-name" href="#binfmt-CS_CD_SPARE2_OFF">binfmt.CS_CD_SPARE2_OFF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/codesign.blood#L68" target="_blank" rel="noopener" title="binfmt.CS_CD_SPARE2_OFF on GitHub">pkg/binfmt/codesign.blood ↗</a></div>

```blood sig
pub const binfmt.CS_CD_SPARE2_OFF: u64
```

<div class="ref-item" id="binfmt-CS_CD_SPARE3_OFF"><a class="ref-name" href="#binfmt-CS_CD_SPARE3_OFF">binfmt.CS_CD_SPARE3_OFF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/codesign.blood#L71" target="_blank" rel="noopener" title="binfmt.CS_CD_SPARE3_OFF on GitHub">pkg/binfmt/codesign.blood ↗</a></div>

```blood sig
pub const binfmt.CS_CD_SPARE3_OFF: u64
```

<div class="ref-item" id="binfmt-CS_CD_TEAM_OFFSET_OFF"><a class="ref-name" href="#binfmt-CS_CD_TEAM_OFFSET_OFF">binfmt.CS_CD_TEAM_OFFSET_OFF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/codesign.blood#L70" target="_blank" rel="noopener" title="binfmt.CS_CD_TEAM_OFFSET_OFF on GitHub">pkg/binfmt/codesign.blood ↗</a></div>

```blood sig
pub const binfmt.CS_CD_TEAM_OFFSET_OFF: u64
```

<div class="ref-item" id="binfmt-CS_CD_VERSION_OFF"><a class="ref-name" href="#binfmt-CS_CD_VERSION_OFF">binfmt.CS_CD_VERSION_OFF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/codesign.blood#L57" target="_blank" rel="noopener" title="binfmt.CS_CD_VERSION_OFF on GitHub">pkg/binfmt/codesign.blood ↗</a></div>

```blood sig
pub const binfmt.CS_CD_VERSION_OFF: u64
```

<div class="ref-item" id="binfmt-CS_CD_VERSION_RUNTIME"><a class="ref-name" href="#binfmt-CS_CD_VERSION_RUNTIME">binfmt.CS_CD_VERSION_RUNTIME</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/codesign.blood#L22" target="_blank" rel="noopener" title="binfmt.CS_CD_VERSION_RUNTIME on GitHub">pkg/binfmt/codesign.blood ↗</a></div>

```blood sig
pub const binfmt.CS_CD_VERSION_RUNTIME: u32
```

`CS_SUPPORTSRUNTIME` CodeDirectory version (adds `runtime` and `preEncryptOffset`).

<div class="ref-item" id="binfmt-CS_CODEDIRECTORY_MAGIC"><a class="ref-name" href="#binfmt-CS_CODEDIRECTORY_MAGIC">binfmt.CS_CODEDIRECTORY_MAGIC</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/codesign.blood#L12" target="_blank" rel="noopener" title="binfmt.CS_CODEDIRECTORY_MAGIC on GitHub">pkg/binfmt/codesign.blood ↗</a></div>

```blood sig
pub const binfmt.CS_CODEDIRECTORY_MAGIC: u32
```

`CSMAGIC_CODEDIRECTORY`.

<div class="ref-item" id="binfmt-CS_CODEDIRECTORY_VERSION"><a class="ref-name" href="#binfmt-CS_CODEDIRECTORY_VERSION">binfmt.CS_CODEDIRECTORY_VERSION</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/codesign.blood#L20" target="_blank" rel="noopener" title="binfmt.CS_CODEDIRECTORY_VERSION on GitHub">pkg/binfmt/codesign.blood ↗</a></div>

```blood sig
pub const binfmt.CS_CODEDIRECTORY_VERSION: u32
```

The CodeDirectory version this writer emits.

<div class="ref-item" id="binfmt-CS_EXECSEG_MAIN_BINARY"><a class="ref-name" href="#binfmt-CS_EXECSEG_MAIN_BINARY">binfmt.CS_EXECSEG_MAIN_BINARY</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/codesign.blood#L26" target="_blank" rel="noopener" title="binfmt.CS_EXECSEG_MAIN_BINARY on GitHub">pkg/binfmt/codesign.blood ↗</a></div>

```blood sig
pub const binfmt.CS_EXECSEG_MAIN_BINARY: u64
```

`CS_EXECSEG_MAIN_BINARY`.

<div class="ref-item" id="binfmt-CS_HASH_SIZE"><a class="ref-name" href="#binfmt-CS_HASH_SIZE">binfmt.CS_HASH_SIZE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/codesign.blood#L35" target="_blank" rel="noopener" title="binfmt.CS_HASH_SIZE on GitHub">pkg/binfmt/codesign.blood ↗</a></div>

```blood sig
pub const binfmt.CS_HASH_SIZE: u8
```

The SHA-256 digest width in bytes.

<div class="ref-item" id="binfmt-CS_HASHTYPE_SHA256"><a class="ref-name" href="#binfmt-CS_HASHTYPE_SHA256">binfmt.CS_HASHTYPE_SHA256</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/codesign.blood#L18" target="_blank" rel="noopener" title="binfmt.CS_HASHTYPE_SHA256 on GitHub">pkg/binfmt/codesign.blood ↗</a></div>

```blood sig
pub const binfmt.CS_HASHTYPE_SHA256: u8
```

`CS_HASHTYPE_SHA256`.

<div class="ref-item" id="binfmt-CS_LINKEDIT_VM_ALIGN"><a class="ref-name" href="#binfmt-CS_LINKEDIT_VM_ALIGN">binfmt.CS_LINKEDIT_VM_ALIGN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/codesign.blood#L45" target="_blank" rel="noopener" title="binfmt.CS_LINKEDIT_VM_ALIGN on GitHub">pkg/binfmt/codesign.blood ↗</a></div>

```blood sig
pub const binfmt.CS_LINKEDIT_VM_ALIGN: u64
```

Alignment used when rounding `__LINKEDIT.vmsize` up for an embedded signature (16 KiB).

<div class="ref-item" id="binfmt-CS_LINKER_SIGNED"><a class="ref-name" href="#binfmt-CS_LINKER_SIGNED">binfmt.CS_LINKER_SIGNED</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/codesign.blood#L16" target="_blank" rel="noopener" title="binfmt.CS_LINKER_SIGNED on GitHub">pkg/binfmt/codesign.blood ↗</a></div>

```blood sig
pub const binfmt.CS_LINKER_SIGNED: u32
```

`CS_LINKER_SIGNED`: marks a linker-produced ad-hoc signature so Apple `strip` re-signs it.

<div class="ref-item" id="binfmt-CS_PAGE_BYTES"><a class="ref-name" href="#binfmt-CS_PAGE_BYTES">binfmt.CS_PAGE_BYTES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/codesign.blood#L33" target="_blank" rel="noopener" title="binfmt.CS_PAGE_BYTES on GitHub">pkg/binfmt/codesign.blood ↗</a></div>

```blood sig
pub const binfmt.CS_PAGE_BYTES: u64
```

The page size in bytes; every page hash covers exactly this many bytes (the last page may be
shorter). Derived from the exponent the directory stores, so the two cannot disagree.

<div class="ref-item" id="binfmt-CS_PAGE_SHIFT"><a class="ref-name" href="#binfmt-CS_PAGE_SHIFT">binfmt.CS_PAGE_SHIFT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/codesign.blood#L28" target="_blank" rel="noopener" title="binfmt.CS_PAGE_SHIFT on GitHub">pkg/binfmt/codesign.blood ↗</a></div>

```blood sig
pub const binfmt.CS_PAGE_SHIFT: u8
```

The page size exponent Apple uses (2^12 = 4 KiB).

<div class="ref-item" id="binfmt-CS_PAGE_SHIFT_16K"><a class="ref-name" href="#binfmt-CS_PAGE_SHIFT_16K">binfmt.CS_PAGE_SHIFT_16K</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/codesign.blood#L30" target="_blank" rel="noopener" title="binfmt.CS_PAGE_SHIFT_16K on GitHub">pkg/binfmt/codesign.blood ↗</a></div>

```blood sig
pub const binfmt.CS_PAGE_SHIFT_16K: u8
```

The 16 KiB page size exponent (`2^14`) Apple uses on larger-page images.

<div class="ref-item" id="binfmt-CS_SB_COUNT_OFF"><a class="ref-name" href="#binfmt-CS_SB_COUNT_OFF">binfmt.CS_SB_COUNT_OFF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/codesign.blood#L52" target="_blank" rel="noopener" title="binfmt.CS_SB_COUNT_OFF on GitHub">pkg/binfmt/codesign.blood ↗</a></div>

```blood sig
pub const binfmt.CS_SB_COUNT_OFF: u64
```

<div class="ref-item" id="binfmt-CS_SB_INDEX_OFFSET_OFF"><a class="ref-name" href="#binfmt-CS_SB_INDEX_OFFSET_OFF">binfmt.CS_SB_INDEX_OFFSET_OFF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/codesign.blood#L54" target="_blank" rel="noopener" title="binfmt.CS_SB_INDEX_OFFSET_OFF on GitHub">pkg/binfmt/codesign.blood ↗</a></div>

```blood sig
pub const binfmt.CS_SB_INDEX_OFFSET_OFF: u64
```

<div class="ref-item" id="binfmt-CS_SB_INDEX_TYPE_OFF"><a class="ref-name" href="#binfmt-CS_SB_INDEX_TYPE_OFF">binfmt.CS_SB_INDEX_TYPE_OFF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/codesign.blood#L53" target="_blank" rel="noopener" title="binfmt.CS_SB_INDEX_TYPE_OFF on GitHub">pkg/binfmt/codesign.blood ↗</a></div>

```blood sig
pub const binfmt.CS_SB_INDEX_TYPE_OFF: u64
```

<div class="ref-item" id="binfmt-CS_SB_LENGTH_OFF"><a class="ref-name" href="#binfmt-CS_SB_LENGTH_OFF">binfmt.CS_SB_LENGTH_OFF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/codesign.blood#L51" target="_blank" rel="noopener" title="binfmt.CS_SB_LENGTH_OFF on GitHub">pkg/binfmt/codesign.blood ↗</a></div>

```blood sig
pub const binfmt.CS_SB_LENGTH_OFF: u64
```

<div class="ref-item" id="binfmt-CS_SB_MAGIC_OFF"><a class="ref-name" href="#binfmt-CS_SB_MAGIC_OFF">binfmt.CS_SB_MAGIC_OFF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/codesign.blood#L50" target="_blank" rel="noopener" title="binfmt.CS_SB_MAGIC_OFF on GitHub">pkg/binfmt/codesign.blood ↗</a></div>

```blood sig
pub const binfmt.CS_SB_MAGIC_OFF: u64
```

<div class="ref-item" id="binfmt-CS_SIGNATURE_ALIGN"><a class="ref-name" href="#binfmt-CS_SIGNATURE_ALIGN">binfmt.CS_SIGNATURE_ALIGN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/codesign.blood#L43" target="_blank" rel="noopener" title="binfmt.CS_SIGNATURE_ALIGN on GitHub">pkg/binfmt/codesign.blood ↗</a></div>

```blood sig
pub const binfmt.CS_SIGNATURE_ALIGN: u64
```

Required file-offset alignment of an embedded `LC_CODE_SIGNATURE` blob in bytes.

<div class="ref-item" id="binfmt-CS_SLOT_CODEDIRECTORY"><a class="ref-name" href="#binfmt-CS_SLOT_CODEDIRECTORY">binfmt.CS_SLOT_CODEDIRECTORY</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/codesign.blood#L24" target="_blank" rel="noopener" title="binfmt.CS_SLOT_CODEDIRECTORY on GitHub">pkg/binfmt/codesign.blood ↗</a></div>

```blood sig
pub const binfmt.CS_SLOT_CODEDIRECTORY: u32
```

`CSSLOT_CODEDIRECTORY`.

<div class="ref-item" id="binfmt-CS_SUPERBLOB_HEADER_LEN"><a class="ref-name" href="#binfmt-CS_SUPERBLOB_HEADER_LEN">binfmt.CS_SUPERBLOB_HEADER_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/codesign.blood#L41" target="_blank" rel="noopener" title="binfmt.CS_SUPERBLOB_HEADER_LEN on GitHub">pkg/binfmt/codesign.blood ↗</a></div>

```blood sig
pub const binfmt.CS_SUPERBLOB_HEADER_LEN: u64
```

The SuperBlob header (12 bytes) plus one index entry (8 bytes).

<div class="ref-item" id="binfmt-CS_SUPERBLOB_MAGIC"><a class="ref-name" href="#binfmt-CS_SUPERBLOB_MAGIC">binfmt.CS_SUPERBLOB_MAGIC</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/codesign.blood#L10" target="_blank" rel="noopener" title="binfmt.CS_SUPERBLOB_MAGIC on GitHub">pkg/binfmt/codesign.blood ↗</a></div>

```blood sig
pub const binfmt.CS_SUPERBLOB_MAGIC: u32
```

`CSMAGIC_EMBEDDED_SIGNATURE`.

<div class="ref-item" id="binfmt-DT_NEEDED"><a class="ref-name" href="#binfmt-DT_NEEDED">binfmt.DT_NEEDED</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/elf64.blood#L43" target="_blank" rel="noopener" title="binfmt.DT_NEEDED on GitHub">pkg/binfmt/elf64.blood ↗</a></div>

```blood sig
pub const binfmt.DT_NEEDED: i64
```

`DT_NEEDED`: a needed shared object name (a string-table offset).

<div class="ref-item" id="binfmt-DT_RELR"><a class="ref-name" href="#binfmt-DT_RELR">binfmt.DT_RELR</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/elf64.blood#L67" target="_blank" rel="noopener" title="binfmt.DT_RELR on GitHub">pkg/binfmt/elf64.blood ↗</a></div>

```blood sig
pub const binfmt.DT_RELR: i64
```

`DT_RELR`: the packed relative relocation table's virtual address.

<div class="ref-item" id="binfmt-DT_RELRSZ"><a class="ref-name" href="#binfmt-DT_RELRSZ">binfmt.DT_RELRSZ</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/elf64.blood#L65" target="_blank" rel="noopener" title="binfmt.DT_RELRSZ on GitHub">pkg/binfmt/elf64.blood ↗</a></div>

```blood sig
pub const binfmt.DT_RELRSZ: i64
```

`DT_RELRSZ`: the size in bytes of the `DT_RELR` table.

<div class="ref-item" id="binfmt-DT_SONAME"><a class="ref-name" href="#binfmt-DT_SONAME">binfmt.DT_SONAME</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/elf64.blood#L49" target="_blank" rel="noopener" title="binfmt.DT_SONAME on GitHub">pkg/binfmt/elf64.blood ↗</a></div>

```blood sig
pub const binfmt.DT_SONAME: i64
```

`DT_SONAME`: the shared object's name (a string-table offset).

<div class="ref-item" id="binfmt-DT_STRSZ"><a class="ref-name" href="#binfmt-DT_STRSZ">binfmt.DT_STRSZ</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/elf64.blood#L47" target="_blank" rel="noopener" title="binfmt.DT_STRSZ on GitHub">pkg/binfmt/elf64.blood ↗</a></div>

```blood sig
pub const binfmt.DT_STRSZ: i64
```

`DT_STRSZ`: the size in bytes of the dynamic string table.

<div class="ref-item" id="binfmt-DT_STRTAB"><a class="ref-name" href="#binfmt-DT_STRTAB">binfmt.DT_STRTAB</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/elf64.blood#L45" target="_blank" rel="noopener" title="binfmt.DT_STRTAB on GitHub">pkg/binfmt/elf64.blood ↗</a></div>

```blood sig
pub const binfmt.DT_STRTAB: i64
```

`DT_STRTAB`: the dynamic string table's virtual address.

<div class="ref-item" id="binfmt-DW_LNE_END_SEQUENCE"><a class="ref-name" href="#binfmt-DW_LNE_END_SEQUENCE">binfmt.DW_LNE_END_SEQUENCE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/dwarf_line.blood#L30" target="_blank" rel="noopener" title="binfmt.DW_LNE_END_SEQUENCE on GitHub">pkg/binfmt/dwarf_line.blood ↗</a></div>

```blood sig
pub const binfmt.DW_LNE_END_SEQUENCE: u8
```

Ends a sequence: appends its closing row and resets the registers.

<div class="ref-item" id="binfmt-DW_LNE_SET_ADDRESS"><a class="ref-name" href="#binfmt-DW_LNE_SET_ADDRESS">binfmt.DW_LNE_SET_ADDRESS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/dwarf_line.blood#L32" target="_blank" rel="noopener" title="binfmt.DW_LNE_SET_ADDRESS on GitHub">pkg/binfmt/dwarf_line.blood ↗</a></div>

```blood sig
pub const binfmt.DW_LNE_SET_ADDRESS: u8
```

Sets the address register to a relocated target address.

<div class="ref-item" id="binfmt-DW_LNS_ADVANCE_LINE"><a class="ref-name" href="#binfmt-DW_LNS_ADVANCE_LINE">binfmt.DW_LNS_ADVANCE_LINE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/dwarf_line.blood#L17" target="_blank" rel="noopener" title="binfmt.DW_LNS_ADVANCE_LINE on GitHub">pkg/binfmt/dwarf_line.blood ↗</a></div>

```blood sig
pub const binfmt.DW_LNS_ADVANCE_LINE: u8
```

Advances the line by an SLEB128 delta.

<div class="ref-item" id="binfmt-DW_LNS_ADVANCE_PC"><a class="ref-name" href="#binfmt-DW_LNS_ADVANCE_PC">binfmt.DW_LNS_ADVANCE_PC</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/dwarf_line.blood#L15" target="_blank" rel="noopener" title="binfmt.DW_LNS_ADVANCE_PC on GitHub">pkg/binfmt/dwarf_line.blood ↗</a></div>

```blood sig
pub const binfmt.DW_LNS_ADVANCE_PC: u8
```

Advances the address by a ULEB128 count of instructions.

<div class="ref-item" id="binfmt-DW_LNS_CONST_ADD_PC"><a class="ref-name" href="#binfmt-DW_LNS_CONST_ADD_PC">binfmt.DW_LNS_CONST_ADD_PC</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/dwarf_line.blood#L25" target="_blank" rel="noopener" title="binfmt.DW_LNS_CONST_ADD_PC on GitHub">pkg/binfmt/dwarf_line.blood ↗</a></div>

```blood sig
pub const binfmt.DW_LNS_CONST_ADD_PC: u8
```

Advances the address by what special opcode 255 would, appending no row.

<div class="ref-item" id="binfmt-DW_LNS_COPY"><a class="ref-name" href="#binfmt-DW_LNS_COPY">binfmt.DW_LNS_COPY</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/dwarf_line.blood#L13" target="_blank" rel="noopener" title="binfmt.DW_LNS_COPY on GitHub">pkg/binfmt/dwarf_line.blood ↗</a></div>

```blood sig
pub const binfmt.DW_LNS_COPY: u8
```

Appends a row from the registers.

<div class="ref-item" id="binfmt-DW_LNS_EXTENDED"><a class="ref-name" href="#binfmt-DW_LNS_EXTENDED">binfmt.DW_LNS_EXTENDED</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/dwarf_line.blood#L11" target="_blank" rel="noopener" title="binfmt.DW_LNS_EXTENDED on GitHub">pkg/binfmt/dwarf_line.blood ↗</a></div>

```blood sig
pub const binfmt.DW_LNS_EXTENDED: u8
```

The first byte of an extended opcode, which carries its own length.

<div class="ref-item" id="binfmt-DW_LNS_FIXED_ADVANCE_PC"><a class="ref-name" href="#binfmt-DW_LNS_FIXED_ADVANCE_PC">binfmt.DW_LNS_FIXED_ADVANCE_PC</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/dwarf_line.blood#L27" target="_blank" rel="noopener" title="binfmt.DW_LNS_FIXED_ADVANCE_PC on GitHub">pkg/binfmt/dwarf_line.blood ↗</a></div>

```blood sig
pub const binfmt.DW_LNS_FIXED_ADVANCE_PC: u8
```

Advances the address by one unscaled little-endian `u16`.

<div class="ref-item" id="binfmt-DW_LNS_NEGATE_STMT"><a class="ref-name" href="#binfmt-DW_LNS_NEGATE_STMT">binfmt.DW_LNS_NEGATE_STMT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/dwarf_line.blood#L23" target="_blank" rel="noopener" title="binfmt.DW_LNS_NEGATE_STMT on GitHub">pkg/binfmt/dwarf_line.blood ↗</a></div>

```blood sig
pub const binfmt.DW_LNS_NEGATE_STMT: u8
```

Flips the `is_stmt` register.

<div class="ref-item" id="binfmt-DW_LNS_SET_COLUMN"><a class="ref-name" href="#binfmt-DW_LNS_SET_COLUMN">binfmt.DW_LNS_SET_COLUMN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/dwarf_line.blood#L21" target="_blank" rel="noopener" title="binfmt.DW_LNS_SET_COLUMN on GitHub">pkg/binfmt/dwarf_line.blood ↗</a></div>

```blood sig
pub const binfmt.DW_LNS_SET_COLUMN: u8
```

Sets the column register to a ULEB128 value.

<div class="ref-item" id="binfmt-DW_LNS_SET_FILE"><a class="ref-name" href="#binfmt-DW_LNS_SET_FILE">binfmt.DW_LNS_SET_FILE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/dwarf_line.blood#L19" target="_blank" rel="noopener" title="binfmt.DW_LNS_SET_FILE on GitHub">pkg/binfmt/dwarf_line.blood ↗</a></div>

```blood sig
pub const binfmt.DW_LNS_SET_FILE: u8
```

Sets the file register to a ULEB128 index.

<div class="ref-item" id="binfmt-DYLD_INFO_EXPORT_OFF"><a class="ref-name" href="#binfmt-DYLD_INFO_EXPORT_OFF">binfmt.DYLD_INFO_EXPORT_OFF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L117" target="_blank" rel="noopener" title="binfmt.DYLD_INFO_EXPORT_OFF on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub const binfmt.DYLD_INFO_EXPORT_OFF: u64
```

<div class="ref-item" id="binfmt-DYLD_INFO_EXPORT_SIZE_OFF"><a class="ref-name" href="#binfmt-DYLD_INFO_EXPORT_SIZE_OFF">binfmt.DYLD_INFO_EXPORT_SIZE_OFF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L118" target="_blank" rel="noopener" title="binfmt.DYLD_INFO_EXPORT_SIZE_OFF on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub const binfmt.DYLD_INFO_EXPORT_SIZE_OFF: u64
```

<div class="ref-item" id="binfmt-DYLD_INFO_LEN"><a class="ref-name" href="#binfmt-DYLD_INFO_LEN">binfmt.DYLD_INFO_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L116" target="_blank" rel="noopener" title="binfmt.DYLD_INFO_LEN on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub const binfmt.DYLD_INFO_LEN: u64
```

The fixed `dyld_info_command` size and export-trie field offsets.

<div class="ref-item" id="binfmt-ELF_CLASS64"><a class="ref-name" href="#binfmt-ELF_CLASS64">binfmt.ELF_CLASS64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/elf64.blood#L11" target="_blank" rel="noopener" title="binfmt.ELF_CLASS64 on GitHub">pkg/binfmt/elf64.blood ↗</a></div>

```blood sig
pub const binfmt.ELF_CLASS64: u8
```

`ELFCLASS64`.

<div class="ref-item" id="binfmt-ELF_DATA_2LSB"><a class="ref-name" href="#binfmt-ELF_DATA_2LSB">binfmt.ELF_DATA_2LSB</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/elf64.blood#L13" target="_blank" rel="noopener" title="binfmt.ELF_DATA_2LSB on GitHub">pkg/binfmt/elf64.blood ↗</a></div>

```blood sig
pub const binfmt.ELF_DATA_2LSB: u8
```

`ELFDATA2LSB`.

<div class="ref-item" id="binfmt-ELF_MAGIC"><a class="ref-name" href="#binfmt-ELF_MAGIC">binfmt.ELF_MAGIC</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/elf64.blood#L9" target="_blank" rel="noopener" title="binfmt.ELF_MAGIC on GitHub">pkg/binfmt/elf64.blood ↗</a></div>

```blood sig
pub const binfmt.ELF_MAGIC: u32
```

`\x7fELF`.

<div class="ref-item" id="binfmt-ELF_VERSION_CURRENT"><a class="ref-name" href="#binfmt-ELF_VERSION_CURRENT">binfmt.ELF_VERSION_CURRENT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/elf64.blood#L15" target="_blank" rel="noopener" title="binfmt.ELF_VERSION_CURRENT on GitHub">pkg/binfmt/elf64.blood ↗</a></div>

```blood sig
pub const binfmt.ELF_VERSION_CURRENT: u8
```

`EV_CURRENT`.

<div class="ref-item" id="binfmt-ELF64_EHDR_LEN"><a class="ref-name" href="#binfmt-ELF64_EHDR_LEN">binfmt.ELF64_EHDR_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/patch.blood#L17" target="_blank" rel="noopener" title="binfmt.ELF64_EHDR_LEN on GitHub">pkg/binfmt/patch.blood ↗</a></div>

```blood sig
pub const binfmt.ELF64_EHDR_LEN: u64
```

The fixed 64-byte `Elf64_Ehdr` no patch window may touch.

<div class="ref-item" id="binfmt-EM_AARCH64"><a class="ref-name" href="#binfmt-EM_AARCH64">binfmt.EM_AARCH64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/elf64.blood#L27" target="_blank" rel="noopener" title="binfmt.EM_AARCH64 on GitHub">pkg/binfmt/elf64.blood ↗</a></div>

```blood sig
pub const binfmt.EM_AARCH64: u16
```

`EM_AARCH64`.

<div class="ref-item" id="binfmt-EM_X86_64"><a class="ref-name" href="#binfmt-EM_X86_64">binfmt.EM_X86_64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/elf64.blood#L25" target="_blank" rel="noopener" title="binfmt.EM_X86_64 on GitHub">pkg/binfmt/elf64.blood ↗</a></div>

```blood sig
pub const binfmt.EM_X86_64: u16
```

`EM_X86_64`.

<div class="ref-item" id="binfmt-ET_DYN"><a class="ref-name" href="#binfmt-ET_DYN">binfmt.ET_DYN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/elf64.blood#L22" target="_blank" rel="noopener" title="binfmt.ET_DYN on GitHub">pkg/binfmt/elf64.blood ↗</a></div>

```blood sig
pub const binfmt.ET_DYN: u16
```

`ET_DYN`: a position-independent executable or shared object.

<div class="ref-item" id="binfmt-ET_EXEC"><a class="ref-name" href="#binfmt-ET_EXEC">binfmt.ET_EXEC</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/elf64.blood#L20" target="_blank" rel="noopener" title="binfmt.ET_EXEC on GitHub">pkg/binfmt/elf64.blood ↗</a></div>

```blood sig
pub const binfmt.ET_EXEC: u16
```

`ET_EXEC`: a fixed-address executable.

<div class="ref-item" id="binfmt-ET_REL"><a class="ref-name" href="#binfmt-ET_REL">binfmt.ET_REL</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/elf64.blood#L18" target="_blank" rel="noopener" title="binfmt.ET_REL on GitHub">pkg/binfmt/elf64.blood ↗</a></div>

```blood sig
pub const binfmt.ET_REL: u16
```

`ET_REL`: a relocatable object file.

<div class="ref-item" id="binfmt-FAT_CIGAM"><a class="ref-name" href="#binfmt-FAT_CIGAM">binfmt.FAT_CIGAM</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L16" target="_blank" rel="noopener" title="binfmt.FAT_CIGAM on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub const binfmt.FAT_CIGAM: u32
```

`FAT_CIGAM`: the same universal header as `FAT_MAGIC`, stored in the other byte order.

<div class="ref-item" id="binfmt-FAT_CIGAM_64"><a class="ref-name" href="#binfmt-FAT_CIGAM_64">binfmt.FAT_CIGAM_64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L18" target="_blank" rel="noopener" title="binfmt.FAT_CIGAM_64 on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub const binfmt.FAT_CIGAM_64: u32
```

`FAT_CIGAM_64`: the same universal header as `FAT_MAGIC_64`, stored in the other byte order.

<div class="ref-item" id="binfmt-FAT_MAGIC"><a class="ref-name" href="#binfmt-FAT_MAGIC">binfmt.FAT_MAGIC</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L12" target="_blank" rel="noopener" title="binfmt.FAT_MAGIC on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub const binfmt.FAT_MAGIC: u32
```

`FAT_MAGIC` as read big-endian (`ca fe ba be` on disk).

<div class="ref-item" id="binfmt-FAT_MAGIC_64"><a class="ref-name" href="#binfmt-FAT_MAGIC_64">binfmt.FAT_MAGIC_64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L14" target="_blank" rel="noopener" title="binfmt.FAT_MAGIC_64 on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub const binfmt.FAT_MAGIC_64: u32
```

`FAT_MAGIC_64` as read big-endian.

<div class="ref-item" id="binfmt-GNU_PROPERTY_X86_ISA_1_NEEDED"><a class="ref-name" href="#binfmt-GNU_PROPERTY_X86_ISA_1_NEEDED">binfmt.GNU_PROPERTY_X86_ISA_1_NEEDED</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/elf64.blood#L92" target="_blank" rel="noopener" title="binfmt.GNU_PROPERTY_X86_ISA_1_NEEDED on GitHub">pkg/binfmt/elf64.blood ↗</a></div>

```blood sig
pub const binfmt.GNU_PROPERTY_X86_ISA_1_NEEDED: u32
```

`GNU_PROPERTY_X86_ISA_1_NEEDED`.

<div class="ref-item" id="binfmt-LC_BUILD_VERSION"><a class="ref-name" href="#binfmt-LC_BUILD_VERSION">binfmt.LC_BUILD_VERSION</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L65" target="_blank" rel="noopener" title="binfmt.LC_BUILD_VERSION on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub const binfmt.LC_BUILD_VERSION: u32
```

`LC_BUILD_VERSION`.

<div class="ref-item" id="binfmt-LC_CMD_OFF"><a class="ref-name" href="#binfmt-LC_CMD_OFF">binfmt.LC_CMD_OFF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L85" target="_blank" rel="noopener" title="binfmt.LC_CMD_OFF on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub const binfmt.LC_CMD_OFF: u64
```

Every `load_command` begins with its `cmd` and `cmdsize`.

<div class="ref-item" id="binfmt-LC_CMDSIZE_OFF"><a class="ref-name" href="#binfmt-LC_CMDSIZE_OFF">binfmt.LC_CMDSIZE_OFF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L86" target="_blank" rel="noopener" title="binfmt.LC_CMDSIZE_OFF on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub const binfmt.LC_CMDSIZE_OFF: u64
```

<div class="ref-item" id="binfmt-LC_CODE_SIGNATURE"><a class="ref-name" href="#binfmt-LC_CODE_SIGNATURE">binfmt.LC_CODE_SIGNATURE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L57" target="_blank" rel="noopener" title="binfmt.LC_CODE_SIGNATURE on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub const binfmt.LC_CODE_SIGNATURE: u32
```

`LC_CODE_SIGNATURE`.

<div class="ref-item" id="binfmt-LC_DYLD_CHAINED_FIXUPS"><a class="ref-name" href="#binfmt-LC_DYLD_CHAINED_FIXUPS">binfmt.LC_DYLD_CHAINED_FIXUPS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L69" target="_blank" rel="noopener" title="binfmt.LC_DYLD_CHAINED_FIXUPS on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub const binfmt.LC_DYLD_CHAINED_FIXUPS: u32
```

`LC_DYLD_CHAINED_FIXUPS` (`LC_REQ_DYLD | 0x34`).

<div class="ref-item" id="binfmt-LC_DYLD_EXPORTS_TRIE"><a class="ref-name" href="#binfmt-LC_DYLD_EXPORTS_TRIE">binfmt.LC_DYLD_EXPORTS_TRIE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L67" target="_blank" rel="noopener" title="binfmt.LC_DYLD_EXPORTS_TRIE on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub const binfmt.LC_DYLD_EXPORTS_TRIE: u32
```

`LC_DYLD_EXPORTS_TRIE` (`LC_REQ_DYLD | 0x33`).

<div class="ref-item" id="binfmt-LC_DYLD_INFO"><a class="ref-name" href="#binfmt-LC_DYLD_INFO">binfmt.LC_DYLD_INFO</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L59" target="_blank" rel="noopener" title="binfmt.LC_DYLD_INFO on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub const binfmt.LC_DYLD_INFO: u32
```

`LC_DYLD_INFO`.

<div class="ref-item" id="binfmt-LC_DYLD_INFO_ONLY"><a class="ref-name" href="#binfmt-LC_DYLD_INFO_ONLY">binfmt.LC_DYLD_INFO_ONLY</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L61" target="_blank" rel="noopener" title="binfmt.LC_DYLD_INFO_ONLY on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub const binfmt.LC_DYLD_INFO_ONLY: u32
```

`LC_DYLD_INFO_ONLY` (`LC_REQ_DYLD | 0x22`).

<div class="ref-item" id="binfmt-LC_DYSYMTAB"><a class="ref-name" href="#binfmt-LC_DYSYMTAB">binfmt.LC_DYSYMTAB</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L37" target="_blank" rel="noopener" title="binfmt.LC_DYSYMTAB on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub const binfmt.LC_DYSYMTAB: u32
```

`LC_DYSYMTAB`.

<div class="ref-item" id="binfmt-LC_ID_DYLIB"><a class="ref-name" href="#binfmt-LC_ID_DYLIB">binfmt.LC_ID_DYLIB</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L41" target="_blank" rel="noopener" title="binfmt.LC_ID_DYLIB on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub const binfmt.LC_ID_DYLIB: u32
```

`LC_ID_DYLIB`.

<div class="ref-item" id="binfmt-LC_LOAD_DYLIB"><a class="ref-name" href="#binfmt-LC_LOAD_DYLIB">binfmt.LC_LOAD_DYLIB</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L39" target="_blank" rel="noopener" title="binfmt.LC_LOAD_DYLIB on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub const binfmt.LC_LOAD_DYLIB: u32
```

`LC_LOAD_DYLIB`.

<div class="ref-item" id="binfmt-LC_LOAD_UPWARD_DYLIB"><a class="ref-name" href="#binfmt-LC_LOAD_UPWARD_DYLIB">binfmt.LC_LOAD_UPWARD_DYLIB</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L51" target="_blank" rel="noopener" title="binfmt.LC_LOAD_UPWARD_DYLIB on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub const binfmt.LC_LOAD_UPWARD_DYLIB: u32
```

`LC_LOAD_UPWARD_DYLIB` (`LC_REQ_DYLD | 0x23`).

<div class="ref-item" id="binfmt-LC_LOAD_WEAK_DYLIB"><a class="ref-name" href="#binfmt-LC_LOAD_WEAK_DYLIB">binfmt.LC_LOAD_WEAK_DYLIB</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L47" target="_blank" rel="noopener" title="binfmt.LC_LOAD_WEAK_DYLIB on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub const binfmt.LC_LOAD_WEAK_DYLIB: u32
```

`LC_LOAD_WEAK_DYLIB` (`LC_REQ_DYLD | 0x18`).

<div class="ref-item" id="binfmt-LC_MAIN"><a class="ref-name" href="#binfmt-LC_MAIN">binfmt.LC_MAIN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L63" target="_blank" rel="noopener" title="binfmt.LC_MAIN on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub const binfmt.LC_MAIN: u32
```

`LC_MAIN` (`LC_REQ_DYLD | 0x28`).

<div class="ref-item" id="binfmt-LC_PAYLOAD_OFF"><a class="ref-name" href="#binfmt-LC_PAYLOAD_OFF">binfmt.LC_PAYLOAD_OFF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L88" target="_blank" rel="noopener" title="binfmt.LC_PAYLOAD_OFF on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub const binfmt.LC_PAYLOAD_OFF: u64
```

A `load_command`'s payload begins after its 8-byte header.

<div class="ref-item" id="binfmt-LC_REEXPORT_DYLIB"><a class="ref-name" href="#binfmt-LC_REEXPORT_DYLIB">binfmt.LC_REEXPORT_DYLIB</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L49" target="_blank" rel="noopener" title="binfmt.LC_REEXPORT_DYLIB on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub const binfmt.LC_REEXPORT_DYLIB: u32
```

`LC_REEXPORT_DYLIB` (`LC_REQ_DYLD | 0x1F`).

<div class="ref-item" id="binfmt-LC_SEGMENT_64"><a class="ref-name" href="#binfmt-LC_SEGMENT_64">binfmt.LC_SEGMENT_64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L33" target="_blank" rel="noopener" title="binfmt.LC_SEGMENT_64 on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub const binfmt.LC_SEGMENT_64: u32
```

`LC_SEGMENT_64`.

<div class="ref-item" id="binfmt-LC_SUB_LIBRARY"><a class="ref-name" href="#binfmt-LC_SUB_LIBRARY">binfmt.LC_SUB_LIBRARY</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L45" target="_blank" rel="noopener" title="binfmt.LC_SUB_LIBRARY on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub const binfmt.LC_SUB_LIBRARY: u32
```

`LC_SUB_LIBRARY` (`sub_library_command`).

<div class="ref-item" id="binfmt-LC_SUB_UMBRELLA"><a class="ref-name" href="#binfmt-LC_SUB_UMBRELLA">binfmt.LC_SUB_UMBRELLA</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L43" target="_blank" rel="noopener" title="binfmt.LC_SUB_UMBRELLA on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub const binfmt.LC_SUB_UMBRELLA: u32
```

`LC_SUB_UMBRELLA` (`sub_umbrella_command`).

<div class="ref-item" id="binfmt-LC_SYMTAB"><a class="ref-name" href="#binfmt-LC_SYMTAB">binfmt.LC_SYMTAB</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L35" target="_blank" rel="noopener" title="binfmt.LC_SYMTAB on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub const binfmt.LC_SYMTAB: u32
```

`LC_SYMTAB`.

<div class="ref-item" id="binfmt-LC_UUID"><a class="ref-name" href="#binfmt-LC_UUID">binfmt.LC_UUID</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L55" target="_blank" rel="noopener" title="binfmt.LC_UUID on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub const binfmt.LC_UUID: u32
```

`LC_UUID`.

<div class="ref-item" id="binfmt-LINE_NAME_MAX"><a class="ref-name" href="#binfmt-LINE_NAME_MAX">binfmt.LINE_NAME_MAX</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/dwarf_line.blood#L37" target="_blank" rel="noopener" title="binfmt.LINE_NAME_MAX on GitHub">pkg/binfmt/dwarf_line.blood ↗</a></div>

```blood sig
pub const binfmt.LINE_NAME_MAX: u64
```

The longest directory or file name a header entry may carry.

<div class="ref-item" id="binfmt-LINKEDIT_DATA_DATAOFF_OFF"><a class="ref-name" href="#binfmt-LINKEDIT_DATA_DATAOFF_OFF">binfmt.LINKEDIT_DATA_DATAOFF_OFF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L113" target="_blank" rel="noopener" title="binfmt.LINKEDIT_DATA_DATAOFF_OFF on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub const binfmt.LINKEDIT_DATA_DATAOFF_OFF: u64
```

`linkedit_data_command` (`LC_CODE_SIGNATURE`, `LC_DYLD_EXPORTS_TRIE`,
`LC_DYLD_CHAINED_FIXUPS`) fields.

<div class="ref-item" id="binfmt-LINKEDIT_DATA_DATASIZE_OFF"><a class="ref-name" href="#binfmt-LINKEDIT_DATA_DATASIZE_OFF">binfmt.LINKEDIT_DATA_DATASIZE_OFF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L114" target="_blank" rel="noopener" title="binfmt.LINKEDIT_DATA_DATASIZE_OFF on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub const binfmt.LINKEDIT_DATA_DATASIZE_OFF: u64
```

<div class="ref-item" id="binfmt-MACH_HEADER_LEN"><a class="ref-name" href="#binfmt-MACH_HEADER_LEN">binfmt.MACH_HEADER_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L77" target="_blank" rel="noopener" title="binfmt.MACH_HEADER_LEN on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub const binfmt.MACH_HEADER_LEN: u64
```

The fixed 32-byte `mach_header_64`.

<div class="ref-item" id="binfmt-MH_DYLIB"><a class="ref-name" href="#binfmt-MH_DYLIB">binfmt.MH_DYLIB</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L25" target="_blank" rel="noopener" title="binfmt.MH_DYLIB on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub const binfmt.MH_DYLIB: u32
```

`MH_DYLIB`: a dynamic library.

<div class="ref-item" id="binfmt-MH_EXECUTE"><a class="ref-name" href="#binfmt-MH_EXECUTE">binfmt.MH_EXECUTE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L23" target="_blank" rel="noopener" title="binfmt.MH_EXECUTE on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub const binfmt.MH_EXECUTE: u32
```

`MH_EXECUTE`: an executable.

<div class="ref-item" id="binfmt-MH_FILETYPE_OFF"><a class="ref-name" href="#binfmt-MH_FILETYPE_OFF">binfmt.MH_FILETYPE_OFF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L79" target="_blank" rel="noopener" title="binfmt.MH_FILETYPE_OFF on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub const binfmt.MH_FILETYPE_OFF: u64
```

`filetype` in the header.

<div class="ref-item" id="binfmt-MH_MAGIC_64"><a class="ref-name" href="#binfmt-MH_MAGIC_64">binfmt.MH_MAGIC_64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L10" target="_blank" rel="noopener" title="binfmt.MH_MAGIC_64 on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub const binfmt.MH_MAGIC_64: u32
```

`MH_MAGIC_64` as a little-endian word (`cf fa ed fe` on disk).

<div class="ref-item" id="binfmt-MH_NCMDS_OFF"><a class="ref-name" href="#binfmt-MH_NCMDS_OFF">binfmt.MH_NCMDS_OFF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L81" target="_blank" rel="noopener" title="binfmt.MH_NCMDS_OFF on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub const binfmt.MH_NCMDS_OFF: u64
```

`ncmds` in the header.

<div class="ref-item" id="binfmt-MH_OBJECT"><a class="ref-name" href="#binfmt-MH_OBJECT">binfmt.MH_OBJECT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L21" target="_blank" rel="noopener" title="binfmt.MH_OBJECT on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub const binfmt.MH_OBJECT: u32
```

`MH_OBJECT`: a relocatable object.

<div class="ref-item" id="binfmt-MH_SIZEOFCMDS_OFF"><a class="ref-name" href="#binfmt-MH_SIZEOFCMDS_OFF">binfmt.MH_SIZEOFCMDS_OFF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L83" target="_blank" rel="noopener" title="binfmt.MH_SIZEOFCMDS_OFF on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub const binfmt.MH_SIZEOFCMDS_OFF: u64
```

`sizeofcmds` in the header.

<div class="ref-item" id="binfmt-N_ABS"><a class="ref-name" href="#binfmt-N_ABS">binfmt.N_ABS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L129" target="_blank" rel="noopener" title="binfmt.N_ABS on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub const binfmt.N_ABS: u8
```

<div class="ref-item" id="binfmt-N_EXT"><a class="ref-name" href="#binfmt-N_EXT">binfmt.N_EXT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L124" target="_blank" rel="noopener" title="binfmt.N_EXT on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub const binfmt.N_EXT: u8
```

`nlist_64.n_type` bitmasks and type tags (`<mach-o/nlist.h>`).

<div class="ref-item" id="binfmt-N_INDR"><a class="ref-name" href="#binfmt-N_INDR">binfmt.N_INDR</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L130" target="_blank" rel="noopener" title="binfmt.N_INDR on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub const binfmt.N_INDR: u8
```

<div class="ref-item" id="binfmt-N_PBUD"><a class="ref-name" href="#binfmt-N_PBUD">binfmt.N_PBUD</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L131" target="_blank" rel="noopener" title="binfmt.N_PBUD on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub const binfmt.N_PBUD: u8
```

<div class="ref-item" id="binfmt-N_PEXT"><a class="ref-name" href="#binfmt-N_PEXT">binfmt.N_PEXT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L126" target="_blank" rel="noopener" title="binfmt.N_PEXT on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub const binfmt.N_PEXT: u8
```

<div class="ref-item" id="binfmt-N_SECT"><a class="ref-name" href="#binfmt-N_SECT">binfmt.N_SECT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L132" target="_blank" rel="noopener" title="binfmt.N_SECT on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub const binfmt.N_SECT: u8
```

<div class="ref-item" id="binfmt-N_STAB"><a class="ref-name" href="#binfmt-N_STAB">binfmt.N_STAB</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L127" target="_blank" rel="noopener" title="binfmt.N_STAB on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub const binfmt.N_STAB: u8
```

<div class="ref-item" id="binfmt-N_TYPE"><a class="ref-name" href="#binfmt-N_TYPE">binfmt.N_TYPE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L125" target="_blank" rel="noopener" title="binfmt.N_TYPE on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub const binfmt.N_TYPE: u8
```

<div class="ref-item" id="binfmt-N_UNDF"><a class="ref-name" href="#binfmt-N_UNDF">binfmt.N_UNDF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L128" target="_blank" rel="noopener" title="binfmt.N_UNDF on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub const binfmt.N_UNDF: u8
```

<div class="ref-item" id="binfmt-NLIST64_LEN"><a class="ref-name" href="#binfmt-NLIST64_LEN">binfmt.NLIST64_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L120" target="_blank" rel="noopener" title="binfmt.NLIST64_LEN on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub const binfmt.NLIST64_LEN: u64
```

The fixed `nlist_64` symbol-table entry size and field offsets.

<div class="ref-item" id="binfmt-NLIST64_STRX_OFF"><a class="ref-name" href="#binfmt-NLIST64_STRX_OFF">binfmt.NLIST64_STRX_OFF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L121" target="_blank" rel="noopener" title="binfmt.NLIST64_STRX_OFF on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub const binfmt.NLIST64_STRX_OFF: u64
```

<div class="ref-item" id="binfmt-NLIST64_TYPE_OFF"><a class="ref-name" href="#binfmt-NLIST64_TYPE_OFF">binfmt.NLIST64_TYPE_OFF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L122" target="_blank" rel="noopener" title="binfmt.NLIST64_TYPE_OFF on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub const binfmt.NLIST64_TYPE_OFF: u64
```

<div class="ref-item" id="binfmt-NT_GNU_PROPERTY_TYPE_0"><a class="ref-name" href="#binfmt-NT_GNU_PROPERTY_TYPE_0">binfmt.NT_GNU_PROPERTY_TYPE_0</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/elf64.blood#L90" target="_blank" rel="noopener" title="binfmt.NT_GNU_PROPERTY_TYPE_0 on GitHub">pkg/binfmt/elf64.blood ↗</a></div>

```blood sig
pub const binfmt.NT_GNU_PROPERTY_TYPE_0: u32
```

`NT_GNU_PROPERTY_TYPE_0`.

<div class="ref-item" id="binfmt-PATCH_PAGE_BYTES"><a class="ref-name" href="#binfmt-PATCH_PAGE_BYTES">binfmt.PATCH_PAGE_BYTES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/patch.blood#L25" target="_blank" rel="noopener" title="binfmt.PATCH_PAGE_BYTES on GitHub">pkg/binfmt/patch.blood ↗</a></div>

```blood sig
pub const binfmt.PATCH_PAGE_BYTES: u64
```

The 4 KiB page a `CodeDirectory` hashes, in bytes: the same page size the directory stores.

<div class="ref-item" id="binfmt-PE_DIR_EXPORT"><a class="ref-name" href="#binfmt-PE_DIR_EXPORT">binfmt.PE_DIR_EXPORT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/pe.blood#L23" target="_blank" rel="noopener" title="binfmt.PE_DIR_EXPORT on GitHub">pkg/binfmt/pe.blood ↗</a></div>

```blood sig
pub const binfmt.PE_DIR_EXPORT: u64
```

`IMAGE_DIRECTORY_ENTRY_EXPORT`.

<div class="ref-item" id="binfmt-PE_DIR_IMPORT"><a class="ref-name" href="#binfmt-PE_DIR_IMPORT">binfmt.PE_DIR_IMPORT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/pe.blood#L25" target="_blank" rel="noopener" title="binfmt.PE_DIR_IMPORT on GitHub">pkg/binfmt/pe.blood ↗</a></div>

```blood sig
pub const binfmt.PE_DIR_IMPORT: u64
```

`IMAGE_DIRECTORY_ENTRY_IMPORT`.

<div class="ref-item" id="binfmt-PE_DOS_MAGIC"><a class="ref-name" href="#binfmt-PE_DOS_MAGIC">binfmt.PE_DOS_MAGIC</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/pe.blood#L9" target="_blank" rel="noopener" title="binfmt.PE_DOS_MAGIC on GitHub">pkg/binfmt/pe.blood ↗</a></div>

```blood sig
pub const binfmt.PE_DOS_MAGIC: u16
```

`MZ` as a little-endian word.

<div class="ref-item" id="binfmt-PE_MACHINE_AMD64"><a class="ref-name" href="#binfmt-PE_MACHINE_AMD64">binfmt.PE_MACHINE_AMD64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/pe.blood#L18" target="_blank" rel="noopener" title="binfmt.PE_MACHINE_AMD64 on GitHub">pkg/binfmt/pe.blood ↗</a></div>

```blood sig
pub const binfmt.PE_MACHINE_AMD64: u16
```

COFF `Machine` for x86-64.

<div class="ref-item" id="binfmt-PE_MACHINE_ARM64"><a class="ref-name" href="#binfmt-PE_MACHINE_ARM64">binfmt.PE_MACHINE_ARM64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/pe.blood#L20" target="_blank" rel="noopener" title="binfmt.PE_MACHINE_ARM64 on GitHub">pkg/binfmt/pe.blood ↗</a></div>

```blood sig
pub const binfmt.PE_MACHINE_ARM64: u16
```

COFF `Machine` for ARM64.

<div class="ref-item" id="binfmt-PE_SCN_MEM_EXECUTE"><a class="ref-name" href="#binfmt-PE_SCN_MEM_EXECUTE">binfmt.PE_SCN_MEM_EXECUTE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/pe.blood#L28" target="_blank" rel="noopener" title="binfmt.PE_SCN_MEM_EXECUTE on GitHub">pkg/binfmt/pe.blood ↗</a></div>

```blood sig
pub const binfmt.PE_SCN_MEM_EXECUTE: u32
```

`IMAGE_SCN_MEM_EXECUTE`.

<div class="ref-item" id="binfmt-PE_SCN_MEM_READ"><a class="ref-name" href="#binfmt-PE_SCN_MEM_READ">binfmt.PE_SCN_MEM_READ</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/pe.blood#L30" target="_blank" rel="noopener" title="binfmt.PE_SCN_MEM_READ on GitHub">pkg/binfmt/pe.blood ↗</a></div>

```blood sig
pub const binfmt.PE_SCN_MEM_READ: u32
```

`IMAGE_SCN_MEM_READ`.

<div class="ref-item" id="binfmt-PE_SIGNATURE"><a class="ref-name" href="#binfmt-PE_SIGNATURE">binfmt.PE_SIGNATURE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/pe.blood#L11" target="_blank" rel="noopener" title="binfmt.PE_SIGNATURE on GitHub">pkg/binfmt/pe.blood ↗</a></div>

```blood sig
pub const binfmt.PE_SIGNATURE: u32
```

`PE\0\0` as a little-endian word.

<div class="ref-item" id="binfmt-PE32_MAGIC"><a class="ref-name" href="#binfmt-PE32_MAGIC">binfmt.PE32_MAGIC</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/pe.blood#L13" target="_blank" rel="noopener" title="binfmt.PE32_MAGIC on GitHub">pkg/binfmt/pe.blood ↗</a></div>

```blood sig
pub const binfmt.PE32_MAGIC: u16
```

PE32 optional-header magic.

<div class="ref-item" id="binfmt-PE32_PLUS_MAGIC"><a class="ref-name" href="#binfmt-PE32_PLUS_MAGIC">binfmt.PE32_PLUS_MAGIC</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/pe.blood#L15" target="_blank" rel="noopener" title="binfmt.PE32_PLUS_MAGIC on GitHub">pkg/binfmt/pe.blood ↗</a></div>

```blood sig
pub const binfmt.PE32_PLUS_MAGIC: u16
```

PE32+ optional-header magic.

<div class="ref-item" id="binfmt-PF_X"><a class="ref-name" href="#binfmt-PF_X">binfmt.PF_X</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/patch.blood#L15" target="_blank" rel="noopener" title="binfmt.PF_X on GitHub">pkg/binfmt/patch.blood ↗</a></div>

```blood sig
pub const binfmt.PF_X: u32
```

`PF_X`: the program header segment is executable.

<div class="ref-item" id="binfmt-PLATFORM_IOSSIMULATOR"><a class="ref-name" href="#binfmt-PLATFORM_IOSSIMULATOR">binfmt.PLATFORM_IOSSIMULATOR</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L74" target="_blank" rel="noopener" title="binfmt.PLATFORM_IOSSIMULATOR on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub const binfmt.PLATFORM_IOSSIMULATOR: u32
```

`PLATFORM_IOSSIMULATOR`.

<div class="ref-item" id="binfmt-PLATFORM_MACOS"><a class="ref-name" href="#binfmt-PLATFORM_MACOS">binfmt.PLATFORM_MACOS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L72" target="_blank" rel="noopener" title="binfmt.PLATFORM_MACOS on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub const binfmt.PLATFORM_MACOS: u32
```

`PLATFORM_MACOS`.

<div class="ref-item" id="binfmt-PT_DYNAMIC"><a class="ref-name" href="#binfmt-PT_DYNAMIC">binfmt.PT_DYNAMIC</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/elf64.blood#L34" target="_blank" rel="noopener" title="binfmt.PT_DYNAMIC on GitHub">pkg/binfmt/elf64.blood ↗</a></div>

```blood sig
pub const binfmt.PT_DYNAMIC: u32
```

`PT_DYNAMIC`: the dynamic linking table.

<div class="ref-item" id="binfmt-PT_GNU_PROPERTY"><a class="ref-name" href="#binfmt-PT_GNU_PROPERTY">binfmt.PT_GNU_PROPERTY</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/elf64.blood#L40" target="_blank" rel="noopener" title="binfmt.PT_GNU_PROPERTY on GitHub">pkg/binfmt/elf64.blood ↗</a></div>

```blood sig
pub const binfmt.PT_GNU_PROPERTY: u32
```

`PT_GNU_PROPERTY`: the GNU property note segment.

<div class="ref-item" id="binfmt-PT_INTERP"><a class="ref-name" href="#binfmt-PT_INTERP">binfmt.PT_INTERP</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/elf64.blood#L36" target="_blank" rel="noopener" title="binfmt.PT_INTERP on GitHub">pkg/binfmt/elf64.blood ↗</a></div>

```blood sig
pub const binfmt.PT_INTERP: u32
```

`PT_INTERP`: the program interpreter path.

<div class="ref-item" id="binfmt-PT_LOAD"><a class="ref-name" href="#binfmt-PT_LOAD">binfmt.PT_LOAD</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/elf64.blood#L32" target="_blank" rel="noopener" title="binfmt.PT_LOAD on GitHub">pkg/binfmt/elf64.blood ↗</a></div>

```blood sig
pub const binfmt.PT_LOAD: u32
```

`PT_LOAD`: a loadable segment.

<div class="ref-item" id="binfmt-PT_NOTE"><a class="ref-name" href="#binfmt-PT_NOTE">binfmt.PT_NOTE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/elf64.blood#L38" target="_blank" rel="noopener" title="binfmt.PT_NOTE on GitHub">pkg/binfmt/elf64.blood ↗</a></div>

```blood sig
pub const binfmt.PT_NOTE: u32
```

`PT_NOTE`: an ELF note segment.

<div class="ref-item" id="binfmt-SECTION64_ADDR_OFF"><a class="ref-name" href="#binfmt-SECTION64_ADDR_OFF">binfmt.SECTION64_ADDR_OFF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L102" target="_blank" rel="noopener" title="binfmt.SECTION64_ADDR_OFF on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub const binfmt.SECTION64_ADDR_OFF: u64
```

<div class="ref-item" id="binfmt-SECTION64_ALIGN_OFF"><a class="ref-name" href="#binfmt-SECTION64_ALIGN_OFF">binfmt.SECTION64_ALIGN_OFF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L105" target="_blank" rel="noopener" title="binfmt.SECTION64_ALIGN_OFF on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub const binfmt.SECTION64_ALIGN_OFF: u64
```

<div class="ref-item" id="binfmt-SECTION64_FLAGS_OFF"><a class="ref-name" href="#binfmt-SECTION64_FLAGS_OFF">binfmt.SECTION64_FLAGS_OFF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L108" target="_blank" rel="noopener" title="binfmt.SECTION64_FLAGS_OFF on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub const binfmt.SECTION64_FLAGS_OFF: u64
```

<div class="ref-item" id="binfmt-SECTION64_LEN"><a class="ref-name" href="#binfmt-SECTION64_LEN">binfmt.SECTION64_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L110" target="_blank" rel="noopener" title="binfmt.SECTION64_LEN on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub const binfmt.SECTION64_LEN: u64
```

The fixed `section_64` size.

<div class="ref-item" id="binfmt-SECTION64_NRELOC_OFF"><a class="ref-name" href="#binfmt-SECTION64_NRELOC_OFF">binfmt.SECTION64_NRELOC_OFF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L107" target="_blank" rel="noopener" title="binfmt.SECTION64_NRELOC_OFF on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub const binfmt.SECTION64_NRELOC_OFF: u64
```

<div class="ref-item" id="binfmt-SECTION64_OFFSET_OFF"><a class="ref-name" href="#binfmt-SECTION64_OFFSET_OFF">binfmt.SECTION64_OFFSET_OFF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L104" target="_blank" rel="noopener" title="binfmt.SECTION64_OFFSET_OFF on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub const binfmt.SECTION64_OFFSET_OFF: u64
```

<div class="ref-item" id="binfmt-SECTION64_RELOFF_OFF"><a class="ref-name" href="#binfmt-SECTION64_RELOFF_OFF">binfmt.SECTION64_RELOFF_OFF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L106" target="_blank" rel="noopener" title="binfmt.SECTION64_RELOFF_OFF on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub const binfmt.SECTION64_RELOFF_OFF: u64
```

<div class="ref-item" id="binfmt-SECTION64_SECTNAME_OFF"><a class="ref-name" href="#binfmt-SECTION64_SECTNAME_OFF">binfmt.SECTION64_SECTNAME_OFF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L100" target="_blank" rel="noopener" title="binfmt.SECTION64_SECTNAME_OFF on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub const binfmt.SECTION64_SECTNAME_OFF: u64
```

`section_64` fields, as offsets from the section.

<div class="ref-item" id="binfmt-SECTION64_SEGNAME_OFF"><a class="ref-name" href="#binfmt-SECTION64_SEGNAME_OFF">binfmt.SECTION64_SEGNAME_OFF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L101" target="_blank" rel="noopener" title="binfmt.SECTION64_SEGNAME_OFF on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub const binfmt.SECTION64_SEGNAME_OFF: u64
```

<div class="ref-item" id="binfmt-SECTION64_SIZE_OFF"><a class="ref-name" href="#binfmt-SECTION64_SIZE_OFF">binfmt.SECTION64_SIZE_OFF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L103" target="_blank" rel="noopener" title="binfmt.SECTION64_SIZE_OFF on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub const binfmt.SECTION64_SIZE_OFF: u64
```

<div class="ref-item" id="binfmt-SEGMENT64_FILEOFF_OFF"><a class="ref-name" href="#binfmt-SEGMENT64_FILEOFF_OFF">binfmt.SEGMENT64_FILEOFF_OFF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L93" target="_blank" rel="noopener" title="binfmt.SEGMENT64_FILEOFF_OFF on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub const binfmt.SEGMENT64_FILEOFF_OFF: u64
```

<div class="ref-item" id="binfmt-SEGMENT64_FILESIZE_OFF"><a class="ref-name" href="#binfmt-SEGMENT64_FILESIZE_OFF">binfmt.SEGMENT64_FILESIZE_OFF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L94" target="_blank" rel="noopener" title="binfmt.SEGMENT64_FILESIZE_OFF on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub const binfmt.SEGMENT64_FILESIZE_OFF: u64
```

<div class="ref-item" id="binfmt-SEGMENT64_FLAGS_OFF"><a class="ref-name" href="#binfmt-SEGMENT64_FLAGS_OFF">binfmt.SEGMENT64_FLAGS_OFF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L98" target="_blank" rel="noopener" title="binfmt.SEGMENT64_FLAGS_OFF on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub const binfmt.SEGMENT64_FLAGS_OFF: u64
```

<div class="ref-item" id="binfmt-SEGMENT64_INITPROT_OFF"><a class="ref-name" href="#binfmt-SEGMENT64_INITPROT_OFF">binfmt.SEGMENT64_INITPROT_OFF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L96" target="_blank" rel="noopener" title="binfmt.SEGMENT64_INITPROT_OFF on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub const binfmt.SEGMENT64_INITPROT_OFF: u64
```

<div class="ref-item" id="binfmt-SEGMENT64_MAXPROT_OFF"><a class="ref-name" href="#binfmt-SEGMENT64_MAXPROT_OFF">binfmt.SEGMENT64_MAXPROT_OFF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L95" target="_blank" rel="noopener" title="binfmt.SEGMENT64_MAXPROT_OFF on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub const binfmt.SEGMENT64_MAXPROT_OFF: u64
```

<div class="ref-item" id="binfmt-SEGMENT64_NSECTS_OFF"><a class="ref-name" href="#binfmt-SEGMENT64_NSECTS_OFF">binfmt.SEGMENT64_NSECTS_OFF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L97" target="_blank" rel="noopener" title="binfmt.SEGMENT64_NSECTS_OFF on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub const binfmt.SEGMENT64_NSECTS_OFF: u64
```

<div class="ref-item" id="binfmt-SEGMENT64_SEGNAME_OFF"><a class="ref-name" href="#binfmt-SEGMENT64_SEGNAME_OFF">binfmt.SEGMENT64_SEGNAME_OFF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L90" target="_blank" rel="noopener" title="binfmt.SEGMENT64_SEGNAME_OFF on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub const binfmt.SEGMENT64_SEGNAME_OFF: u64
```

`segment_command_64` fields, as offsets from the command.

<div class="ref-item" id="binfmt-SEGMENT64_VMADDR_OFF"><a class="ref-name" href="#binfmt-SEGMENT64_VMADDR_OFF">binfmt.SEGMENT64_VMADDR_OFF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L91" target="_blank" rel="noopener" title="binfmt.SEGMENT64_VMADDR_OFF on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub const binfmt.SEGMENT64_VMADDR_OFF: u64
```

<div class="ref-item" id="binfmt-SEGMENT64_VMSIZE_OFF"><a class="ref-name" href="#binfmt-SEGMENT64_VMSIZE_OFF">binfmt.SEGMENT64_VMSIZE_OFF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood#L92" target="_blank" rel="noopener" title="binfmt.SEGMENT64_VMSIZE_OFF on GitHub">pkg/binfmt/macho64.blood ↗</a></div>

```blood sig
pub const binfmt.SEGMENT64_VMSIZE_OFF: u64
```

<div class="ref-item" id="binfmt-SHN_XINDEX"><a class="ref-name" href="#binfmt-SHN_XINDEX">binfmt.SHN_XINDEX</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/elf64.blood#L87" target="_blank" rel="noopener" title="binfmt.SHN_XINDEX on GitHub">pkg/binfmt/elf64.blood ↗</a></div>

```blood sig
pub const binfmt.SHN_XINDEX: u16
```

`SHN_XINDEX`: the real index lives in section 0's `sh_link` / `sh_info` / `sh_size`.

<div class="ref-item" id="binfmt-SHT_DYNSYM"><a class="ref-name" href="#binfmt-SHT_DYNSYM">binfmt.SHT_DYNSYM</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/patch.blood#L21" target="_blank" rel="noopener" title="binfmt.SHT_DYNSYM on GitHub">pkg/binfmt/patch.blood ↗</a></div>

```blood sig
pub const binfmt.SHT_DYNSYM: u32
```

`SHT_DYNSYM`: the dynamic symbol table.

<div class="ref-item" id="binfmt-SHT_GNU_VERNEED"><a class="ref-name" href="#binfmt-SHT_GNU_VERNEED">binfmt.SHT_GNU_VERNEED</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/elf64.blood#L82" target="_blank" rel="noopener" title="binfmt.SHT_GNU_VERNEED on GitHub">pkg/binfmt/elf64.blood ↗</a></div>

```blood sig
pub const binfmt.SHT_GNU_VERNEED: u32
```

`SHT_GNU_VERNEED`: the `.gnu.version_r` section.

<div class="ref-item" id="binfmt-SHT_LLVM_DEPENDENT_LIBRARIES"><a class="ref-name" href="#binfmt-SHT_LLVM_DEPENDENT_LIBRARIES">binfmt.SHT_LLVM_DEPENDENT_LIBRARIES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/elf64.blood#L85" target="_blank" rel="noopener" title="binfmt.SHT_LLVM_DEPENDENT_LIBRARIES on GitHub">pkg/binfmt/elf64.blood ↗</a></div>

```blood sig
pub const binfmt.SHT_LLVM_DEPENDENT_LIBRARIES: u32
```

`SHT_LLVM_DEPENDENT_LIBRARIES` (`LOOS+0xfff4c04`): the NUL-separated library names a Clang
translation unit records for `--dependent-libraries` (`0x6fff4c03` is `SHT_LLVM_ADDRSIG`).

<div class="ref-item" id="binfmt-SHT_NOTE"><a class="ref-name" href="#binfmt-SHT_NOTE">binfmt.SHT_NOTE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/elf64.blood#L78" target="_blank" rel="noopener" title="binfmt.SHT_NOTE on GitHub">pkg/binfmt/elf64.blood ↗</a></div>

```blood sig
pub const binfmt.SHT_NOTE: u32
```

`SHT_NOTE`: an ELF note section.

<div class="ref-item" id="binfmt-SHT_SYMTAB"><a class="ref-name" href="#binfmt-SHT_SYMTAB">binfmt.SHT_SYMTAB</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/patch.blood#L19" target="_blank" rel="noopener" title="binfmt.SHT_SYMTAB on GitHub">pkg/binfmt/patch.blood ↗</a></div>

```blood sig
pub const binfmt.SHT_SYMTAB: u32
```

`SHT_SYMTAB`: the linker's full symbol table.

<div class="ref-item" id="binfmt-STT_FUNC"><a class="ref-name" href="#binfmt-STT_FUNC">binfmt.STT_FUNC</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/patch.blood#L23" target="_blank" rel="noopener" title="binfmt.STT_FUNC on GitHub">pkg/binfmt/patch.blood ↗</a></div>

```blood sig
pub const binfmt.STT_FUNC: u8
```

`STT_FUNC`: the symbol names a function or other executable code.

<div class="ref-item" id="binfmt-X86_ISA_1_V2"><a class="ref-name" href="#binfmt-X86_ISA_1_V2">binfmt.X86_ISA_1_V2</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/elf64.blood#L94" target="_blank" rel="noopener" title="binfmt.X86_ISA_1_V2 on GitHub">pkg/binfmt/elf64.blood ↗</a></div>

```blood sig
pub const binfmt.X86_ISA_1_V2: u32
```

`GNU_PROPERTY_X86_ISA_1_V2` (x86-64-v2).

<div class="ref-item" id="binfmt-X86_ISA_1_V3"><a class="ref-name" href="#binfmt-X86_ISA_1_V3">binfmt.X86_ISA_1_V3</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/elf64.blood#L96" target="_blank" rel="noopener" title="binfmt.X86_ISA_1_V3 on GitHub">pkg/binfmt/elf64.blood ↗</a></div>

```blood sig
pub const binfmt.X86_ISA_1_V3: u32
```

`GNU_PROPERTY_X86_ISA_1_V3` (x86-64-v3: AVX2, BMI2, FMA).

<div class="ref-item" id="binfmt-X86_ISA_1_V4"><a class="ref-name" href="#binfmt-X86_ISA_1_V4">binfmt.X86_ISA_1_V4</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/elf64.blood#L98" target="_blank" rel="noopener" title="binfmt.X86_ISA_1_V4 on GitHub">pkg/binfmt/elf64.blood ↗</a></div>

```blood sig
pub const binfmt.X86_ISA_1_V4: u32
```

`GNU_PROPERTY_X86_ISA_1_V4` (x86-64-v4: AVX-512).


## Trait implementations

<p class="ref-impls"><code id="binfmt-Eq_for_ActiveInterval">Eq for binfmt.ActiveInterval</code> <code id="binfmt-Eq_for_ArHeader">Eq for binfmt.ArHeader</code> <code id="binfmt-Eq_for_ArName">Eq for binfmt.ArName</code> <code id="binfmt-Eq_for_CodeDirectoryError">Eq for binfmt.CodeDirectoryError</code> <code id="binfmt-Eq_for_CodeDirectoryRef">Eq for binfmt.CodeDirectoryRef</code> <code id="binfmt-Eq_for_CodeSignature">Eq for binfmt.CodeSignature</code> <code id="binfmt-Eq_for_CodeSignError">Eq for binfmt.CodeSignError</code> <code id="binfmt-Eq_for_DllKind">Eq for binfmt.DllKind</code> <code id="binfmt-Eq_for_Elf64SymbolAt">Eq for binfmt.Elf64SymbolAt</code> <code id="binfmt-Eq_for_ElfPatchReceipt">Eq for binfmt.ElfPatchReceipt</code> <code id="binfmt-Eq_for_FatHeader">Eq for binfmt.FatHeader</code> <code id="binfmt-Eq_for_FoundString">Eq for binfmt.FoundString</code> <code id="binfmt-Eq_for_IsaHit">Eq for binfmt.IsaHit</code> <code id="binfmt-Eq_for_IsaKind">Eq for binfmt.IsaKind</code> <code id="binfmt-Eq_for_IsaScan">Eq for binfmt.IsaScan</code> <code id="binfmt-Eq_for_LeakFind">Eq for binfmt.LeakFind</code> <code id="binfmt-Eq_for_LineRow">Eq for binfmt.LineRow</code> <code id="binfmt-Eq_for_LoadCommand">Eq for binfmt.LoadCommand</code> <code id="binfmt-Eq_for_LoadCommands">Eq for binfmt.LoadCommands</code> <code id="binfmt-Eq_for_MachMagic">Eq for binfmt.MachMagic</code> <code id="binfmt-Eq_for_MachPatchReceipt">Eq for binfmt.MachPatchReceipt</code> <code id="binfmt-Eq_for_MandatoryPrefix">Eq for binfmt.MandatoryPrefix</code> <code id="binfmt-Eq_for_NoiseRange">Eq for binfmt.NoiseRange</code> <code id="binfmt-Eq_for_NoiseReason">Eq for binfmt.NoiseReason</code> <code id="binfmt-Eq_for_PatchError">Eq for binfmt.PatchError</code> <code id="binfmt-Eq_for_PeValidation">Eq for binfmt.PeValidation</code> <code id="binfmt-Eq_for_VerifiedSignature">Eq for binfmt.VerifiedSignature</code> <code id="binfmt-Eq_for_VerifyError">Eq for binfmt.VerifyError</code> <code id="binfmt-Eq_for_Version">Eq for binfmt.Version</code> <code id="binfmt-Ord_for_ActiveInterval">Ord for binfmt.ActiveInterval</code> <code id="binfmt-Show_for_ArHeader">Show for binfmt.ArHeader</code> <code id="binfmt-Show_for_ArName">Show for binfmt.ArName</code> <code id="binfmt-Show_for_CodeDirectoryError">Show for binfmt.CodeDirectoryError</code> <code id="binfmt-Show_for_CodeDirectoryRef">Show for binfmt.CodeDirectoryRef</code> <code id="binfmt-Show_for_CodeSignature">Show for binfmt.CodeSignature</code> <code id="binfmt-Show_for_CodeSignError">Show for binfmt.CodeSignError</code> <code id="binfmt-Show_for_DllKind">Show for binfmt.DllKind</code> <code id="binfmt-Show_for_Elf64SymbolAt">Show for binfmt.Elf64SymbolAt</code> <code id="binfmt-Show_for_ElfPatchReceipt">Show for binfmt.ElfPatchReceipt</code> <code id="binfmt-Show_for_FatHeader">Show for binfmt.FatHeader</code> <code id="binfmt-Show_for_FoundString">Show for binfmt.FoundString</code> <code id="binfmt-Show_for_IsaHit">Show for binfmt.IsaHit</code> <code id="binfmt-Show_for_IsaKind">Show for binfmt.IsaKind</code> <code id="binfmt-Show_for_IsaScan">Show for binfmt.IsaScan</code> <code id="binfmt-Show_for_LeakFind">Show for binfmt.LeakFind</code> <code id="binfmt-Show_for_LineRow">Show for binfmt.LineRow</code> <code id="binfmt-Show_for_LoadCommand">Show for binfmt.LoadCommand</code> <code id="binfmt-Show_for_LoadCommands">Show for binfmt.LoadCommands</code> <code id="binfmt-Show_for_MachMagic">Show for binfmt.MachMagic</code> <code id="binfmt-Show_for_MachPatchReceipt">Show for binfmt.MachPatchReceipt</code> <code id="binfmt-Show_for_NoiseRange">Show for binfmt.NoiseRange</code> <code id="binfmt-Show_for_NoiseReason">Show for binfmt.NoiseReason</code> <code id="binfmt-Show_for_PatchError">Show for binfmt.PatchError</code> <code id="binfmt-Show_for_PeValidation">Show for binfmt.PeValidation</code> <code id="binfmt-Show_for_Symbols_Error">std.Show for binfmt.Symbols.Error</code> <code id="binfmt-Show_for_VerifiedSignature">Show for binfmt.VerifiedSignature</code> <code id="binfmt-Show_for_VerifyError">Show for binfmt.VerifyError</code> <code id="binfmt-Show_for_Version">Show for binfmt.Version</code> <code id="binfmt-Symbols-Eq_for_Bound">Eq for binfmt.Symbols.Bound</code> <code id="binfmt-Symbols-Eq_for_Error">Eq for binfmt.Symbols.Error</code> <code id="binfmt-Symbols-Eq_for_Hit">Eq for binfmt.Symbols.Hit</code> <code id="binfmt-Symbols-Eq_for_Options">Eq for binfmt.Symbols.Options</code> <code id="binfmt-Symbols-Show_for_Bound">Show for binfmt.Symbols.Bound</code> <code id="binfmt-Symbols-Show_for_Hit">Show for binfmt.Symbols.Hit</code> <code id="binfmt-Symbols-Show_for_Options">Show for binfmt.Symbols.Options</code></p>


## Files

| File | Items |
|---|---|
| [pkg/binfmt/codesign.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/codesign.blood) | 70 |
| [pkg/binfmt/dwarf_line.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/dwarf_line.blood) | 20 |
| [pkg/binfmt/elf64.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/elf64.blood) | 76 |
| [pkg/binfmt/endian.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/endian.blood) | 24 |
| [pkg/binfmt/macho64.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/macho64.blood) | 122 |
| [pkg/binfmt/patch.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/patch.blood) | 29 |
| [pkg/binfmt/pe.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/pe.blood) | 35 |
| [pkg/binfmt/symbols.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/symbols.blood) | 10 |
| [pkg/binfmt/x86_isa_scan.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/binfmt/x86_isa_scan.blood) | 19 |
