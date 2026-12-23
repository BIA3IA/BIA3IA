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
circle shows its name and a click opens the list of my repositories. A new dragon needs its colours and
a seed in [src/dragons.ts](./src/dragons.ts), then `node grimoire/bake.ts` once to make the bitmap of its scales. The pictures on this page come from [src/guide.ts](./src/guide.ts). The root `README.md` and everything in `out/` are overwritten on every run.

## The circle

<picture><source media="(prefers-color-scheme: dark)" srcset="./out/guide-cuts-dark.svg"><img src="./out/guide-cuts-light.svg" width="100%" alt="The circle taken apart into the pictures it is made of"></picture>

GitHub ignores links inside a picture, so the circle is cut into about forty pictures that touch each other, and each
one has its own link. [src/tiles.ts](./src/tiles.ts) decides the cuts so that every rune stays under the link of its
project. The runes never move, because their links could not follow them.

<picture><source media="(prefers-color-scheme: dark)" srcset="./out/guide-families-dark.svg"><img src="./out/guide-families-light.svg" width="100%" alt="The runes of each family with the star that joins them"></picture>

Every family has a colour and lines that join its runes: green for the hackathons, blue for everything I did for the
Politecnico, violet for what is only mine, orange for Tommi. The dragons keep the colour of their eyes, so the lines
between them fade from one to the other. The family is a word in [config.ts](./config.ts), the colours are in
[src/svg.ts](./src/svg.ts).

When the page opens the circle draws itself, from the rim to the moon, in about four seconds. Every picture has its own
clock, so nothing in the drawing needs two of them to be exactly together. The rims of the runes turn while they appear
and then stop, because a browser draws a picture again at every frame as long as anything in it moves, and with almost
forty of them the page stuttered. After that the drawings take turns: the boat rocks, the eyes blink, the typewriter
types a few letters. The stars pulse too, one family after the other. Each movement lasts a couple of seconds out of
twelve, so the pictures are never all busy together, and after five minutes everything rests. How each drawing moves is
written next to it in [src/icons.ts](./src/icons.ts).
To keep it light each picture also has only its own pieces of the lines, without
masks, and the scales of the dragons are bitmaps. After changing the scales, `node grimoire/bake.ts` makes them again
(it needs `rsvg-convert` and ImageMagick). Whoever asked their system for less motion
gets the finished circle at once.

<picture><source media="(prefers-color-scheme: dark)" srcset="./out/guide-moods-dark.svg"><img src="./out/guide-moods-light.svg" width="100%" alt="Three runes: awake and glowing, calm, asleep and dim"></picture>

A rune glows for two weeks after my last commit on the default branch of its project, and goes dim after three
months without one. Private projects and the websites always look the same: the Action cannot read the first, and the second
have no repository to look at.

<picture><source media="(prefers-color-scheme: dark)" srcset="./out/guide-cat-dark.svg"><img src="./out/guide-cat-light.svg" width="100%" alt="The cat walks, sits, washes a paw, naps, and is black on Halloween"></picture>

The cat cannot walk from one picture to another, so it lives on the top one. In a bit more than a minute it walks, sits,
washes a paw, turns back and takes a nap. [src/cat.ts](./src/cat.ts) has its timetable.

The moon in the middle is tonight's. Its phase is computed, not downloaded, from the main terms in Meeus, *Astronomical
Algorithms*. When it is full the eyes of the dragons burn. On Halloween the cat is black.

## What is counted

- The contributions are the ones on my GitHub profile page, private ones included, and the marks on the rim of the circle
  are the same number day by day. The API returns a slightly smaller total, so it is only used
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
