<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/banner-dark.svg">
  <img src="assets/banner-light.svg" alt="bacnet.blood" width="720">
</picture>

# bacnet.blood

**A BACnet/IP client library for Blood. Find the devices of a building, read their values, and write one when you say so.**

[Documentation](docs/) · [Get started](#get-started) · [Examples](#examples) · [Limits](#limits) · [Contributing](CONTRIBUTING.md) · [Changelog](CHANGELOG.md)

</div>

> [!WARNING]
> **Not for production yet.** Blood is early pre-alpha and changes without backward compatibility, and so may this
> library. It has been checked only against simulators and bacnet-stack, **never on real equipment**. Do not point
> it at a building you depend on.
>
> Built and tested with Blood 0.0.26, which the repository pins.

What you get, from a simulated small building (shortened: the columns are aligned, and some lines and the last column, the value in words, are left out):

```text
$ bacnet_reader scan --bind 192.168.1.20
21    DDC_#21   192.168.1.11
1001  AHU-01    192.168.1.10

$ bacnet_reader read 192.168.1.10 --bind 192.168.1.20
device 1001       AHU-01
analog-input 1    Supply air temp       21.6
analog-input 2    Outdoor air temp      8.2
binary-input 1    Filter alarm          0
analog-output 1   Heating valve         35.0
binary-output 1   Supply fan enable     0
analog-value 1    Supply air setpoint   20.0
...               (26 objects in all)
```

BACnet is the language in which the controllers of a building (air handlers, boilers, room units) tell their
measurements and settings to anyone on the network. bacnet is a library for the [Blood](https://github.com/anomalyco/blood)
programming language that asks them: it searches for devices, reads from them and writes to them, written entirely in Blood.

- **Reads trend logs and event logs** (ReadRange): the whole log, the newest records, or a range; an event log's records are whole event notifications: [trend logs](docs/trend-logs.md).
- **Follows changes** (SubscribeCOV, SubscribeCOVProperty): a device reports an object or one property when it changes, for a limited time: [change of value](docs/cov.md).
- **Reads alarms, receives event notifications, acknowledges** (GetEventInformation, event notifications, AcknowledgeAlarm): [alarms and events](docs/alarms.md).
- **Reads and writes schedules and calendars**, typed with their wildcards, checked before sending, and says what value a schedule has at a moment: [schedules](docs/schedules.md).
- **Reads and writes the files of a device** (AtomicReadFile, AtomicWriteFile), whole or in pieces, with a report of how far a write came: [files](docs/files.md).
- **Manages a device on request**: restarts and silences it, creates and deletes objects, changes single list elements ([managing](docs/managing.md)), makes and restores a backup ([backup](docs/backup.md)).
- **Sets the clock of one device on request** (TimeSynchronization, UTCTimeSynchronization): local time and UTC apart by name, the time always yours, no answer pretended: [time](docs/time.md).
- **Shows names, not numbers**: `description` and not `28`, `°C` and not `62`, `in-alarm` and not a bit string, as pure functions: [names](docs/names.md).
- **Writes only when told**: one property with a priority (`Client.write`), its release (`Client.release`), or several writes in one request with a report for each (`Client.write_many`). [What changes a device](docs/features.md#what-changes-a-device) lists every function that does; none runs by itself.
- **Finds devices** on this network, behind routers (also asking which router leads to a network), and through a BBMD from another subnet.
- **Gentle on weak controllers.** One open request per device, and at most eight devices at once (you can change that).
- **Copes with difficult devices.** Answers in segments, no ReadPropertyMultiple, a small maximum APDU.
- **Bounded.** Answers and lists have limits, and a broken frame is an error, never a crash: the tests change valid frames.
- **Easy to test.** The network is a service, so your tests can answer from memory and need no network.

## BACnet in plain words

| BACnet | In plain words | In this library |
|---|---|---|
| Who-Is | a question to the whole network: which devices are there? | `bacnet.search` |
| I-Am | the answer: a device's number and its address | a `bacnet.Device` of the list `search` gives |
| object | one thing in a device: a sensor, a valve, a schedule; named by a type and a number | `bacnet.ObjectId` (`analog-input 1`) |
| property | one value of an object: its name, its present value | `client.read`, `bacnet.PROPERTY_PRESENT_VALUE` |
| BBMD | a box that passes broadcasts on to other subnets | `register_foreign_device`, `search_through` |
| router | joins two BACnet networks; broadcasts stop there | `search_routers`, `Query.in_network` |

## Get started

You need Blood 0.0.26 and, to try it, a device or a simulator (never a plant you depend on). In your `package.blood`
(`blood pkg add` prints the dependency line; [docs/install.md](docs/install.md) has the details):

```text
Package {
    name: "app"
    entry: "app.main"
    caps: [.Net, .Clock, .Stdio]
    deps: [Dep { name: "bacnet", source: .Git { url: "https://github.com/Wobi848/bacnet.blood.git", tag: "v0.4.1" }, caps: [.Net, .Clock] }]
}
```

A program that searches and prints what answers. `192.168.1.20` is the address of this computer; `.Limited` hears
the answers to 255.255.255.255, and `.Subnet(address)` also those to the subnet's broadcast address, which you give
([network layer](docs/network-layer.md)):

```rust
namespace app

pub fn main() needs { std.sys.Stdio, std.sys.Net, std.sys.Poll, std.sys.Clock } fails { std.sys.IoError } {
    let own = std.sys.Ipv4Addr.from_octets([192, 168, 1, 20])
    provide { bacnet.Wire.Udp(own, 47808, .Limited) } {
        let client = bacnet.Client.new()
        let everyone = std.sys.SocketAddr.v4(bacnet.LIMITED_BROADCAST, 47808)
        let devices = bacnet.search(everyone, .Broadcast, 3_000_000_000)?
        for listed in client.name_devices(devices)? {
            std.sys.Stdio.write_out("${listed.device.id.instance()}  ${listed.name ?? "-"}  ${listed.device.address.ip().text()}\n")?
        }
    }
}
```

Against the simulated building it prints:

```text
21  DDC_#21  192.168.1.11
1001  AHU-01  192.168.1.10
```

## Examples

Functions that talk to devices say `needs { bacnet.Wire }`, so they run over any network. A `Client` numbers the
requests; create it once inside the `provide` block.

**Read a name and a present value** (`Client.read_many` asks for many properties of many objects in one request):

```rust
fn describe(mut client: bacnet.Client, device: bacnet.Device, object: bacnet.ObjectId) -> str needs { bacnet.Wire } fails { std.sys.IoError, bacnet.Error } {
    let name = client.read_name(device, object)?
    let values = client.read(device, object, bacnet.PROPERTY_PRESENT_VALUE, .None)?
    "$name = ${bacnet.Value.show_list(values)}"
}
```

**List a device**: its objects with their names and present values.

```rust
fn list_the_device(mut client: bacnet.Client, device: bacnet.Device) -> Vec<bacnet.Entry> needs { bacnet.Wire } fails { std.sys.IoError, bacnet.Error } {
    let list = client.list_objects(device)?
    client.read_entries(device, list.objects, bacnet.OBJECTS_PER_REQUEST)?
}
```

**Many devices at once**, over the one socket and without threads:

```rust
fn name_many_devices(mut client: bacnet.Client, devices: Vec<bacnet.Device>) -> Vec<bacnet.Named> needs { bacnet.Wire } fails { std.sys.IoError } {
    client.devices_at_once = 4
    client.name_devices(devices)?
}
```

**Which device has an object** (Who-Has), by its name or its identifier:

```rust
fn who_has_this_name(target: std.sys.SocketAddr, name: str) -> Vec<bacnet.Holder> needs { bacnet.Wire } fails { std.sys.IoError, bacnet.Error } {
    bacnet.find_object(target, .Broadcast, bacnet.Query.everyone(), bacnet.Sought.Named(name.clone()), 3_000_000_000)?
}
```

**Another subnet through a BBMD**, registered as a foreign device, asking only the instances 1000 to 2000:

```rust
fn find_devices_through_a_bbmd(mut client: bacnet.Client, own: std.sys.SocketAddr, bbmd: std.sys.SocketAddr) -> Vec<bacnet.Device> needs { bacnet.Wire } fails { std.sys.IoError, bacnet.Error } {
    let registration = client.register_foreign_device(own, bbmd, 60)?
    let query = bacnet.Query.everyone().in_range(bacnet.InstanceRange.new(1000, 2000)?)
    let devices = bacnet.search_through(mut registration, query, 3_000_000_000)?
    client.unregister(registration)?
    devices
}
```

More: [reading](docs/reading.md), [trend logs](docs/trend-logs.md), [change of value](docs/cov.md), [alarms and events](docs/alarms.md), [schedules](docs/schedules.md), [names](docs/names.md), [writing](docs/writing.md), [setting the time](docs/time.md), [several devices](docs/several-devices.md), [other subnets, routers and Who-Has](docs/other-subnets.md),
[all features](docs/features.md).

## Alarms

`read_alarms` lists the objects of a device that are in an alarm or have one to acknowledge, page by page (at most
`MAX_LISTED_ALARMS` objects; the list says when it is not `complete`), and falls back to GetAlarmSummary for a device that
says it does not have GetEventInformation; the list says that too. `acknowledge_alarm` acknowledges only when you call it,
in the name you give, with the state and time stamp of what you read; for an alarm that came and went,
`acknowledge_alarm_in_state` names the state it went to.

```rust
fn acknowledge_the_first(mut client: bacnet.Client, device: bacnet.Device) -> bool needs { bacnet.Wire } fails { std.sys.IoError, bacnet.Error } {
    for alarm in client.read_alarms(device)?.entries {
        let open = alarm.unacknowledged()
        if open.is_empty() { continue }
        return client.acknowledge_alarm(device, alarm, open[0], "Operator 1", .None)? is .Accepted
    }
    false
}
```

Event notifications are received with `accept_events` and `next_event`, typed for the common event types and otherwise kept
as raw values. The library does **not** put itself into a device's list of recipients (a write to its configuration); see
[alarms and events](docs/alarms.md) for how, and for what no reference device could check.

## Reading first, then writing

A wrong read is a wrong number; a wrong write moves real dampers and valves. So reading came first, and writing is
careful. Nothing is written unless you call a function that writes ([the list](docs/features.md#what-changes-a-device)), and then only to
the one device and the objects you name: never a broadcast, never the wildcard device, never a request that has to be segmented.
A priority is 1 to 16 and a release names the one it takes back; a value that cannot be written as it is (a bit string
with impossible bits, a date that does not exist, a value this library does not interpret) is refused before anything
is sent. A write that gets no answer is `WriteOutcome.Unconfirmed`: it is **not** known to have failed, so read the
value back before you write again. A write is sent once unless you set `Options.write_attempts`.

```rust
fn hold_the_valve_at_half(mut client: bacnet.Client, device: bacnet.Device, valve: bacnet.ObjectId) -> bacnet.WriteOutcome needs { bacnet.Wire } fails { std.sys.IoError, bacnet.Error } {
    client.write(device, valve, bacnet.PROPERTY_PRESENT_VALUE, .None, [bacnet.Value.Real(50.0)], .Some(8))?
}

fn give_the_valve_back(mut client: bacnet.Client, device: bacnet.Device, valve: bacnet.ObjectId) -> bacnet.WriteOutcome needs { bacnet.Wire } fails { std.sys.IoError, bacnet.Error } {
    client.release(device, valve, 8)?
}
```

[Writing](docs/writing.md) has the rest. The example program shows what it would write and writes nothing without `--yes`.
A search is still a broadcast that every device has to read: try things on simulators or a test bench.

## Test without a network

`bacnet.Fake` is a network in memory with simulated devices that a test names in a few lines: no device, no socket, no
capability, no real time (a timeout costs nothing). It is test equipment, no BACnet device and no server;
[docs/fake.md](docs/fake.md) says what it does and what is missing. Your own function, tested:

```rust
fn valve_is_open(mut client: bacnet.Client, device: bacnet.Device, valve: bacnet.ObjectId) -> bool needs { bacnet.Wire } fails { std.sys.IoError, bacnet.Error } {
    let values = client.read(device, valve, bacnet.PROPERTY_PRESENT_VALUE, .None)?
    values.len() == 1 && values[0] is .Real(percent) && percent > 0.0
}

test "the valve is open once something is written to it" {
    let fake = bacnet.Fake.new()
    defer bacnet.Fake.close(move fake)
    let plant = fake.add_device(1001, "AHU-01")?
    let valve = bacnet.ObjectId.new(1, 1)?
    fake.add_commandable(plant, valve, "Heating valve", bacnet.Value.Real(0.0))?
    provide { bacnet.Wire.Fake(fake) } {
        let client = bacnet.Client.new()
        assert !valve_is_open(mut client, plant, valve)?
        client.write(plant, valve, bacnet.PROPERTY_PRESENT_VALUE, .None, [bacnet.Value.Real(35.0)], .Some(8))?
        assert valve_is_open(mut client, plant, valve)?
    }
}
```

The network is the service `Wire`, so a layer of your own works too. `blood check && blood lint && blood test` needs
nothing else; [docs/testing.md](docs/testing.md) says what the tests against real implementations need, and
[docs/reader.md](docs/reader.md) builds the example program `bacnet_reader` and has every option of it.

**Errors** are values. A request fails with `bacnet.Error` (`NoAnswer`, `Device { class, code }` when the device refuses,
`Rejected`, `Aborted`, `TooLarge`, `Unreachable`, `BadMessage` and more) or with `std.sys.IoError` when a socket breaks, so
you can `match` on them; `error.show()` gives a sentence for a person. The list is in [docs/reading.md](docs/reading.md#errors).

## Limits

- **Writing is to one device at a time**, and a structure (a value with context tags) is written only as part of a schedule or a
  calendar, as far as [schedules](docs/schedules.md#writing) says. Alarms are read, received and acknowledged, never configured.
- **No BACnet/SC or IPv6.** The library speaks BACnet/IP over IPv4. **MS/TP** is a package beside it, never tried with a real controller and not
  for use on a plant: [MS/TP](docs/mstp.md).
- **Routers are tried against one independent router only**, the program of bacnet-stack 1.8.0: finding it, a search and
  Who-Has behind it, and reading a name. Writing and segments through a router are not tried against it, and the example's
  `read` does not reach a device behind a router.
- **Not a BBMD or a router**, and nothing that changes one; a BBMD's tables are only read, and writing goes to devices only.
- **Requests are never segmented** (a write that does not fit the device's APDU is refused); answers in segments are put together. Character sets other than UTF-8, ISO 8859-1, UCS-2
  and UCS-4 are shown as `Value.Unsupported`.
- **Never tried on real equipment**, as the warning says.

The full list, with the reasons, is in [docs/features.md](docs/features.md#what-it-cannot-do).

## Help wanted

Reports from test setups are the most useful thing: what a device answers, and where this library does not understand it.
See [CONTRIBUTING.md](CONTRIBUTING.md) and [docs/first-issues.md](docs/first-issues.md). The concept and the roadmap are in
[docs/roadmap.md](docs/roadmap.md); [SECURITY.md](SECURITY.md) says how to report a vulnerability.

bacnet is [MIT licensed](LICENSE). It is an independent project, not made by the Blood team, BACnet International or ASHRAE.
