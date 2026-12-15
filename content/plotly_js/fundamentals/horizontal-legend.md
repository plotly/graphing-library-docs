---
name: Horizontal Legends
description: How to make a D3.js-based horizontal legend plot in JavaScript.
permalink: javascript/horizontal-legend/
thumbnail: thumbnail/images.png
redirect_from: javascript-graphing-library/horizontal-legends/
---

## Basic Example

```javascript
const trace1 = {
    x: [0, 1, 2, 3, 4, 5, 6, 7, 8],
    y: [0, 3, 6, 4, 5, 2, 3, 5, 4],
    type: 'scatter',
    name: 'Plot 1'
};
const trace2 = {
    x: [0, 1, 2, 3, 4, 5, 6, 7, 8],
    y: [0, 4, 7, 8, 3, 6, 3, 3, 4],
    type: 'scatter',
    name: 'Plot 2'
};
const trace3 = {
    x: [0, 1, 2, 3, 4, 5, 6, 7, 8],
    y: [0, 5, 3, 10, 5.33, 2.24, 4.4, 5.1, 7.2],
    type: 'scatter',
    name: 'Plot 3'
};

const data = [trace1, trace2, trace3];
const layout = {
    showlegend: true,
    legend: { orientation: 'h' }
};

Plotly.newPlot('myDiv', data, layout);
```
