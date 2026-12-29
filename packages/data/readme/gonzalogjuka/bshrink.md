# bshrink

Make a folder of photos take much less space, without losing the date, the place or the colors.
Written in [Blood](https://github.com/anomalyco/blood).

```
> bshrink "C:\Trip 2025"
174 photos: 818.3 MB -> 234.4 MB (71% less)
2 photos copied as is: already small.
Saved in C:\Trip 2025 (small)
The originals were not touched.
```

Those numbers are from the 177 photos over 1 MB in
[metadata-extractor-images](https://github.com/drewnoakes/metadata-extractor-images), taken with many cameras and
phones. Eight out of ten saved between 48% and 84%. One was damaged and
was copied without a change.

## Use

It is one file, `bshrink.exe`, for 64-bit Windows. If Windows says `VCRUNTIME140.dll` is missing, install
Microsoft's [Visual C++ Redistributable](https://aka.ms/vs/17/release/vc_redist.x64.exe); most PCs already have it.

```
bshrink photo.jpg             makes "photo (small).jpg" next to it
bshrink "C:\Trip 2025"        makes "Trip 2025 (small)" with every photo inside

--max 1920        also limit the longest side, in pixels
--quality 80      from 1 to 100. 80 looks the same to most eyes
--out PATH        put the result somewhere else
```

To use it without a terminal, add "Make photos take less space" to the right-click menu of folders and JPEG photos:

```
bshrink menu on                  add it (on Windows 11 it may be under "Show more options")
bshrink menu on "Other text"     the same, with your own words
bshrink menu off                 remove it
```

It is added for your user only. It remembers where `bshrink.exe` is, so put the file in its final place first. It
works on one photo or one folder at a time: to do several photos, put them in a folder.

Exit codes: 0 done, 1 some photos could not be shrunk, 2 wrong arguments or error.

## What it keeps

- **The originals.** It never changes, deletes or replaces a file that exists. If a folder is interrupted, run it
  again and it does what is missing.
- **The data of each photo:** date, camera, place, rotation, captions, color profile, and the date of the file.
  Remember that the place is there before you publish a photo.
- **Photos that are already small.** If it would save less than 10%, it copies the original as it is.
- **Every photo of a folder.** One that it can't shrink, because it is damaged or too big, is copied as it is. It
  tells you which ones.

## What it doesn't do

- Only JPEG (`.jpg`) photos. It tells you how many other files it left out, such as videos, PNG and iPhone's HEIC.
- The video of a "live" photo, the HDR layer and other pictures that some phones put inside the file are left out.
  It tells you when that happens.
- Photos of more than 67 megapixels.

## How it works

It saves the photo again at the quality you choose, and then rewrites the result as a progressive JPEG with code
tables made for that photo, which takes a few percent less with exactly the same pixels. Any program opens it.
Several photos are done at once.

## Build

With Blood 0.0.26 ([bloodup](https://github.com/gonzalogjuka/bloodup) installs it on Windows):

```
blood test --engine native
blood build --release -o bshrink.exe
python tests\real.py bshrink.exe
```

The last one makes its own photos, shrinks them, and checks size, looks and data with Pillow. Two of the tests need
more memory than `--engine vm` has.

MIT license.
