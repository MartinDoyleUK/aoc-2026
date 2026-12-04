# Advent of Code 2026

This repo is to store my [Advent of Code](https://adventofcode.com/) submissions for 2026. It is written in TypeScript, which Node runs directly with no build step, and has been setup to provide a live-reloading tester against expected results for each day.

## Setup

You will need Node 26 (the version is in `.node-version`, which [fnm](https://github.com/Schniz/fnm) and similar tools pick up) and [pnpm](https://pnpm.io/) 12. Just use `npm i -g pnpm` to get setup with it. Then clone with the inputs and install the dependencies:

```bash
git clone --recurse-submodules git@github.com:MartinDoyleUK/aoc-2026.git
cd aoc-2026
pnpm i
```

If you cloned without `--recurse-submodules`, run `pnpm sub:init` to fetch the inputs.

> [!IMPORTANT]
> The `inputs` folder is a submodule pointing at a private repository, because Advent of Code do not want people sharing inputs. If you are not me you will not be able to fetch it: set up your own `inputs` folder in the root directory instead, either as your own private submodule or as a local folder excluded in `.gitignore`.
>
> In the `inputs` folder, there should be a folder for each day and also a `TEMPLATE` folder to clone every day.
>
> Here's an example subfolder structure:
>
> ```
> <rootDir>
>  └─ inputs
>    └─ 01
>      ├─ data-01.txt
>      ├─ data-02.txt
>      ├─ test-data-01.txt
>      └─ test-data-02.txt
> ```

## Starting a new day

`pnpm new-day` sets up the next day: it copies `src/puzzles/TEMPLATE.ts` to `src/puzzles/<NN>.ts` and `inputs/TEMPLATE/` to `inputs/<NN>/`, ready for the puzzle input and the examples to be pasted in. `pnpm new-day <number>` sets up a specific day. It never overwrites a day that is already there.

## Running

`pnpm solve` runs the latest puzzle; `pnpm solve <number>` runs a specific day, e.g. `pnpm solve 10` will run day 10's puzzle; and `pnpm solve all` (or `pnpm start`) runs all of the days' tasks.

## Developing

One task does it all: it runs the latest puzzle, then runs it again whenever anything in `src/` or `inputs/` changes.

```bash
# Watch src/ and inputs/ and automatically re-run the latest puzzle
pnpm dev
```

If you want to live-run a specific puzzle then you can run `pnpm dev <number>`, e.g. to live-run day 3's puzzle you would run `pnpm dev 3`.

> [!TIP]
> I run the "dev" task in a terminal within VSCode, so I can see the live results as I type.

## Checking

```bash
pnpm lint            # Oxlint, the TypeScript type check, and an Oxfmt formatting check
pnpm lint:fix        # fix what Oxlint can, format everything with Oxfmt, then type check
pnpm format          # format everything with Oxfmt
pnpm test            # unit tests for src/utils/ (Vitest)
pnpm test:coverage   # the same, held to 100% coverage
```

For lint errors and formatting as you type, install the [Oxc extension](https://marketplace.visualstudio.com/items?itemName=oxc.oxc-vscode) for VSCode. The settings in `.vscode/` make it format and fix on save.

## Committing

`pnpm commit "<message>"` fixes what lint can, runs the tests with coverage, then commits and pushes the `inputs` submodule followed by this repository, both straight to `main`.

## Switching machines

If a day was set up on one machine but the work carried on on another, clear this machine and catch up:

```bash
pnpm discard   # stash every uncommitted change, here and in inputs
pnpm sync      # pull the latest of this repo and inputs
```

`pnpm discard` lists everything it is about to stash, including untracked files, and only goes ahead once you type `discard`. Nothing is deleted: `git stash pop` in a repo brings its changes back, and `git stash drop` clears them for good. Ignored files such as `node_modules` are left alone. Popping after a sync can clash with files the sync brought in; git keeps the stash when that happens, and `git stash show -p --include-untracked` shows what is in it.

`pnpm sync` refuses to start while anything is uncommitted. It only fast-forwards, so it stops rather than merge if this machine has commits GitHub doesn't, and it leaves `inputs` on `main` ready for `pnpm commit`. If `pnpm-lock.yaml` changed it runs `pnpm install` too.
