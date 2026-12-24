# blood-touch-id

Touch ID for macOS programs written in [Blood](https://github.com/anomalyco/blood). One call shows the system prompt and tells you whether the user confirmed.

```blood
touch_id.TouchId.confirm("open the vault")?
```

If a finger cannot be used, macOS asks for the login password instead.

## Install

```sh
blood pkg add github:burakbuilds/blood-touch-id@v0.1.0 --name touch_id --allow-ffi
```

`--allow-ffi` is needed because the package calls macOS through a small Objective-C file, [`touch_id.m`](touch_id.m). It has no other dependencies. Building it needs Xcode or the Command Line Tools.

## Use

```blood
namespace demo

pub fn main() -> u8 {
    provide { std.sys.Host, touch_id.Sys, touch_id.TouchId = touch_id.Mac } {
        try {
            touch_id.TouchId.confirm("open the vault")?
            std.sys.Stdio.eprintln("Welcome back")
            0
        } catch {
            touch_id.Error.Canceled => 1
            error => {
                std.sys.Stdio.eprintln("Not confirmed: $error")
                1
            }
        }
    }
}
```

macOS puts the name of your program in front of the reason, so this prompt reads "demo is trying to open the vault".

| Call | What it does |
| --- | --- |
| `TouchId.confirm(reason)` | Asks for Touch ID, or the login password if a finger cannot be used |
| `TouchId.confirm_finger(reason)` | Asks for Touch ID and never offers the password |
| `TouchId.is_ready()` | Tells whether a finger can be used right now, without a prompt |

Both `confirm` calls wait for the user. In an app with a window, call them away from the main thread.

## Errors

| `touch_id.Error` | Meaning |
| --- | --- |
| `Canceled` | The user closed the prompt, or the system did |
| `Failed` | The finger or the password was wrong too many times |
| `LockedOut` | Touch ID is locked after failed attempts; the login password unlocks it |
| `NotEnrolled` | No finger is set up in System Settings |
| `NoSensor` | This Mac has no Touch ID, or its keyboard is not connected |
| `NoPassword` | The user account has no password |
| `NoScreen` | SSH sessions and background jobs cannot show the prompt |
| `BadReason` | The reason is empty |
| `Unsupported` | Not macOS |
| `Other(code)` | Another [`LAError`](https://developer.apple.com/documentation/localauthentication/laerror) code |

## Test your program

`TouchId` is an ordinary service, so a test can answer in place of the user and no prompt appears:

```blood
layer Canceling: touch_id.TouchId {
    fn is_ready() -> bool { true }
    fn confirm(reason: str) fails { touch_id.Error } { fail .Canceled }
    fn confirm_finger(reason: str) fails { touch_id.Error } { fail .Canceled }
}

test "the vault stays closed when the user cancels" {
    provide { touch_id.TouchId = Canceling } {
        assert !open_vault()
    }
}
```

## What it does not do

Touch ID tells your program that the user is there. It does not encrypt anything: a program that skips the call gets past it. Keep secrets in the Keychain or in an encrypted file, and use this to ask before showing them.

## Status

Made for Blood 0.0.19 on macOS. Blood is pre-alpha and changes quickly, so a newer version may need an update here. Issues and pull requests are welcome.

## License

[MIT](LICENSE)
