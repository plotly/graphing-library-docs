---
name: Inset Plots
description: How to make an inset graph in D3.js-based javascript charts.
permalink: javascript/insets/
thumbnail: thumbnail/insets.jpg
redirect_from: javascript-graphing-library/insets/
---

## Simple Inset Graph

```javascript
const trace1 = {
    x: [1, 2, 3],
    y: [4, 3, 2],
    type: 'scatter'
};

const trace2 = {
    x: [20, 30, 40],
    y: [30, 40, 50],
    xaxis: 'x2',
    yaxis: 'y2',
    type: 'scatter'
};

const data = [trace1, trace2];

const layout = {
    yaxis2: {
        domain: [0.6, 0.95],
        anchor: 'x2'
    },
    xaxis2: {
        domain: [0.6, 0.95],
        anchor: 'y2'
    }
};

Plotly.newPlot('myDiv', data, layout);
```
