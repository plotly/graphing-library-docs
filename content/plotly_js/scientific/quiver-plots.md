---
name: Quiver Plots
description: How to make a quiver plot in JavaScript. Quiver plots show a 2D
  vector field as an array of arrows.
permalink: javascript/quiver-plots/
thumbnail: thumbnail/quiver-plot.jpg
---

## Basic Quiver Plot

Each arrow is anchored at an `(x, y)` position and points along the `(u, v)` vector given for that position.

```javascript
const data = [
    {
        type: 'quiver',
        x: [0, 1, 2, 0, 1, 2],
        y: [0, 0, 0, 1, 1, 1],
        u: [1, 0.5, 0, 0.5, 0, -0.5],
        v: [0, 0.5, 1, 0.5, 1, 0.5]
    }
];

const layout = {
    title: { text: 'Basic Quiver Plot' },
    xaxis: { title: { text: 'x' } },
    yaxis: { title: { text: 'y' } },
    width: 600,
    height: 400
};

Plotly.newPlot('myDiv', data, layout);
```

## Arrow Anchor and Length

This example plots the rotational field `(u, v) = (-y, x)` on a grid. `anchor: 'center'` centers each arrow on its
grid point instead of starting it there, and `lengthfactor` scales every arrow by the same factor. With the default
`lengthmode: 'scaled'`, arrow lengths are normalized against the longest vector in the field, so the grid stays
legible however large the underlying values are.

```javascript
const x = [];
const y = [];
const u = [];
const v = [];

for (let i = -2; i <= 2; i++) {
    for (let j = -2; j <= 2; j++) {
        x.push(i);
        y.push(j);
        u.push(-j);
        v.push(i);
    }
}

const data = [
    {
        type: 'quiver',
        x,
        y,
        u,
        v,
        anchor: 'center',
        lengthfactor: 0.8,
        marker: { color: '#636efa' }
    }
];

const layout = {
    title: { text: 'Rotational Field, Arrows Centered on Each Point' },
    xaxis: { title: { text: 'x' } },
    yaxis: { title: { text: 'y' }, scaleanchor: 'x' },
    width: 600,
    height: 500
};

Plotly.newPlot('myDiv', data, layout);
```

## Color Arrows by a Scalar Field

Pass `marker.color` an array with one value per arrow, together with the usual colorscale attributes
(`marker.colorscale`, `marker.cmin`, `marker.cmax`, `marker.showscale`, `marker.colorbar`), to color each arrow by
that value. Here the arrows are colored by their own magnitude. If you enable a colorscale without supplying a
`marker.color` array, arrows are colored by vector magnitude automatically. A single (non-array) `marker.color`
paints the whole field one color.

```javascript
const x = [];
const y = [];
const u = [];
const v = [];
const speed = [];

// A shear flow: horizontal velocity grows with y, with a small vertical component.
for (let i = 0; i <= 8; i++) {
    for (let j = 0; j <= 6; j++) {
        const ui = 0.2 + 0.25 * j;
        const vi = 0.4 * Math.sin(i / 2);
        x.push(i);
        y.push(j);
        u.push(ui);
        v.push(vi);
        speed.push(Math.sqrt(ui * ui + vi * vi));
    }
}

const data = [
    {
        type: 'quiver',
        x,
        y,
        u,
        v,
        marker: {
            color: speed,
            colorscale: 'Viridis',
            showscale: true,
            colorbar: { title: { text: 'speed' } },
            line: { width: 2 }
        }
    }
];

const layout = {
    title: { text: 'Shear Flow, Arrows Colored by Speed' },
    xaxis: { title: { text: 'x' } },
    yaxis: { title: { text: 'y' } },
    width: 700,
    height: 500
};

Plotly.newPlot('myDiv', data, layout);
```

## Style Arrow Lines and Heads

`marker.line.width` and `marker.line.dash` style the arrow shafts, and `marker.arrowsize` scales the arrowhead
relative to the line width — the default of `1` draws a head about three times as wide as the shaft. This example
overlays a measured field (solid) on a modelled one (dashed) so the two can be compared arrow for arrow.

```javascript
const x = [];
const y = [];
const uModel = [];
const vModel = [];
const uMeasured = [];
const vMeasured = [];

for (let i = 0; i <= 5; i++) {
    for (let j = 0; j <= 5; j++) {
        x.push(i);
        y.push(j);
        uModel.push(1);
        vModel.push(0.15 * (j - 2.5));
        uMeasured.push(0.9);
        vMeasured.push(0.15 * (j - 2.5) + 0.25 * Math.cos(i));
    }
}

const data = [
    {
        type: 'quiver',
        name: 'model',
        x,
        y,
        u: uModel,
        v: vModel,
        marker: {
            color: '#7f7f7f',
            arrowsize: 0.8,
            line: { width: 2, dash: 'dot' }
        }
    },
    {
        type: 'quiver',
        name: 'measured',
        x,
        y,
        u: uMeasured,
        v: vMeasured,
        marker: {
            color: '#d62728',
            arrowsize: 1.2,
            line: { width: 3 }
        }
    }
];

const layout = {
    title: { text: 'Modelled and Measured Fields' },
    xaxis: { title: { text: 'x' } },
    yaxis: { title: { text: 'y' } },
    showlegend: true,
    width: 700,
    height: 500
};

Plotly.newPlot('myDiv', data, layout);
```
