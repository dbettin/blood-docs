# discord_rpc

Pure Blood Discord Rich Presence (IPC v1) library for Linux, macOS, and Windows.

## Install

```sh
blood pkg add github:nntechnn/discord_rpc --branch 1.0.2 --caps Env,Fs,Net,Process,Random,Clock
```

## Usage

```blood
provide { std.sys.Host } {
    let client = discord_rpc.Client.new("123456789012345678")
    defer client.close()

    let act = discord_rpc.Activity.new()
        .with_details("In Menu")
        .with_state("Solo")
        .with_large_image("https://example.com/icon.png", "My App")
        .with_timestamps_now()
        .with_button("Website", "https://example.com")

    client.set_activity_auto(act)?
    client.update_text(.Some("In Game"), .Some("Level 2"))?
    client.clear_activity()?
}
```

## Notes

- `std.sys.Unix` and `std.sys.Poll` are covered by the `Net` capability.
- On Windows, named pipe reads are blocking (`with_timeout` applies to Unix sockets; use `read_event` instead of `poll_event` for waiting on events).

## License

MIT
