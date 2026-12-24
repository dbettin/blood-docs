# Clot

Clot stops private things from bleeding into public repositories.

It reads what git is about to send, before git sends it: every new version of every file, folder and file names,
commit messages, author names, branches and tags. If it finds something from your private list, a key, an email
address or somebody's home folder, the push does not happen.

```
$ git push
clot: stopped. 1 thing here should not go public.

  a private name (line 1 of your list)
      notes/launch.md:1   0c9850ea91

Earlier commits are published too, so deleting it in a newer one is not enough: take it out of the
commit that added it. If something here is fine, run: git clot ok <id>
```

In that example the name was already gone from the newest version of the file. It was still in the history, and
the history is what gets published.

Notice what the answer leaves out. Clot tells you where, and which line of your list, and is built not to repeat
what it found, so that the answer itself does not become the leak.

## The part that reads your secrets can only print

Clot is written in [Blood](https://blood-lang.org), where a program has to declare what it may touch. This is
the whole permission slip of the part that reads and decides, in `package.blood`:

```
caps: [.Stdio]
```

It can read its input and write its answer. It cannot open a file, use the network, start a program or read your
environment. That is not a promise in a README: the compiler refuses to build a version that tries.

```
[check] rejected service_wiring: cannot provide `std.sys.Fs`: package does not declare capability `.Fs`
```

`sh test/powers.sh` builds four versions that each try something forbidden, and checks that all four are refused.

The other part, `git-clot`, is a shell script that asks git what is about to be sent and hands it over. A shell
script can do anything you can, so you have to trust that one. It is short enough to read in one sitting.

## Set it up

You need Blood 0.0.21 to build it.

```sh
blood build clot.main -o ./clot
```

Put `clot` and `git-clot` in a folder on your `PATH`, then:

```sh
git clot init        # makes your private list
git clot everywhere  # checks every push from this computer to a repository that strangers can read
git clot             # reads everything on your branches and tags: is it safe to publish?
```

`everywhere` is one entry in your global git settings and needs Git 2.54 or newer. Before each push, Clot asks the
other server for the repository the way a stranger would, without your sign-ins. If that opens, everything in the push
is read first. If the server wants a sign-in, the repository is private and Clot leaves it alone, so that one may hold
private names. It believes this only from GitHub, GitLab.com, Codeberg and Bitbucket, where a repository has one address.
For any other server, and when there is no clear answer within ten seconds, Clot reads.

With an older git, run `git clot install` in each repository. That checks every push from it, whoever can read it. In a
repository that has both, both run.

To switch `everywhere` off for one repository: `git config hook.clot.enabled false`. For all of them:
`git config --global --remove-section hook.clot`. To undo `install`, delete the `pre-push` hook that it made, usually in
`.git/hooks`.

Your list lives outside every repository, readable only by you: in `~/.config/clot/private.txt`, or in
`$XDG_CONFIG_HOME/clot`, or wherever `CLOT_HOME` points. One name on each line: clients, projects, people, places,
hosts.

```
Acme Corp
=stone
```

`Acme Corp` also matches `acme_corp`, `ACME-CORP`, `AcmeCorp`, `acme%20corp`, `Acme&nbsp;Corp`, names split over
two lines, and letters dressed up with accents or invisible characters. `&` and "and" count as the same. Write a name
with its apostrophe: `Sam's Boats` also finds `sams-boats`, but not the other way round. `=` matches whole words only,
so `=stone` leaves `milestone` alone.

## What it looks for

- names on your private list
- email addresses, including the ones in commits. GitHub's `noreply` addresses are fine, and so are examples such
  as `you@example.com` and names that belong to nobody, such as `git@`
- home folders, such as the one with your user name in it
- more than 200 kinds of keys and tokens, private keys, also in base64, and passwords inside web addresses. Also when
  JSON, a web address or a terminal's colours change the characters around them
- values that look random next to a name like `password` or `API_KEY`, or behind `--password`
- files that should never be public: `.env`, key stores, databases, shell history
- files it cannot look inside: archives, PDFs, old Office files, encrypted files

When it cannot check everything, the answer is no. A shallow clone, a missing object, a partial clone with a Git older
than 2.45, a grafts file, an empty list, a push it cannot read or an input that ends early all stop the push.

## Forks

Most of a fork is other people's work, with their addresses in it. If your copy knows the project it comes from as a
remote, on one of the four servers above or on SourceHut, Clot asks there what its branches and tags are now, and leaves
out what strangers can already read. If it stops at commits that are not yours, run `git fetch --all` and push again.

A file you changed still has most of its old lines. What strangers can read in the version yours is based on is no news,
as long as it stands between the same words. The same name in other words is, or in another file that is not an exact
copy, or when it was taken out before and comes back. So is a new version of a file such as `.env`. A key has to be the
same up to its end, over several lines too: many keys start alike, and a real one in the place of one for tests is news.

## When something is fine

```sh
git clot ok 0c9850ea91
```

That allows those exact bytes, and nothing else. Change one letter and Clot asks again. `allow.txt`, next to your
list, also takes `email you@example.org`, `email @example.org` and `file path/to/demo.db`. These count in all your
repositories.

## What it cannot do

- It guards against accidents, not against someone who wants to get around it. It runs on your computer, it trusts
  the git on it, and `git push --no-verify` skips every hook, this one too. For something nobody can skip, also
  turn on push protection on the server.
- It checks pushes. Making a private repository public is not a push. Read all of it first, pull requests too: run
  `git clone --mirror ADDRESS check`, and then `git clot` inside `check`.
- It sees what is in git. Issues, the texts of pull requests, releases and files in Git LFS are not.
- `git clot everywhere` counts a push to a folder as private, even if you serve that folder to the world.
- On a server that shows strangers nothing, or gives them no answer just then, Clot goes by what you can see there. What is
  on one of its branches already is not read again, even if that branch is hidden from others.
- `git clot everywhere` works for every program that uses a new enough git with your settings. A program that brings its
  own older git passes over it without a word. The ones it knows are named when you switch it on, and `git clot install`
  works with all of them. With that one, each submodule needs its own hook.
- It cannot see what is in a picture, or the place stored inside a photo.
- An ordinary word used as a password looks like an ordinary word, and so do a few words in a row. Put them on your
  list. A password behind a short option such as `-p` is not seen either.
- Some harmless texts look like keys: random values in tests, words of other languages behind the start of a key,
  base64 inside base64. `git clot ok` lets them through.
- It knows the keys that hurt most, not every key there is. [gitleaks](https://github.com/gitleaks/gitleaks)
  knows more. Run both.
- Blood had its first public release in December 2026, and Clot is as young as that.

## How it is tested

- Random tests plant names and keys in 2,500 places, spelled many ways. Clot has to find each one, and must not
  give it away in its answer.
- What Clot is given to read is cut off after every single byte. None of the pieces may pass.
- Real pushes with real git, including replaced and grafted commits, line breaks inside what is pushed, false notes
  about the remote, merges, deleted files, the same folder in two places and SHA-256 repositories. After each push in
  a busy history, every object that is new on the other side must have been handed to Clot in that same push.
- A small Git server with an open door, a locked one, one that only answers with errors, one that does not answer at all
  and one that shows you more than strangers. Forks of projects that have moved on, are private, or took something back.
- Every program that a check needs, apart from git itself, is broken, one at a time: it fails, or it does nothing and says
  that all is well. None of them may open the door.
- 10,000 random secrets under a name like `API_KEY`: at most 2 in 100 may slip through.

```sh
blood test
sh test/e2e.sh
sh test/powers.sh
```

[MAINTAINING.md](MAINTAINING.md) says how to change it and what to check.

A history of 7,600 commits and 117,000 objects takes 29 seconds of computing on a laptop. A normal push takes a moment.

## Licence

MIT
