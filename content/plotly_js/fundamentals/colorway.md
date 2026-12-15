---
name: Colorway
description: How to use colorway to set default trace colors in JavaScript with Plotly.
permalink: javascript/colorway/
thumbnail: thumbnail/colorway.jpg
---

## Set Default Trace Colors with colorway

```javascript
function linspace(a, b, n) {
    return d3.range(n).map((i) => a + (i * (b - a)) / (n - 1));
}

const parabolaGen = (a, b) => (x) => x * x * a + b;

const as = linspace(1, 3, 7);
const bs = linspace(2, 14, 7);
const x = linspace(-1, 3, 50);
const data = [];

for (let i = 0; i < as.length; i++) {
    data.push({
        type: 'scatter',
        mode: 'lines',
        x,
        y: x.map(parabolaGen(as[i], bs[i]))
    });
}

const layout = {
    colorway: ['#f3cec9', '#e7a4b6', '#cd7eaf', '#a262a9', '#6f4d96', '#3d3b72', '#182844']
};

Plotly.newPlot('myDiv', data, layout);
```
