---
name: Filled Area Plots
description: How to make a D3.js-based filled area plot in javascript. An area
  chart displays a solid color between the traces of a graph.
permalink: javascript/filled-area-plots/
thumbnail: thumbnail/area1.jpg
redirect_from: javascript-graphing-library/filled-area-plots/
---

## Basic Overlaid Area Chart

```javascript
const trace1 = {
    x: [1, 2, 3, 4],
    y: [0, 2, 3, 5],
    fill: 'tozeroy',
    type: 'scatter'
};

const trace2 = {
    x: [1, 2, 3, 4],
    y: [3, 5, 1, 7],
    fill: 'tonexty',
    type: 'scatter'
};

const data = [trace1, trace2];

Plotly.newPlot('myDiv', data);
```

## Stacked Area Chart

```javascript
const plotDiv = document.getElementById('plot');
const traces = [
    { x: [1, 2, 3], y: [2, 1, 4], stackgroup: 'one' },
    { x: [1, 2, 3], y: [1, 1, 2], stackgroup: 'one' },
    { x: [1, 2, 3], y: [3, 0, 2], stackgroup: 'one' }
];

Plotly.newPlot('myDiv', traces, { title: { text: 'stacked and filled line chart' } });
```

## Overlaid Area Chart Without Boundary Lines

```javascript
const trace1 = {
    x: [1, 2, 3, 4],
    y: [0, 2, 3, 5],
    fill: 'tozeroy',
    type: 'scatter',
    mode: 'none'
};

const trace2 = {
    x: [1, 2, 3, 4],
    y: [3, 5, 1, 7],
    fill: 'tonexty',
    type: 'scatter',
    mode: 'none'
};

const layout = {
    title: {
        text: 'Overlaid Chart Without Boundary Lines'
    }
};

const data = [trace1, trace2];

Plotly.newPlot('myDiv', data, layout);
```

## Normalized Stacked Area Chart

```javascript
const plotDiv = document.getElementById('plot');
const traces = [
    { x: [1, 2, 3], y: [2, 1, 4], stackgroup: 'one', groupnorm: 'percent' },
    { x: [1, 2, 3], y: [1, 1, 2], stackgroup: 'one' },
    { x: [1, 2, 3], y: [3, 0, 2], stackgroup: 'one' }
];

Plotly.newPlot('myDiv', traces, { title: { text: 'Normalized stacked and filled line chart' } });
```

## Select Hover Points

```javascript
const data = [
    {
        x: [0, 0.5, 1, 1.5, 2],
        y: [0, 1, 2, 1, 0],
        fill: 'toself',
        fillcolor: '#ab63fa',
        hoveron: 'points+fills',
        line: {
            color: '#ab63fa'
        },
        text: 'Points + Fills',
        hoverinfo: 'text'
    },
    {
        x: [3, 3.5, 4, 4.5, 5],
        y: [0, 1, 2, 1, 0],
        fill: 'toself',
        fillcolor: '#e763fa',
        hoveron: 'points',
        line: {
            color: '#e763fa'
        },
        text: 'Points only',
        hoverinfo: 'text'
    }
];

const layout = {
    title: {
        text: 'Hover on <i>points</i> or <i>fill</i>'
    },
    xaxis: {
        range: [0, 5]
    },
    yaxis: {
        range: [0, 3]
    }
};

Plotly.newPlot('myDiv', data, layout);
```
