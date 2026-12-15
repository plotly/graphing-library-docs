# Updating the documentation

This guide describes each process for changing the documentation in this repository. Each process is a short list of steps. Run every command from the repository root unless a step says otherwise.

The guide grows as the pipeline covers more cases. If a process is missing, add it here in the same form.

## Before you start

1. Install Node 22.18 or later. That release runs TypeScript files without a build step.
2. Install [uv](https://docs.astral.sh/uv/) to run the Python examples.
2. Run `npm install`.

The first run of an example that loads a dataset needs network access. So does the first build for each plotly.js release, because `npm pack` downloads the package that holds the figure reference schema. Downloads are cached under `.cache/` and later runs work offline.

## The pieces

| Piece | Where | What it is |
| --- | --- | --- |
| Pages | `content/<library>/<section>/<page>.md` | Markdown with YAML front matter. The only thing authors write. |
| Section pages | `content/<library>/<section>/index.md` | A page whose front matter lists its child pages in `children`. |
| Artifacts | `artifacts/<library>/<section>/<page>/<example>.json` | One JSON file per executed example. Written only by the `accept` command. |
| Registry | `registry.json` | Each documentation source and its status: hosted, legacy or linked. Holds the plotly.js version pin. |
| Commands | `bin/examples.ts` | The `check`, `accept` and `list` commands. Manages artifacts and hands each fence to the executor for its language. |
| Executors | `executors/` | One per library. `plotly_js.ts` runs JavaScript fences. The executors have no version. They live in this repository, and their output is the artifacts, so a change in their behavior shows up as artifact changes in the check. |
| Static files | `public/` | Images and scripts that both sites serve as-is. |

## How a page is written

Front matter holds `name`, `description`, `permalink` and `thumbnail`. Add `redirect_from` when the page replaces an old URL. Add `added_in` when every example on the page needs the same release. Add `status: deprecated` and `superseded_by` when the page is retired.

A page's examples are fenced code blocks. The fence language decides whether the block runs:

| Fence | What happens |
| --- | --- |
| ```` ```javascript ```` | The executor runs it. Its output is an artifact. The site draws the figure from the artifact. |
| ```` ```javascript added_in=4.1.0 ```` | Same, and the artifact and the page record the release that introduced it. |
| ```` ```javascript browser ```` | Runs in the reader's browser only. Use it for large-data demos that generate their points. No artifact. |
| ```` ```javascript norun ```` | Shown as code. Never executed. Use it for partial snippets. |
| ```` ```javascript hide_code ```` | Executed and drawn, with the code hidden. |
| ```` ```python ```` | The Python executor runs it, after the earlier fences on the page. Its output is an artifact. |
| ```` ```python setup ```` | Runs for the later examples, but shows no figure and has no artifact. Use it for a fence that displays a table or defines data. |
| Any other language | Shown as code. Never executed. |

Each example must run on its own. Do not rely on a variable from an earlier example on the same page. Write modern JavaScript: `const` and `let`, arrow functions, template literals. Write `{{plotlyjs_version}}` where a page shows the pinned plotly.js release, for example in a CDN link. The content loader replaces it, so a version bump needs no page edit. Declare every variable. An assignment to a name that no `const`, `let` or `function` declares creates a global variable, which works in the browser and in the executor but leaks into the page. Run `npm run format` before you commit. It formats every `javascript` fence with Biome in the plotly.js style, and CI fails on an example that is not formatted.

An artifact holds only what the first `Plotly.newPlot` call draws. The executor refuses an example that changes the figure afterward, with `Plotly.restyle`, `Plotly.addFrames`, an event handler, a timer or a second plot. Mark such an example `browser`. Update menus, sliders and fixed axes are not behavior of this kind, because plotly.js drives them from the figure, so they stay artifacts.

Do not set zero margins on a 3D scene. The scene then overflows its area and the corners of the box are clipped. Leave the margins at plotly.js's default, as the current site's 3D examples do.

The executor seeds `Math.random` from the page and the example's name, not from its code. Editing, formatting or modernizing a random example leaves its data unchanged, so the artifact diff shows only what you changed. Renaming the heading above the fence changes the seed, and the artifact is renamed at the same time, so that diff is expected.

An example whose data, layout or config holds a function, such as a custom modebar button with a `click` handler, cannot be an artifact. Mark its fence `browser`. The executor refuses it with a message that names the path.

An interactive example that needs buttons runs as a `browser` fence. Put the buttons in a paragraph with the class `example-controls` above the fence, call the fence's top-level functions from their `onclick` attributes, and end the fence with a call that draws the first figure. Top-level functions in a `browser` fence are reachable from the page.

The nearest heading above a fence names its artifact. `## Stacked Bar Chart` gives `stacked-bar-chart.json`. Two fences under one heading get numbered suffixes.

## Process 1: Change an existing example

1. Edit the fence in the page.
2. Run `npm run format` and then `npm run examples:check -- content/<path to page>.md`.
3. Read each finding. The check names the example, the JSON path that changed, and the old and new values.
4. If a change is not intended, fix the example and return to step 2.
5. Run `npm run examples:accept -- content/<path to page>.md`.
6. Run `npm run build` and look at the page.
7. Commit the page and the artifacts that changed.

The artifact diff in the pull request shows exactly which figures moved. A reviewer reads that diff, not the code, to see what the change did.

## Process 2: Add an example to a page

1. Add a heading and a fence at the place in the page where the example belongs.
2. Add `added_in=<version>` to the fence if the example needs a release newer than the first release of the current major.
3. Run `npm run examples:accept -- content/<path to page>.md`. The check would only report the artifact as missing, so go straight to accept.
4. Make sure that the output lists the new example as `created` and every other example as `unchanged`.
5. Run `npm run build` and look at the page.
6. Commit the page and the new artifact.

## Process 3: Add a page

1. Create `content/<library>/<section>/<page>.md` with front matter and examples.
2. Choose a `permalink` that ends with a slash, for example `javascript/pattern-fills/`.
3. Add the page's file name, without `.md`, to the `children` list of the section's `index.md`, at the position where the page belongs.
4. Run `npm run examples:accept -- content/<path to page>.md`.
5. Run `npm run build`. The sidebar, the section's cards, the breadcrumbs and the page outline come from the files, so no other file changes.
6. Run `npm run check:redirects`.
7. Commit the page, its artifacts and the section page.

A page that no section lists still builds and has a URL, but it appears nowhere in the navigation.

## Process 4: Add a section

1. Create `content/<library>/<section>/index.md` with `name`, `description`, `permalink`, `thumbnail` and an empty or filled `children` list.
   Add `summary` to show a sentence under the section heading on the library's overview.
2. Add `<section>/index` to the `children` list of the library's root page, `content/<library>/index.md`.
3. Add pages with Process 3.

## Process 5: Reorder, hide or remove a page

1. To reorder, move the page's line in the section's `children` list.
2. To hide a page without deleting it, remove its line from the `children` list. The page still builds at its URL.
3. To remove a page, delete its file, delete its artifact directory, and remove its line from the `children` list. Add the old permalink to `redirect_from` on the page that replaces it, so the old URL still resolves.
4. Run `npm run check:redirects` after `npm run build`.

## Process 6: Rename an example

1. Change the heading above the fence.
2. Run `npm run examples:accept -- content/<path to page>.md`. It creates the artifact under the new name and removes the old one as an orphan.
3. Commit the page and both artifact changes.

The check command reports the same situation as one missing artifact and one orphan. Both messages name the accept command to run.

## Process 7: Add a guide

Guides are prose pages with illustrative code. Their fences are never executed.

1. Write the page as in Process 3, with every code fence marked `norun`.
2. Put images under `public/` and reference them by their site path, for example `/all_static/images/<guide>/<image>.png`.
3. Add the page to the `children` list of `content/<library>/guides/index.md`.
4. Run `npm run build`.

To bring a guide over from the Jekyll site, run `node bin/import-guide.ts <jekyll guide .md> content/<library>/guides/<page>.md`. The importer keeps the front matter fields the site uses, drops a leading title that repeats `name`, and marks every `js` and `javascript` fence `norun`.

## Process 8: Bring an example suite over from the Jekyll site

1. Extract the Jekyll site from its tag with `git archive jekyll-final _posts | tar -x -C <scratch directory>`. Then find the suite's index file under `<scratch directory>/_posts/plotly_js/<section>/`. It is the file whose body contains `where:"suite"`. The suite's examples sit beside it or in a directory below it.
2. Run `node bin/import-jekyll.ts <that index file> content/<library>/<section>/<page>.md`.
3. The importer rewrites each example from ES5 to modern JavaScript with `lib/modernize.ts`, which uses lebab: `const` and `let` for `var`, arrow functions, template literals and shorthand properties. Lebab leaves a `var` it cannot prove safe to convert, for example the same loop variable declared twice in one scope. Convert those by hand.
4. Read the importer's output. An example the Jekyll page embedded through a CodePen iframe keeps its code as a `browser` fence. The importer names any example that had no code at all; rewrite those by hand.
5. Add the page with steps 3 to 7 of Process 3.
6. If an example fails to execute, read the message. The usual causes are a helper the executor does not provide, a call other than `Plotly.newPlot`, or prose stored as code. Rewrite the example, or mark the fence `norun` or `browser`.

## Process 9: Change the plotly.js version

1. Edit `current` for `plotly_js` in `registry.json`.
2. Run `npm run examples:accept` with no page argument. Every example runs again against the new pin.
3. Read the output. Each artifact is `unchanged` or `rewritten`. A rewritten artifact means the new release changed an example's output, which is either an improvement to keep or a regression to report.
4. Run `npm run build`.
5. Commit the registry and every artifact that changed.

The figure reference pages follow the same pin. The build downloads the schema for that release, so no reference file changes. If the build warns that a key is missing from `reference/orderings.json`, add the key at the position where it belongs. The site loads the version in the registry. An artifact records the version it was accepted against. When the two differ, `npm run examples:check` passes with a warning for each artifact until it is accepted again.

## Process 10: Preview a change

1. Run `npm run dev` for a dev server with reload on save, at http://localhost:4321.
2. Run `npm run build` only to check the production output, for example before a release. `npx astro preview` serves it.

The dev server picks up new, changed and removed pages on its own. It rebuilds the sidebar only when it restarts, so restart it after changing a `children` list or `registry.json`.

If a page keeps showing old content after a rebuild, reload it. A link that changes only the part of the URL after `#` does not reload the page.

## Process 11: Preview on GitHub Pages

1. Push the branch. The workflow `.github/workflows/preview.yml` builds the site and deploys it.
2. Open the URL that the deploy job prints.

The preview is served from a subpath, such as `/graphing-library-docs/`. The workflow sets `DOCS_SITE` and `DOCS_BASE`, and the site prefixes every internal link, image, redirect and script with the base. Production builds set neither variable and keep the base `/`.

To test a preview build on your machine, run `DOCS_SITE=https://example.github.io DOCS_BASE=/graphing-library-docs/ npm run build`. Then run `DOCS_BASE=/graphing-library-docs/ npm run check:redirects`.

In page content, write internal links and image paths as root-absolute paths, such as `/javascript/bar-charts/`. A relative path or a full `https://plotly.com/...` URL does not get the base. In a component, wrap a hand-built path with `withBase` from `src/lib/with-base.ts`.

## Process 12: Change a figure reference page

The figure reference is code, not content. Each page comes from the plotly.js schema of the release in `registry.json`.

1. To change how an attribute reads, edit `lib/reference/render.ts`.
2. To add, remove or rename a page, edit `lib/reference/pages.ts`. A removed page needs an entry in `referenceRedirects`. To add a language, add it to `REFERENCE_LANGUAGES` and to the wording table in `lib/reference/render.ts`, and write its introduction in `lib/reference/intros.ts`.
3. To change the order of attributes, edit `reference/orderings.json`.
4. To change the text on the single page or on the reference index, edit `lib/reference/intros.ts`.
5. Run `npm run build`, then `npm run check:redirects`, and look at a trace page and a layout page.

## Process 13: Fix a broken link

1. Run `npm run build`, then `npm run check:links`.
2. Read each finding. It names the link, the reason and the pages that hold it.
3. If the target page is missing, correct the link in the page. If an anchor is missing, link to the id that the heading really has. Starlight writes `Auto-fit` as `auto-fit`.
4. If another build serves the target, such as a plotly.py tutorial, or the page is not migrated yet, add its path to `link-check.json` with a reason. The `skipSources` list names the legacy tutorials, whose own links the check does not read. A missing page under a listed prefix is not broken. A page that exists is still checked.
5. To check external URLs, run `npm run check:links -- --external`. The pass is slow, and a rate-limited server can answer with an error, so CI does not run it. The command counts only 404, 410 and failed connections as broken.

## Process 14: Refresh a legacy library

The legacy tutorials are snapshots, so this process is rare.

1. Clone the `built` branch of the upstream repository into a scratch directory outside this repository, for example `git clone --depth 1 -b built https://github.com/plotly/plotly.r-docs`.
2. Run `node bin/import-legacy.ts <library> <clone>`. The library is `r`, `ggplot2`, `julia`, `matlab`, `fsharp` or `csharp`. The R repository holds `r` and `ggplot2`, and the .NET repository holds `fsharp` and `csharp`.
   The command sends a HEAD request for each card image on images.plot.ly. If an image does not exist, the command prints a note and leaves the image out.
3. Run `npm run build`, then `npm run check:redirects`. Look at one page that draws figures.
4. Commit `legacy/<library>/`.

Do not edit a file under `legacy/` by hand. A later import replaces it.

## Process 15: Bring a plotly.py section over

1. Run `node bin/import-python.ts <plotly.py checkout>/doc/python --sections=<display_as value>`, for example `--sections=statistical`. A page that exists is kept.
2. Read the importer's output. It lists the packages that made it mark fences `norun`.
3. Run `node bin/examples.ts accept --mark-unshown --mark-unrunnable <the new pages>`. The command writes an artifact for each example. It adds `setup` to a fence that shows no figure. It adds `norun` to a fence that fails, for example one that needs Kaleido, a widget or a local file, and it prints the error. Read each `norun` that the command adds, because a failure can also point to an example that needs a fix.
4. For each failure, fix the example. The usual causes are a package that is missing from `executors/python/pyproject.toml`, a figure that depends on a download that fails, and a fence that shows more than one figure inside a loop.
5. Run `npm run ci`, and look at the pages.
6. Commit the pages and the artifacts.

The first run of the Python executor creates `executors/python/.venv` from `uv.lock`. Run the accept with the Python release that `uv.lock` pins, because the artifacts record the plotly.py and Python versions.

## What CI runs

CI runs the same steps as `npm run ci`, in this order:

1. `npm run typecheck`. Fails on any type error in a script, an executor or a component.
2. `npm run format:check`. Fails on any `javascript` fence that Biome would change.
3. `npm run examples:check`. Fails on any artifact that does not match a fresh execution, any missing artifact, and any orphan.
4. `npm run build`. Fails on a page with invalid front matter.
5. `npm run check:redirects`. Fails on any permalink without a page, any `redirect_from` without a redirect page, and any redirect that needs two hops.
6. `npm run check:links`. Fails on any internal link, image, script or `#anchor` that does not resolve in the build.

CI checks every example on a push to `master` and on a manual run. On a pull request or a push to another branch, CI runs `npm run examples:check -- --changed`. That command checks only the examples whose code differs from the artifact. If the change touches one of these files, CI checks every example:

- `registry.json`, `package.json` or `package-lock.json`
- a file under `executors/`
- `bin/examples.ts`, `lib/markdown.ts` or `lib/types.ts`

To run the full check on a branch, start the CI workflow from the Actions tab.

Fix the cause locally, not in CI. Every failure message names the command to run.

## Rules

- Write every script, executor, plugin and component in TypeScript. Node runs the `.ts` files directly, so a script keeps the `.ts` extension in its imports and uses only syntax that type stripping erases: no `enum`, no `namespace`, no constructor parameter properties. The compiler option `erasableSyntaxOnly` enforces this.
- Put a type that two files share in `lib/types.ts`.
- Keep `public/example-runtime.js` as JavaScript. The browser loads it as a static file, and the build does not process it.
- Never edit a file under `artifacts/` by hand. The check catches it, because the artifact no longer matches the execution.
- Never commit `.cache/`.
- Keep `name`, `description` and `permalink` on one line each.
- Do not set a version in an artifact or a page to make a check pass. Change the registry.
