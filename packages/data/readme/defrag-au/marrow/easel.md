# Marrow

Shared Blood packages: the parts more than one project draws on.
Named for where blood is made.

| Package | What it is |
| --- | --- |
| `solids` | Closed, painted solids to build a piece from (blocks, beams, bars, balls, hoops, sheets, turned and lofted shapes, bent bars), the checks that they have no holes and are right side out, and the mesh file they are written to |
| `easel` | Draws a solid to a picture, with any face seen from behind in red, and holds the stories: a named solid, and whether it is meant to be sound |
| `stories` | The storybook: a window on a list of stories, or pictures of them without one |
| `solid-stories` | The storybook of every shape in `solids`: a program, not for other projects to fetch |

`easel` and `solids` ask for nothing beyond Blood itself. `stories` draws its window with Blood's own
`ui`, and `package.lock` here takes Blood 0.0.21.

```sh
blood test
blood map 'solids.*' --docs
```

## The storybook

```sh
stories/build.sh                          # macOS; builds .tmp/stories
.tmp/stories                              # a window: drag turns, scroll nears, Up and Down change story
.tmp/stories list                         # each story, and what the checks say of it
.tmp/stories hoop .tmp/hoop.png           # one picture, no window
.tmp/stories all .tmp/pages               # every picture, into a folder that exists
```

A new shape in `solids` gets a story in `easel/story.blood`. The tests hold every story to what it
says of itself: sound, or broken on purpose.

For a book of your own pieces, write a package whose `main` calls
`stories.told("Title", your_stories, std.os.args())`, as `solid-stories` does, and build it from
your workspace with `stories/build.sh <your.main> <where to>`. Its `package.blood` needs what
`solid-stories/package.blood` has.

## Using a package

In the project's `package.blood`, with the tag you want:

```blood
Dep {
    name: "solids"
    caps: []
    source: .Git { url: "https://github.com/defrag-au/marrow", tag: "v0.1.0", path: "solids" }
}
```

Then `blood pkg lock`.

## Changing a package and its user together

Released Blood has no override for a Git dependency. A workspace in a folder above both checkouts
does the job:

```blood
// workspace.blood, beside `marrow/` and `your-project/`; not committed anywhere
Workspace { members: ["marrow/solids", "your-project/app"] }
```

While you work, take `source` out of the `Dep`, so it is found by name, and run `blood` from that
folder. Put `source` back, with the new tag, before committing.

A Blood built with local links (a patch of ours, not in any release) needs none of that. In the
project, leave `package.blood` as it is and link the folder in; delete the link to go back:

```sh
mkdir -p .blood/local && ln -s /path/to/marrow/solids .blood/local/solids
```

## Licence

Either of [MIT](LICENSE-MIT) or [Apache-2.0](LICENSE-APACHE), whichever you prefer.
