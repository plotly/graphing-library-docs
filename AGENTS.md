# AGENTS.md

Orientation for AI agents and people who work in this repository.

This repository builds the Plotly graphing library documentation from markdown pages, committed figure artifacts and an Astro Starlight site. The design comes from [RFD #141](https://plotly.atlassian.net/wiki/spaces/PLOTLY/pages/2383347713). The Jekyll site that this replaces is in the `jekyll-final` tag.

Read [README.md](README.md) for how the pieces fit together and [CONTRIBUTING.md](CONTRIBUTING.md) for the step-by-step processes.

## Rules

- Node 22.18 or later runs the TypeScript scripts directly. Write every script, executor, plugin and component in TypeScript, with erasable syntax only.
- Run `npm run ci` before you finish. It type-checks, checks formatting, compares every example with its artifact, builds the site, and checks the redirects and the links.
- Never edit a file under `artifacts/` by hand. Change the example, then run `npm run examples:accept -- <page>`.
- Run `examples:accept` with the Node release that the artifacts record, because another release rewrites the `node` field of every artifact.
- Declare every variable in an example with `const` or `let`.
- Do not set zero margins on a 3D scene.
- The figure reference pages come from the plotly.js schema in `lib/reference/`. Do not add reference files under `content/`.
- The R, ggplot2, Julia, MATLAB, F# and C# tutorials under `legacy/` are generated snapshots. Never edit them by hand. Refresh a library with `bin/import-legacy.ts`.
- The Python tutorials came from `doc/python` in the plotly.py repository through `bin/import-python.ts`. Every page under `content/plotly_py/` is authored here now. Do not re-import a page over local edits. Python examples run in `executors/python/`, and a page is a notebook, so each example runs after the earlier fences on the page.
