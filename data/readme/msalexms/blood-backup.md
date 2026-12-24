# blood-backup

**Daily config backups for Blood.** Copies an app's config files into `<config>/backups/<day>` once a day, keeps the newest days, and restores single files. Ported from [ams-term](https://github.com/msalexms/ams-term).

Requires Blood 0.0.19. Blood is pre-alpha, so expect this library to change with it.

## Install

In your `package.blood`:

```blood
deps: [
    Dep { name: "backup", source: .Git { url: "https://github.com/msalexms/blood-backup", tag: "v0.1.0" }, caps: [.Clock, .Fs] }
]
```

Then run `blood pkg lock`.

## Use

```blood
// `config` is your app's config folder. Call this on every start.
let day = backup.today()?
let files = ["sessions.toml", "settings.toml"]
let secrets = [backup.Secret { file: "settings.toml", key: "agent_token" }]
let _ = backup.backup_config(config, files, secrets, day, backup.KEEP)?

for b in backup.list_backups(config)? {
    // newest first: b.day, b.path, b.files
}

// The replaced file, if it differed, is kept as `settings.toml.before-restore`.
let saved = backup.restore_file(config, "2026-12-01", "settings.toml")?
```

## API

| API | What it does |
| --- | --- |
| `today` | Today's local date as `YYYY-MM-DD` |
| `is_day` | Whether a name is a real `YYYY-MM-DD` date |
| `backup_config` | Makes the day's backup if there is none, then prunes; returns the new folder |
| `list_backups` | Every dated backup and its files, newest first |
| `restore_file` | Restores one file, keeping the current one; returns where it was kept |
| `redact` | Blanks one TOML string value in a text |
| `KEEP` | 7, the number of days ams-term keeps |

## Behaviour

- A backup is built in `<day>.tmp` and renamed into place. If none of the files exist, nothing is created.
- Pruning removes only folders named as a real date. Other files and folders are left alone, and so is the backup just made.
- `secrets` are blanked in the backup, so restoring such a file brings back an empty value. The previous file, with its secret, stays in `.before-restore`.
- `redact` handles a `key = "value"` line, not quoted keys, inline tables or multi-line strings.
- `.before-restore` copies are never overwritten or pruned.

## Develop

```sh
blood test
```

## License

MIT, see [LICENSE](LICENSE).
