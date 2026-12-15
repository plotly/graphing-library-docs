---
name: WebGL vs SVG
description: Implement WebGL for increased speed, improved interactivity, and
  the ability to plot even more data!
permalink: javascript/webgl-vs-svg/
thumbnail: thumbnail/webgl.jpg
---

These demos are about runtime behavior with large data, so they generate their points in the browser from a seeded random generator and call `Plotly.newPlot` directly. Pages like this are the one exception to committed figure artifacts.

## WebGL with 100,000 points

```javascript browser
// Seeded generator so the demo draws the same points on every load
function mulberry32(seed) {
    return function () {
        seed |= 0;
        seed = (seed + 0x6d2b79f5) | 0;
        var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}
var random = mulberry32(42);

function gaussianRand() {
    var rand = 0;
    for (var i = 0; i < 6; i += 1) {
        rand += random();
    }
    return rand / 6 - 0.5;
}

var X = [],
    Y = [],
    n = 100000,
    i;

for (i = 0; i < n; i += 1) {
    X.push(gaussianRand());
    Y.push(gaussianRand());
}

var data = [
    {
        type: 'scattergl',
        mode: 'markers',
        marker: {
            line: {
                width: 1,
                color: '#404040'
            }
        },
        x: X,
        y: Y
    }
];

Plotly.newPlot('myDiv', data);
```

## WebGL with 1 Million points

```javascript browser
// Seeded generator so the demo draws the same points on every load
function mulberry32(seed) {
    return function () {
        seed |= 0;
        seed = (seed + 0x6d2b79f5) | 0;
        var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}
var random = mulberry32(42);

function gaussianRand() {
    var rand = 0;
    for (var i = 0; i < 6; i += 1) {
        rand += random();
    }
    return rand / 6 - 0.5;
}

var X = [],
    Y = [],
    n = 1000000,
    i;

for (i = 0; i < n; i += 1) {
    X.push(gaussianRand());
    Y.push(gaussianRand());
}

var data = [
    {
        type: 'scattergl',
        mode: 'markers',
        marker: {
            color: 'rgb(152, 0, 0)',
            line: {
                width: 1,
                color: 'rgb(0,0,0)'
            }
        },
        x: X,
        y: Y
    }
];

Plotly.newPlot('myDiv', data);
```

## WebGL with many traces

```javascript browser
// Seeded generator so the demo draws the same points on every load
function mulberry32(seed) {
    return function () {
        seed |= 0;
        seed = (seed + 0x6d2b79f5) | 0;
        var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}
var random = mulberry32(42);

function gaussianRand() {
    var rand = 0;
    for (var i = 0; i < 6; i += 1) {
        rand += random();
    }
    return rand / 6 - 0.5;
}

var start_value = 0,
    stop_value = 1,
    point_num = 5000,
    trace_num = 10;
var curr_value = start_value;
var step = (stop_value - start_value) / (point_num - 1);

var data = [];
for (var j = 0; j < trace_num; j++) {
    var X = [],
        Y = [];
    for (var i = 0; i < point_num; i++) {
        X.push(curr_value + step * i);
        Y.push(gaussianRand() * 8 + j * 5);
    }
    data.push({
        type: 'scattergl',
        mode: 'line',
        x: X,
        y: Y
    });
}
var layout = { showlegend: false };
Plotly.newPlot('myDiv', (data = data), (layout = layout));
```
