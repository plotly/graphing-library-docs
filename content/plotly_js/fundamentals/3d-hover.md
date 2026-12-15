---
name: 3D Hover Options
description: How to customize hover options for 3D charts.
permalink: javascript/3d-hover/
thumbnail: thumbnail/subplots.jpg
---

## Customize Hover for Spikelines

By default, Plotly's 3D plots display lines called "spikelines" while hovering over a point.
These lines project from the hover point to each of the three axes' normal planes and
then extend from those projection data points to the planes' wall boundaries.

```javascript
function getrandom(num, mul) {
    const value = [];
    for (let i = 0; i <= num; i++) {
        const rand = Math.random() * mul;
        value.push(rand);
    }
    return value;
}

const data = [
    {
        opacity: 0.4,
        type: 'scatter3d',
        x: getrandom(50, -75),
        y: getrandom(50, -75),
        z: getrandom(50, -75)
    }
];
const layout = {
    scene: {
        xaxis: {
            spikecolor: '#1fe5bd',
            spikesides: false,
            spikethickness: 6
        },
        yaxis: {
            spikecolor: '#1fe5bd',
            spikesides: false,
            spikethickness: 6
        },
        zaxis: {
            spikecolor: '#1fe5bd',
            spikethickness: 6
        }
    }
};
Plotly.newPlot('myDiv', data, layout);
```

## Customize Hover for Surface Contours

In addition to spikelines, Plotly 3D Surface plots also display surface contours on hover by default.
These are customized by styling the [`contours`](https://plotly.com/javascript/reference/surface/#surface-contours)
attribute in the surface trace.

```javascript
const x = [10, 20, 30, 40];
const y = [0, 1, 2, 3];
const z = [
    [2, 2, 2, 3],
    [1, 1, 1, 1],
    [1, 1, 0, 0],
    [0, 0, 0, 0]
];

const data = [
    {
        opacity: 0.9,
        type: 'surface',
        x,
        y,
        z,
        contours: {
            x: {
                highlight: true,
                highlightcolor: '#41a7b3'
            },
            y: { highlight: false },
            z: { highlight: false }
        }
    }
];
const layout = {
    scene: {
        xaxis: { showspikes: false },
        yaxis: { showspikes: false },
        zaxis: { showspikes: false }
    }
};
Plotly.newPlot('myDiv', data, layout);
```
