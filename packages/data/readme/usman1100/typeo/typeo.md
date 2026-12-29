<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/logo-dark.svg">
  <img src="docs/images/logo-light.svg" alt="typeo" width="220">
</picture>

**A MongoDB library for [Blood](https://github.com/anomalyco/blood) that finds your mistakes when you build, not when a user clicks.**

[![ci](https://github.com/usman1100/typeo/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/usman1100/typeo/actions/workflows/ci.yml)
[![release](https://img.shields.io/github/v/release/usman1100/typeo?color=f0564a)](https://github.com/usman1100/typeo/releases)
[![Blood 0.0.25](https://img.shields.io/badge/Blood-0.0.25-b3262e)](https://github.com/anomalyco/blood)
[![MongoDB 7 and 8](https://img.shields.io/badge/MongoDB-7%20%7C%208-00684a)](docs/limits.md)
[![license](https://img.shields.io/github/license/usman1100/typeo)](LICENSE)

[Start](#start) · [Tutorial](docs/tutorial.md) · [Guides](#documentation) · [Reference](docs/reference.md) · [Coming from Mongoose](docs/mongoose.md)

<img src="docs/images/build-error.svg" width="440" alt="Item.find(f.stok.lt(5)) stops the build: no `stok` field on shop.Item.Fields: did you mean `stock`?">

</div>

The same is true for a wrong type, an ID of a different model, and an update without a filter.
[More than 70 small programs](build_errors/cases) check these errors.

> [!WARNING]
> **Use typeo with test data only.** Blood and the driver are before version 1.0, and Blood's TLS has
> no security audit. MongoDB Atlas needs TLS.

## A quick look

A model is a struct:

```blood part
@derive(typeo.Model)
@typeo.Model(collection: "items")
pub struct Item {
    @typeo.Model(id)
    pub id: typeo.Id<Item>,
    @typeo.Model(unique, min_len: 1)
    pub sku: str,
    pub name: str,
    @typeo.Model(min: 0)
    pub stock: i64 = 0,
    pub note: Option<str>,
}
```

**Read** with fields that know their type:

```blood
let f = Item.fields()
let low = Item.find(f.stock.lt(5))
    .sort(f.name.asc())
    .limit(20)
    .all()?
```

**Write** safely when two users act at the same time:

```blood
let enough = f.id.eq(id).and(f.stock.gte(2))
let sale = Item.update_one(enough)
    .inc(f.stock, -2)
    .run()?
```

**Load references** in one command:

```blood
let sales = Sale.find(typeo.every())
    .limit(50)
    .all()?
let items = typeo.load([ s.item for s in sales ])?
```

**Change many documents together**, with automatic retries:

```blood
typeo.mongo.transaction(client, "shop") { db =>
    try move_stock(db, from, to, 2)
}?
```

Also: [totals](docs/totals.md), [text search](docs/read.md#search-for-words), [indexes](docs/indexes.md),
[upserts](docs/write.md#insert-or-update), [reads of any size](docs/read.md#many-documents) and
[tests without a server](docs/tests.md).

## Start

You need Blood 0.0.25 and Docker. Make an empty folder and add three files. Open each part below to copy them.

<details>
<summary><b>1. The two setup files</b></summary>

`workspace.blood`. The grants let the driver read certificates and use the network.

```blood file=workspace.blood
Workspace {
    toolchain: "0.0.25"
    members: ["shop"]
    grants: [
        Grant { via: ["mongo", "tls"], caps: [.Fs] }
        Grant { via: ["mongo", "tls.io"], caps: [.Fs, .Net] }
    ]
}
```

`shop/package.blood`

```blood file=shop/package.blood
Package {
    name: "shop"
    entry: "shop.main"
    caps: [.Clock, .Env, .Fs, .Net, .Random, .Stdio]
    deps: [
        Dep {
            name: "mongo"
            source: .Git { url: "https://github.com/infinitytmbots/mongo.blood", tag: "v0.2.2" }
            caps: [.Clock, .Fs, .Net, .Random]
        }
        Dep { name: "typeo", source: .Git { url: "https://github.com/usman1100/typeo", tag: "v1.0.0", path: "typeo" }, caps: [] }
        Dep {
            name: "typeo.mongo"
            source: .Git { url: "https://github.com/usman1100/typeo", tag: "v1.0.0", path: "typeo_mongo" }
            caps: [.Clock, .Fs, .Net, .Random]
        }
    ]
}
```

</details>

<details>
<summary><b>2. The program</b>, <code>shop/main.blood</code></summary>

```blood file=shop/main.blood
namespace shop

@derive(typeo.Model)
@typeo.Model(collection: "items")
pub struct Item {
    @typeo.Model(id)
    pub id: typeo.Id<Item>,
    @typeo.Model(unique, min_len: 1)
    pub sku: str,
    pub name: str,
    @typeo.Model(min: 0)
    pub stock: i64 = 0,
    pub note: Option<str>,
}

/// Sells `pieces` of an item. The result is false if the stock is too small.
fn sell(id: typeo.Id<Item>, pieces: i64) -> bool needs { typeo.Store } fails { typeo.Error } {
    let f = Item.fields()
    let sale = Item.update_one(f.id.eq(id).and(f.stock.gte(pieces))).inc(f.stock, -pieces).run()?
    sale.matched == 1
}

fn run() needs { typeo.Store, std.sys.Stdio } fails { typeo.Error, std.sys.IoError } {
    typeo.sync_indexes([Item.spec()])?
    Item.delete_many(typeo.every()).run()?

    let bolt = Item.insert(.{ sku: "B-10", name: "Bolt", stock: 5 }).run()?
    for pieces in [3i64, 3] {
        let sold = sell(bolt.id, pieces)?
        std.sys.Stdio.write_out(if sold { "Sold $pieces\n" } else { "Not enough for $pieces\n" })?
    }

    let f = Item.fields()
    for item in Item.find(f.stock.lt(5)).sort(f.name.asc()).limit(20).all()? {
        std.sys.Stdio.write_out("${item.name}: ${item.stock}\n")?
    }
}

pub fn main() fails { mongo.Error, typeo.Error, std.sys.IoError } {
    provide { std.sys.Host } {
        let client = mongo.Client.connect(std.sys.Env.var("MONGO_URL") ?? "mongodb://localhost:27017")?
        defer client.close()
        let db = client.database("typeo_readme")
        provide { typeo.mongo.Live(db) } { run()? }
    }
}
```

</details>

**3. Run it:**

```sh
docker run -d --name typeo-mongo \
  -p 127.0.0.1:27017:27017 mongo:7
blood pkg lock
blood run shop.main
```

```text file=output
Sold 3
Not enough for 3
Bolt: 2
```

Now write `f.stok` in place of `f.stock`, and run `blood check`. The build stops.

## Know before you use it

- **Speed:** one document needs the same time as with the plain driver. A read of 1,000 needs 12% more, and an
  insert of 1,000 needs 78% more. See [Speed](docs/speed.md).
- **Servers:** typeo is tested with MongoDB 7 and 8. Atlas and sharded clusters are not tested. See [Limits](docs/limits.md).
- **Stability:** a new version does not break your program before 2.0. See [the exact promise](docs/upgrade.md#the-promise).

## Documentation

**Learn:** [Tutorial](docs/tutorial.md) · [Stock example](examples/stock) · [HTTP example](examples/orders) ·
[Coming from Mongoose](docs/mongoose.md)

**Do:** [Models](docs/models.md) · [Read](docs/read.md) · [Write](docs/write.md) · [Totals](docs/totals.md) ·
[References](docs/references.md) · [Indexes](docs/indexes.md) · [Transactions](docs/transactions.md) ·
[Tests](docs/tests.md) · [Raw BSON](docs/raw.md)

**Fix:** [Errors](docs/errors.md) · [Change a model](docs/change-a-model.md) · [Upgrade](docs/upgrade.md)

**Look up:** [Reference](docs/reference.md) · [Limits](docs/limits.md) · [Security](docs/security.md) ·
[Speed](docs/speed.md) · [How it works](docs/how-it-works.md)

[Contribute](CONTRIBUTING.md) · [Report a vulnerability](SECURITY.md) · [MIT license](LICENSE)
