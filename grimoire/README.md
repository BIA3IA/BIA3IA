# How the grimoire works

The profile page is made of SVG files drawn by a small TypeScript program with no dependencies. A
[GitHub Action](../.github/workflows/grimoire.yml) runs it twice a day, counts again, and commits the new pictures.

```sh
node grimoire/main.ts            # count and draw, needs Node 24 and a logged in gh
node grimoire/main.ts --cached   # draw again from the last count, without network
node --test grimoire/test/*.test.ts
```

Words, projects, dragons and sealed pages are in [config.ts](./config.ts), and a new project draws its own seal. A new
dragon also needs a constellation in [src/dragons.ts](./src/dragons.ts). The root `README.md` and everything in `out/`
are overwritten on every run.

## What is counted

- My commits on the default branch of public repositories: mine, PoliNetwork's, and the ones of other people where I
  committed. Merges and forks are left out, and a commit in two repositories counts once.
- Hours and days are in Milan time.
- The six moons at the bottom compare my merged pull requests with all the merged ones, bots included.
- Of the private repositories, only the ones named in `config.ts` are read, and only their number of commits is kept.
  Each one is a small star around a dragon or a number on a sealed page, and none is in the other charts.
- The moon phases are computed, not downloaded, from the main terms in Meeus, *Astronomical Algorithms*.

## The private counts

The token of the Action cannot see private repositories, so without anything else those counts stay at their last known
value. To keep them moving, add a repository secret called `GRIMOIRE_TOKEN`: a fine-grained token limited to the
private repositories in `config.ts`, with read-only access to contents and metadata. If it expires, the page goes back
to the last known values and the rest keeps updating.

## Fonts

Libre Caslon Display and Alegreya, both under the SIL Open Font License, cut down to the characters used here. The licences
are in [fonts](./fonts).
