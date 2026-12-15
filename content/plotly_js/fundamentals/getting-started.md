---
name: Getting Started
description: Getting Started with plotly
permalink: javascript/getting-started/
redirect_from: javascript-graphing-library/getting-started/
---

## NPM

You can [install Plotly.js from NPM](https://www.npmjs.com/package/plotly.js) via `npm install plotly.js-dist` or `yarn add plotly.js-dist`.

## plotly.js CDN

You can also use the ultrafast plotly.js CDN link. This CDN is graciously provided by the incredible team at [Fastly](https://fastly.com).

```html
<head>
  <script src="https://cdn.plot.ly/plotly-{{plotlyjs_version}}.min.js" charset="utf-8"></script>
</head>
```

> **Note:** `plotly-latest.js` and `plotly-latest.min.js` are no longer the latest releases of Plotly.js. They are legacy bundles frozen at v1.58.5 (July 2021) and will not be updated. Use an explicit version number as shown above to get the most recent release.

## Download

Download the minified plotly.js source code and dependencies.

Include the downloaded scripts before the end of the `</head>` tag in your HTML document:

```html
<head>
  <script src="plotly-{{plotlyjs_version}}.min.js" charset="utf-8"></script>
</head>
```

[Download plotly.js](https://cdn.plot.ly/plotly-{{plotlyjs_version}}.min.js)

## Start plotting!

In your HTML document, create an empty DIV to draw the graph in:

```html
<div id="tester" style="width:600px;height:250px;"></div>
```

Now you can make interactive plotly.js charts using `Plotly.newPlot()`.

```html
<script>
  const TESTER = document.getElementById('tester');
  Plotly.newPlot(TESTER, [{
    x: [1, 2, 3, 4, 5],
    y: [1, 2, 4, 8, 16] }], {
    margin: { t: 0 } });
</script>
```

Now you can pass `Plotly.newPlot()` either the ID of the DIV (`"tester"`) or the DIV DOM element (`TESTER`).

## Hello World Example

```javascript
Plotly.newPlot('myDiv', [{ x: [1, 2, 3, 4, 5], y: [1, 2, 4, 8, 16] }], { margin: { t: 0 } });
```

See [more examples](/javascript/).

Distribution powered by [Fastly](https://www.fastly.com/open-source).
