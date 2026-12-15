---
name: Radar Charts
description: How to make D3.js-based radar charts in Plotly.js.
permalink: javascript/radar-chart/
thumbnail: thumbnail/radar.gif
---

## Basic Radar Chart

```javascript
const data = [
    {
        type: 'scatterpolar',
        r: [39, 28, 8, 7, 28, 39],
        theta: ['A', 'B', 'C', 'D', 'E', 'A'],
        fill: 'toself'
    }
];

const layout = {
    polar: {
        radialaxis: {
            visible: true,
            range: [0, 50]
        }
    },
    showlegend: false
};

Plotly.newPlot('myDiv', data, layout);
```

## Multiple Trace Radar Chart

```javascript
const data = [
    {
        type: 'scatterpolar',
        r: [39, 28, 8, 7, 28, 39],
        theta: ['A', 'B', 'C', 'D', 'E', 'A'],
        fill: 'toself',
        name: 'Group A'
    },
    {
        type: 'scatterpolar',
        r: [1.5, 10, 39, 31, 15, 1.5],
        theta: ['A', 'B', 'C', 'D', 'E', 'A'],
        fill: 'toself',
        name: 'Group B'
    }
];

const layout = {
    polar: {
        radialaxis: {
            visible: true,
            range: [0, 50]
        }
    }
};

Plotly.newPlot('myDiv', data, layout);
```
