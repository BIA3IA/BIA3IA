# How the grimoire works

The profile page is made of SVG files drawn by a small TypeScript program with no dependencies. A
[GitHub Action](../.github/workflows/grimoire.yml) runs it twice a day, counts again, and commits the new pictures.

```sh
node grimoire/main.ts            # count and draw, needs Node 24 and a logged in gh
node grimoire/main.ts --cached   # draw again from the last count, without network
node --test grimoire/test/*.test.ts
```

Words, projects and dragons are in [config.ts](./config.ts). A new project needs a line there and a drawing in
[src/icons.ts](./src/icons.ts), and it finds its own place in the circle. Without an `href` it counts as private: the
circle shows its name and a click opens the list of my repositories. A new dragon needs its colours in
[src/dragons.ts](./src/dragons.ts). The root `README.md` and everything in `out/` are overwritten on every run.

## The circle

GitHub ignores links inside a picture, so the circle is cut into about thirty pictures that touch each other, and each
one has its own link. [src/tiles.ts](./src/tiles.ts) decides the cuts so that every rune stays under the link of its
project. The rims of the runes turn, but the runes stay where they are, because their links could not follow them.

When the page opens the circle draws itself, from the rim to the moon, in about four seconds. Every picture has its own
clock, so nothing in the drawing needs two of them to be exactly together. Whoever asked their system for less motion
gets the finished circle at once.

A rune glows for two weeks after my last commit on the default branch of its project, and goes dim and still after three
months without one. Private projects always look the same, because the Action cannot read them.

The cat cannot walk from one picture to another, so it lives on the top one. In a bit more than a minute it walks, sits,
washes a paw, turns back and takes a nap. [src/cat.ts](./src/cat.ts) has its timetable.

The moon in the middle is tonight's. Its phase is computed, not downloaded, from the main terms in Meeus, *Astronomical
Algorithms*. When it is full the eyes of the dragons burn. On Halloween the cat is black.

## What is counted

- The contributions are the ones on my GitHub profile page, private ones included, and the marks on the rim of the circle
  are the same number day by day. The API returns a slightly smaller total, so it is only for
  when the page cannot be understood. When the page does not answer, the last count stays.
- The six moons at the bottom compare my merged pull requests with all the merged ones, bots included.
- Of the private repositories only the dragons are read, and only the number of my commits is kept, merges left out.

## The private counts

The token of the Action cannot see private repositories, so without anything else those counts stay at their last known
value. To keep them moving, add a repository secret called `GRIMOIRE_TOKEN`: a fine-grained token limited to the
three dragons, with read-only access to contents and metadata. If it expires, the page goes back
to the last known values and the rest keeps updating.

## Fonts

Libre Caslon Display and Alegreya, both under the SIL Open Font License, cut down to the characters used here. The licences
are in [fonts](./fonts).
