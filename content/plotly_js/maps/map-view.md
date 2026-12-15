---
name: Map View and Zoom
description: How to control the initial view of maps in JavaScript. Examples of
  auto-fitting a map to its data, setting an explicit view, and limiting how far
  users can zoom.
permalink: javascript/map-view/
thumbnail: thumbnail/county-level-choropleth.jpg
---

## Auto-Fitting a Tile Map to Data

With no `center` or `zoom` given, a `map` subplot frames the trace data on the first render. It re-fits when the data
changes — through `Plotly.restyle` of `lon`/`lat`, `Plotly.addTraces`, or `Plotly.deleteTraces` — until the user pans,
zooms, rotates, or tilts the map, after which the chosen view is preserved. Data that straddles the antimeridian is
framed the short way around, not across the whole globe.

```javascript
const data = [
    {
        type: 'scattermap',
        mode: 'markers+text',
        lon: [-122.4, -73.9, -87.6],
        lat: [37.8, 40.7, 41.9],
        text: ['San Francisco', 'New York', 'Chicago'],
        textposition: 'top right',
        marker: { size: 12, color: '#d62728' }
    }
];

const layout = {
    map: { style: 'basic' },
    showlegend: false,
    width: 700,
    height: 450,
    margin: { t: 30, b: 0, l: 0, r: 0 }
};

Plotly.newPlot('myDiv', data, layout);
```

## Setting an Explicit Tile Map View

Passing `map.center` or `map.zoom` opts the subplot out of auto-fitting and opens it on exactly the view you give,
even if that view is the default `zoom: 1` centered on `(0, 0)`. Setting `map.fitbounds: false` without a view has
the same effect as the pre-v4 default: a world view at `zoom: 1`.

`map.bounds`, which restricts how far users can pan, is independent of auto-fitting and can be combined with either.

```javascript
const data = [
    {
        type: 'scattermap',
        mode: 'markers+text',
        lon: [-122.4, -73.9, -87.6],
        lat: [37.8, 40.7, 41.9],
        text: ['San Francisco', 'New York', 'Chicago'],
        textposition: 'top right',
        marker: { size: 12, color: '#d62728' }
    }
];

const layout = {
    map: {
        style: 'basic',
        center: { lon: -98, lat: 39 },
        zoom: 2.5
    },
    showlegend: false,
    width: 700,
    height: 450,
    margin: { t: 30, b: 0, l: 0, r: 0 }
};

Plotly.newPlot('myDiv', data, layout);
```

## Auto-Fitting an Outline Map

`layout.geo.fitbounds` defaults to `'locations'`, so an outline map frames the locations it plots rather than the
whole world. Set `fitbounds: false` to get the pre-v4 world view, or supply your own view attributes — `center`
and `projection.scale` always turn auto-fitting off, and `projection.rotation`, `lonaxis.range`, and
`lataxis.range` do too except on a scoped subplot with a clipped projection. See
[Map View and Zoom](/javascript/map-view/) for the full breakdown.

When `fitbounds` is active, the modebar's Reset view button returns to the fitted view rather than the world view.

Note that a location whose territory crosses the ±180° antimeridian — the United States (the Aleutian Islands),
Russia, Fiji, New Zealand, and Antarctica — spans most of the globe's longitude, so a figure that includes one is
fitted very wide. Set the view explicitly in that case.

```javascript
const data = [
    {
        type: 'choropleth',
        locations: ['BRA', 'ARG', 'CHL', 'PER', 'COL', 'BOL'],
        locationmode: 'ISO-3',
        z: [6, 5, 4, 3, 2, 1],
        colorscale: 'Blues',
        showscale: false
    }
];

const layout = {
    title: { text: 'Fitted to the Plotted Locations' },
    geo: {
        projection: { type: 'equirectangular' },
        showcountries: true,
        countrycolor: 'rgb(255, 255, 255)'
    },
    width: 700,
    height: 450
};

Plotly.newPlot('myDiv', data, layout);
```

## Limiting Zoom on Outline Maps

`projection.minscale` and `projection.maxscale`, new in Plotly.js v4, clamp how far users can zoom a `geo` subplot.
Both are multipliers of `projection.scale`: `minscale: 0.5` stops zooming out past half the base scale and
`maxscale: 4` stops zooming in past four times it. The defaults — `minscale: 0` and no `maxscale` — leave zoom
unrestricted.

Try scrolling on the map below: it will not zoom out below half, or in beyond four times, its initial scale.

If the initial `projection.scale` falls outside the range you set, Plotly clamps it on the first render by dispatching
a zoom event, which emits one extra `plotly_relayout`. Listeners that distinguish user zooms from programmatic ones
should tolerate that single event at startup.

```javascript
const data = [
    {
        type: 'scattergeo',
        mode: 'markers+text',
        lon: [2.35, 13.4, 12.5, -3.7],
        lat: [48.86, 52.52, 41.9, 40.42],
        text: ['Paris', 'Berlin', 'Rome', 'Madrid'],
        textposition: 'top center',
        marker: { size: 10, color: '#636efa' }
    }
];

const layout = {
    title: { text: 'Zoom Limited to 0.5x - 4x' },
    geo: {
        scope: 'europe',
        resolution: 50,
        showland: true,
        landcolor: 'rgb(235, 235, 235)',
        projection: {
            scale: 1,
            minscale: 0.5,
            maxscale: 4
        }
    },
    showlegend: false,
    width: 700,
    height: 500
};

Plotly.newPlot('myDiv', data, layout);
```
