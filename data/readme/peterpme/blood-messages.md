# Blood Messages

<img src="media/icon.png" width="128" align="right" alt="">

**Half the size. Half the memory. Drips of blood.**

I messed around with [Blood](https://github.com/anomalyco/blood) a bit and rebuilt the iMessage app out of curiosity. I just wanted to see what happens.

![Blood Messages](media/poster.jpg)

[![The trailer](media/trailer.webp)](https://peterpme.github.io/blood-messages/)

The trailer was made in Blood too: every pixel, every sound. **[Watch it with sound](https://peterpme.github.io/blood-messages/)**, because it's creepier.

- **<1 MB to download**, 1.9 MB unzipped, and it opens instantly (first frame in about 0.15 s)
- **65 MB of memory** with the demo chats, about 100 MB with my real ones
- **10,000 messages in one chat at 120 fps**: a frame takes 0.6 ms, and 120 fps allows 8.3
- It drips when you text

![The app](media/screenshot.png)

## Download

**[Get the app](https://github.com/peterpme/blood-messages/releases/latest)** (Apple silicon, macOS 15 or later). Unzip it and open it.

macOS will refuse the first time, because I didn't pay Apple to vouch for a joke. Go to **System Settings → Privacy & Security**, scroll down and click **Open Anyway**. It starts with made-up chats.

## Build it

You need a Mac on macOS 15 or later, Xcode's Command Line Tools and [Blood](https://github.com/anomalyco/blood) (I used v0.0.21).

```sh
git clone https://github.com/peterpme/blood-messages
cd blood-messages
blood run --release -- demo
```

The demo chats are made up, and they write back.

## Use it with your own messages

```sh
./bundle.sh
open "build/Blood Messages.app"
```

1. **To read:** click **Open Full Disk Access settings** in the bottom left, turn the app on, and reopen it.
2. **To send:** press Enter. The first time, macOS asks if the app may control Messages.

It reads the Messages and Contacts databases without changing them, and Apple's Messages does the actual sending. There's no network code. Full Disk Access covers far more than Messages, so turn it off if you stop using this. After rebuilding, remove the app from that list and add it again.

**What it can't do yet:** show photos (you get a label), show reactions, start a new chat, mark a chat as read, or send notifications.

## iMessage vs Blood: the benchmarks

| | iMessage | Blood Messages |
|---|---|---|
| Size | 3.4 MB | **1.9 MB** 🏆 |
| Memory | 117 to 135 MB | **about 100 MB** 🏆 |
| Sends messages | **yes** 🏆 | asks iMessage to |
| Drips | no | **yes** 🏆 |

**Test:** opened and closed both apps.

**Fine print:** M4 Max, real chats, 60 Hz display. 120 fps is what the 0.6 ms frame time allows (4,000 frames drawn off-screen, graphics included). macOS squishes iMessage to 1.4 MB on disk and keeps most of its code in the system. Finder rounds our 1.9 MB up to 2.

## What's here

| | |
|---|---|
| `view.blood` | everything you see |
| `app.blood` | what happens when you click, type or send |
| `data.blood` | the demo chats |
| `library.blood` | reads the real Messages database, and asks Messages to send |
| `trailer/` | the trailer, poster, icon and soundtrack. `trailer/render.sh` remakes the video, and needs `ffmpeg` to pack it |

Run the tests with `blood test`. Not affiliated with Apple or Anomaly.
