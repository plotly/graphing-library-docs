---
name: Tri-Surf Plots
description: How to make Trisurf in javascript.
permalink: javascript/trisurf/
thumbnail: thumbnail/trisurf.jpg
---

## Basic Trisurf Plot

```javascript
function trisurf(Tri, X, Y, Z, C) {
    const data = {
        type: 'mesh3d',
        x: X,
        y: Y,
        z: Z,
        i: Tri.map((f) => f[0]),
        j: Tri.map((f) => f[1]),
        k: Tri.map((f) => f[2]),
        facecolor: C,
        flatshading: true
    };

    Plotly.newPlot('myDiv', [data]);
}

//Example usage
trisurf(
    [
        [0, 1, 2],
        [0, 2, 3],
        [0, 3, 1],
        [1, 2, 3]
    ],
    [0, 1, 0, 0],
    [0, 0, 1, 0],
    [0, 0, 0, 1],
    ['rgb(0, 0, 0)', 'rgb(255, 0, 0)', 'rgb(0, 255, 0)', 'rgb(0, 0, 255)']
);
```

## Trisurf Cube

```javascript
const x = [0, 0, 1, 1, 0, 0, 1, 1];
const y = [0, 1, 1, 0, 0, 1, 1, 0];
const z = [0, 0, 0, 0, 1, 1, 1, 1];
const i = [7, 0, 0, 0, 4, 4, 2, 6, 4, 0, 3, 7];
const j = [3, 4, 1, 2, 5, 6, 5, 5, 0, 1, 2, 2];
const k = [0, 7, 2, 3, 6, 7, 1, 2, 5, 5, 7, 6];

const facecolor = [
    'rgb(50, 200, 200)',
    'rgb(100, 200, 255)',
    'rgb(150, 200, 115)',
    'rgb(200, 200, 50)',
    'rgb(230, 200, 10)',
    'rgb(255, 140, 0)'
];

const facecolor2 = new Array(facecolor.length * 2);

facecolor.forEach((x, i) => {
    facecolor2[i * 2 + 1] = facecolor2[i * 2] = x;
});

const data = {
    x,
    y,
    z,
    i,
    j,
    k,
    facecolor: facecolor2,
    type: 'mesh3d'
};

Plotly.newPlot('myDiv', [data]);
```

## Extending the Cube Example for Boxes

```javascript
// Note x, y, z define the vertices for a unit cube

let x = [0, 0, 1, 1, 0, 0, 1, 1];
let y = [0, 1, 1, 0, 0, 1, 1, 0];
let z = [0, 0, 0, 0, 1, 1, 1, 1];
const i = [7, 0, 0, 0, 4, 4, 2, 6, 4, 0, 3, 7];
const j = [3, 4, 1, 2, 5, 6, 5, 5, 0, 1, 2, 2];
const k = [0, 7, 2, 3, 6, 7, 1, 2, 5, 5, 7, 6];

const range_x = [-2, 2];
const range_y = [-3, 3];
const range_z = [-1, 1];

function rectangle(x, y, z, range_x, range_y, range_z) {
    if (range_x.length !== 2 || range_y.length !== 2 || range_z.length !== 2) {
        throw 'Ranges must contain 2 values';
    }
    // we will forego other checks for to limit the length of the example
    x = x.map((e, i) => range_x[e]);

    y = y.map((e, i) => range_y[e]);

    z = z.map((e, i) => range_z[e]);

    return { x, y, z };
}

const result = rectangle(x, y, z, range_x, range_y, range_z);

// x, y, z now represent the vertices for the rectangular box with
// the ranges specified above
x = result.x;
y = result.y;
z = result.z;

const facecolor = [
    'rgb(50, 200, 200)',
    'rgb(100, 200, 255)',
    'rgb(150, 200, 115)',
    'rgb(200, 200, 50)',
    'rgb(230, 200, 10)',
    'rgb(255, 140, 0)'
];

const facecolor2 = new Array(facecolor.length * 2);
facecolor.forEach((x, i) => {
    facecolor2[i * 2 + 1] = facecolor2[i * 2] = x;
});

const data = {
    x,
    y,
    z,
    i,
    j,
    k,
    facecolor: facecolor2,
    type: 'mesh3d'
};

Plotly.newPlot('myDiv', [data]);
```
