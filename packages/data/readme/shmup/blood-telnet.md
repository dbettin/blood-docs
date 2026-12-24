# telnet

a telnet library for [Blood](https://blood-lang.org), made with MUDs in mind.
bytes go in, events and reply bytes come out. you own the socket.

- option negotiation (RFC 1143), refusing anything you didn't allow
- window size, terminal type (with the MTTS cycle), charset
- end of prompt, from GA or EOR
- GMCP, with the JSON left raw
- MCCP2 decompression

## install

```sh
blood pkg add github:shmup/blood-telnet@v0.1.0 --name=telnet
```

tested on Blood 0.0.22. Blood is pre-alpha, so other versions may not work.

## use

allow the options you want:

```blood
priv fn new_session() -> telnet.Session {
    let session = telnet.Session.new()
    session.allow(.Local, telnet.OPTION_WINDOW_SIZE)
    session.set_window_size(80, 24)
    session.allow(.Remote, telnet.OPTION_GMCP)
    session.allow(.Remote, telnet.OPTION_MCCP2)
    session
}
```

then pass it each read from the socket:

```blood
/// Handles one read from the socket and returns the bytes to send back.
priv fn receive(mut session: telnet.Session, input: [u8]) -> Vec<u8> needs { std.sys.Stdio } fails { std.sys.IoError } {
    let at: u64 = 0
    while session.next(input, mut at) is .Some(event) {
        match event {
            .Text(bytes) => std.sys.Stdio.write_out(bytes)?,
            .Gmcp { package, json } => std.sys.Stdio.eprintln("$package ${std.text.from_utf8_lossy(json)}"),
            .CompressionFailed => std.sys.Stdio.eprintln("corrupt stream, close the connection"),
            _ => {},
        }
    }
    session.take_output()
}
```

`send_text`, `send_gmcp` and the other `send_` functions add to the same output,
so call `take_output` and send what it returns after those too.

`session.blood` has every event, and `options.blood` has the option codes.
`Parser` and `Negotiation` also work on their own.

## limits

- window size and terminal type are client side only
- MCCP2 only decompresses. there's no MCCP3
- text is raw bytes: CR LF, charsets and ANSI are up to you
- no TLS

## tests

```sh
blood test
```

## license

MPL 2.0
