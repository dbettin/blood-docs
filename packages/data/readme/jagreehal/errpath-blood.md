# errpath for Blood

See where a Blood function can fail, as a statechart you can step through in Autovisualizer.

[Step through the example charts](https://jagreehal.github.io/errpath-blood/), drawn from [`examples`](examples).

## Install

You need [Blood](https://github.com/anomalyco/blood) 0.0.26.

```sh
git clone https://github.com/jagreehal/errpath-blood.git
cd errpath-blood
blood build errpath.main -o ./errpath
```

## Use

```sh
./errpath examples                       # list the functions that fail or handle an error
./errpath examples shop.place_order      # print one statechart as XState MachineJSON
./errpath examples --html > errors.html  # build a page of charts
./errpath examples shop.place_order --trace PaymentError  # follow an error to each `fail`
```

Point it at a `.blood` file or a folder. Open `errors.html` in a browser to step through the charts; the
page loads Autovisualizer from a CDN.

## Examples

You can find the source in [`examples`](examples).

### Each `?` is a step

```blood
pub fn place_order(cart: Cart) -> Receipt fails { PriceError, CouponError, PaymentError, EmailError } {
    let total = price(cart)?
    if !cart.coupon.is_empty() {
        validate_coupon(cart)?
    }
    let id = charge(total)?
    send_confirmation(cart)?
    Receipt { id }
}
```

![place_order: price, an if on the coupon, charge and send_confirmation, each with its own error exit, ending in Success](docs/place_order.png)

`./errpath examples shop.place_order` prints the chart as JSON:

```json
{
  "id": "shop_place_order",
  "initial": "price",
  "states": {
    "price": { "description": "price(cart)", "on": { "PriceError": { "target": "PriceError" }, "ok": { "target": "if" } } },
    "PriceError": { "type": "final", "tags": ["error"] },
    "if": { "description": "!cart.coupon.is_empty()", "tags": ["shape:diamond"], "on": { "yes": { "target": "validate_coupon" }, "no": { "target": "charge" } } },
    "validate_coupon": { "description": "validate_coupon(cart)", "on": { "CouponError": { "target": "CouponError" }, "ok": { "target": "charge" } } },
    "CouponError": { "type": "final", "tags": ["error"] },
    "charge": { "description": "charge(total)", "on": { "PaymentError": { "target": "PaymentError" }, "ok": { "target": "send_confirmation" } } },
    "PaymentError": { "type": "final", "tags": ["error"] },
    "send_confirmation": { "description": "send_confirmation(cart)", "on": { "EmailError": { "target": "EmailError" }, "ok": { "target": "Success" } } },
    "EmailError": { "type": "final", "tags": ["error"] },
    "Success": { "type": "final" }
  }
}
```

### Handled errors

Orange steps are `catch` arms and `??`. This order retries a timeout and carries on if the email fails.

```blood
pub fn place_order_softly(cart: Cart) -> Receipt fails { PriceError, PaymentError } {
    let total = price(cart)?
    let id = try { charge(total)? } catch {
        PaymentError.Timeout => charge(total)?
        PaymentError.Declined => fail PaymentError.Declined
    }
    send_confirmation(cart) ?? ()
    Receipt { id }
}
```

![place_order_softly: orange steps for the two catch arms and for send_confirmation, with PriceError and PaymentError as the error exits](docs/place_order_softly.png)

### Closures and cleanups

The hexagon is the closure, drawn as a loop. Blue steps are the `defer`: `save` closes the file after a
failed write and before Success.

```blood
pub fn save(path: str, text: str) fails { OpenError, WriteError } {
    let file = open(path)?
    defer file.close()
    each_line(text) { line => file.write(line)? }?
    file.write("end")?
}
```

![save: open, a loop for the each_line closure, and blue defer steps before both WriteError and Success](docs/save.png)

### Follow an error into other functions

A chart covers one function. On a page of charts, each chart links to the charts of the functions it
calls. To follow one error down through those calls, use `--trace`:

```
$ ./errpath examples shop.place_order_softly --trace PaymentError
shop.place_order_softly  examples/checkout.blood:41
  charge(total)  examples/checkout.blood:44
    fail PaymentError.Declined  examples/checkout.blood:22
  fail PaymentError.Declined  examples/checkout.blood:45
```

The first `charge`, on line 43, is missing because the `catch` handles its errors. A trace goes through a
`fail e` in a `catch` to where `e` came from. It treats a returned `.Err(e)` like a `fail`, and follows a
`Result` you keep in a local back to the call that gave it. It leaves out enum variants that a `catch`
takes, and lists a function again only when different variants get through. It tells you when it has no
source for a call, or can't tell which function you call or where a value came from. When you pass a
function by name, the trace goes into it from the call to the parameter it came in as.

errpath knows a value's variant when you name it, as in `fail E.X`, `let e = E.X` or a function that returns
`E.X`. It lists the `fail` when it can't tell, so you may see one that can't happen.

## Reading a chart

| You see | It means |
|---|---|
| Rectangle | A call that can fail. It has an `ok` event and one event per error. |
| Diamond | An `if`, `match` or `let .. else` |
| Hexagon | A loop, or a closure. The function you pass a closure to decides how often it runs. |
| Orange | An error handled by `catch` or `??` |
| Blue | A `defer` or `errdefer`, drawn on each exit that runs it, last written first |
| Red or green | An exit: an error, or `Success` |

errpath draws a branch or loop when something inside it can fail or leave.

## How it finds errors

errpath reads source, so you can chart code before it builds. It takes signatures from the project around
your path and from the Blood toolchain. For a method, it works out the receiver's type from parameters,
`let`s, fields and return types.

When it can't resolve a call, the label tells you:

| Label | It means |
|---|---|
| `A or B` | One of the errors your function declares |
| `none or error` | `??` handles an empty value or an error |
| `closure's error` | Whatever the caller's closure fails with |
| `error` | Your function declares no errors to choose from |

Two errors in one chart can share a name, such as `a.E` and `b.E`. The second one shows its full name, with
slashes: `b/E`.

Charts cover `fails`, `?`, `fail` and `assert`. They leave out bounds checks and overflow, and count a
returned `.Err(..)` as Success.

## Develop

```sh
blood check
blood test
blood test --seeds 100   # the random-function tests, with 100 seeds
blood lint *.blood
```

[`AGENTS.md`](AGENTS.md) maps the source files. `vendor/bsyntax` holds the Blood compiler's parser.

To move to a new Blood release:

1. Run `./vendor.sh vX.Y.Z`.
2. Update `toolchain` in `package.blood` and the version under [Install](#install).
3. Run `blood check`, and copy any compiler definition it can't find into `vendor/bsyntax/shim.blood`.

GitHub publishes the `docs` folder when you push to `main`. To update the example charts, run
`./errpath examples --html > docs/index.html`.

## Licence

[Apache-2.0](LICENSE). The parser in `vendor/bsyntax` is [MIT](vendor/bsyntax/LICENSE).
