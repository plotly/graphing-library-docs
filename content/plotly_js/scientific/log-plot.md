---
name: Log Plots
description: How to make a plot with D3.js-based logarithmic axes in javascript.
permalink: javascript/log-plot/
thumbnail: thumbnail/log.jpg
redirect_from: javascript-graphing-library/log-plot/
---

## Logarithmic Axes

```javascript
const trace1 = {
    x: [0, 1, 2, 3, 4, 5, 6, 7, 8],
    y: [8, 7, 6, 5, 4, 3, 2, 1, 0],
    type: 'scatter'
};

const trace2 = {
    x: [0, 1, 2, 3, 4, 5, 6, 7, 8],
    y: [0, 1, 2, 3, 4, 5, 6, 7, 8],
    type: 'scatter'
};

const data = [trace1, trace2];

const layout = {
    xaxis: {
        type: 'log',
        autorange: true
    },
    yaxis: {
        type: 'log',
        autorange: true
    }
};

Plotly.newPlot('myDiv', data, layout);
```
