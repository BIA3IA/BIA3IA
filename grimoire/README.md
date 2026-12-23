# How the grimoire works

The profile page is made of SVG files drawn by a small TypeScript program with no dependencies. A
[GitHub Action](../.github/workflows/grimoire.yml) runs it twice a day: it counts again, draws everything again and
commits the pictures that changed.

```sh
node grimoire/main.ts            # count and draw, needs Node 24 and a logged in gh
node grimoire/main.ts --cached   # draw again from the last count, without network
node --test grimoire/test/*.test.ts
```

The root `README.md` and everything in `out/` are overwritten on every run.

## What changes by itself

- **The sky.** There is a star for each day of the last year, bigger when I did more. The moon has tonight's phase,
  computed from the main terms in Meeus, *Astronomical Algorithms*.
- **The cards.** A card with a repository behind it glows for two weeks after my last commit on its default branch,
  with two lights that run along its edge. A new public repository of mine gets a card on the next run, with an arcana
  that nobody has yet and an eye as its drawing. There is room for seven like that, the newest ones. If a repository
  becomes private its card loses the link and gets a lock on its back, and if it comes back public it opens again.
- **The dragons.** In the cave each one has the number of my commits in its repository. When the moon is full their eyes
  burn.
- **The potions.** They are the six PoliNetwork repositories where I merged the most pull requests. The level is my part
  of all the merged ones, bots included, so a bottle can also go down when the others work more than me.

## Adding a card

A new public repository needs nothing, unless a card already has its name. To choose its name, its arcana and its drawing, or to add something private or
that isn't a repository, write a line in [config.ts](./config.ts):

```ts
{ name: "Spendemon", icon: "coin", card: 15, href: "https://github.com/BIA3IA/spendemon" },
```

`card` is the number of the major arcana, from 0, The Fool, to 21, The World. The drawings are in
[src/icons.ts](./src/icons.ts), each with the way it moves. Repositories that should never get a card are in `IGNORED`.

My own projects are the major arcana. The other three families are suits: swords for the Politecnico, wands for the
hackathons, hearts for Tommi, and there the order in `config.ts` is the number of the card.

## Cards that turn over

All the cards turn over now and then, each at its own moments. A public one has a moon on its back, and a click opens
its project. If a card brought you here it has a lock instead: its project is private, so there is nothing to open.

## Links in a picture

GitHub ignores links inside a picture, and it removes scripts. So every card and every potion is a picture of its own
with its own link, and they touch each other to look like one scene, from the sky down to the cave under the floor. On a
phone the same pictures are drawn again with larger names, and four cards fit in a row instead of seven. It is always
night, on a light page too.

The names on the cards are drawn as shapes taken from [fonts/glyphs.json](./fonts/glyphs.json). Thirty pictures with
their own copy of the font would weigh much more.

The cards take turns to move, one after the other a second apart, each for a few seconds out of thirty-four, and after
five minutes they rest. The lights around the recent cards move with their card and stay lit in between. The sky, the
potions and the scroll above them, Ryuk and the cave never stop. Whoever asked their system for less motion gets
everything still.

A picture is drawn again from scratch at every frame while anything in it moves, so what makes the page slow is how many
pictures move together. That is why nothing on a card may be endless.

## Ryuk

He is my cat. He looks at you, looks at the vial, gives it two pats, looks at you again and pushes it off the shelf. It
floats back up whole, and after 24 seconds he starts again. [src/ryuk.ts](./src/ryuk.ts) has his timetable.

## What is counted

- The contributions are the ones on my GitHub profile page, private ones included. The API returns a slightly smaller
  total, so it is only used when the page cannot be understood. When the page does not answer, the last count stays.
- Of the private repositories only the dragons are read, and only the number of my commits is kept, merges left out.

The token of the Action cannot see private repositories, so without anything else those counts stay at their last known
value. To keep them moving, add a repository secret called `GRIMOIRE_TOKEN`: a fine-grained token limited to the three
dragons, with read-only access to contents and metadata. If it expires, the page goes back to the last known values and
the rest keeps updating.

## Dragons

The same three fly around the moon and look at you from the cave. In the sky a wing is made of two flat pieces, the arm
and the hand, turned in space like real ones and then flattened: [src/wings.ts](./src/wings.ts) has the sums, and
[src/flight.ts](./src/flight.ts) the rounds of everybody who flies.

When two of them cross, the smaller one is farther away and goes behind. A picture cannot reorder what it has drawn, so
each dragon is there twice, in a far layer and in a near one, and only one of the two shows. If you change a round, a
test says whether two layers are still enough for their bodies.

A new dragon needs a line in [config.ts](./config.ts), its colours and a seed in [src/dragons.ts](./src/dragons.ts),
its colours, horns and round in [src/wings.ts](./src/wings.ts), and then `node grimoire/bake.ts` once. That makes the
bitmaps of its scales and of its iris, which are too many shapes to draw at every frame, and it needs `rsvg-convert` and
ImageMagick. The face of
the moon is a bitmap for the same reason, made by the same script. On a desktop the cave has room for three, so a
fourth also needs narrower eyes (`WIDE`).

## Fonts

Libre Caslon Display and Alegreya, both under the SIL Open Font License, cut down to the characters used here. The
licences are in [fonts](./fonts).
