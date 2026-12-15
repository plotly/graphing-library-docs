---
name: Subplots
description: How to make D3.js-based subplots in Plotly.js. Eight examples of
  stacked, custom-sized, and gridded subplots.
permalink: javascript/subplots/
thumbnail: thumbnail/subplots.jpg
redirect_from: javascript-graphing-library/subplots/
---

## Simple Subplot

```javascript
const trace1 = {
    x: [1, 2, 3],
    y: [4, 5, 6],
    type: 'scatter'
};

const trace2 = {
    x: [20, 30, 40],
    y: [50, 60, 70],
    xaxis: 'x2',
    yaxis: 'y2',
    type: 'scatter'
};

const data = [trace1, trace2];

const layout = {
    grid: { rows: 1, columns: 2, pattern: 'independent' }
};

Plotly.newPlot('myDiv', data, layout);
```

## Custom Sized Subplot

```javascript
const trace1 = {
    x: [1, 2, 3],
    y: [4, 5, 6],
    type: 'scatter'
};

const trace2 = {
    x: [20, 30, 40],
    y: [50, 60, 70],
    xaxis: 'x2',
    yaxis: 'y2',
    type: 'scatter'
};

const data = [trace1, trace2];

const layout = {
    xaxis: { domain: [0, 0.7] },
    yaxis2: { anchor: 'x2' },
    xaxis2: { domain: [0.8, 1] }
};

Plotly.newPlot('myDiv', data, layout);
```

## Multiple Subplots

```javascript
const trace1 = {
    x: [1, 2, 3],
    y: [4, 5, 6],
    type: 'scatter'
};

const trace2 = {
    x: [20, 30, 40],
    y: [50, 60, 70],
    xaxis: 'x2',
    yaxis: 'y2',
    type: 'scatter'
};

const trace3 = {
    x: [300, 400, 500],
    y: [600, 700, 800],
    xaxis: 'x3',
    yaxis: 'y3',
    type: 'scatter'
};

const trace4 = {
    x: [4000, 5000, 6000],
    y: [7000, 8000, 9000],
    xaxis: 'x4',
    yaxis: 'y4',
    type: 'scatter'
};

const data = [trace1, trace2, trace3, trace4];

const layout = {
    grid: { rows: 2, columns: 2, pattern: 'independent' }
};

Plotly.newPlot('myDiv', data, layout);
```

## Subplots with Shared Axes

```javascript
const trace1 = {
    x: [1, 2, 3],
    y: [2, 3, 4],
    type: 'scatter'
};

const trace2 = {
    x: [20, 30, 40],
    y: [5, 5, 5],
    xaxis: 'x2',
    yaxis: 'y',
    type: 'scatter'
};

const trace3 = {
    x: [2, 3, 4],
    y: [600, 700, 800],
    xaxis: 'x',
    yaxis: 'y3',
    type: 'scatter'
};

const trace4 = {
    x: [4000, 5000, 6000],
    y: [7000, 8000, 9000],
    xaxis: 'x4',
    yaxis: 'y4',
    type: 'scatter'
};

const data = [trace1, trace2, trace3, trace4];

const layout = {
    grid: {
        rows: 2,
        columns: 2,
        subplots: [
            ['xy', 'x2y'],
            ['xy3', 'x4y4']
        ],
        roworder: 'bottom to top'
    }
};

Plotly.newPlot('myDiv', data, layout);
```

## Stacked Subplots

```javascript
const trace1 = {
    x: [0, 1, 2],
    y: [10, 11, 12],
    type: 'scatter'
};

const trace2 = {
    x: [2, 3, 4],
    y: [100, 110, 120],
    xaxis: 'x2',
    yaxis: 'y2',
    type: 'scatter'
};

const trace3 = {
    x: [3, 4, 5],
    y: [1000, 1100, 1200],
    xaxis: 'x3',
    yaxis: 'y3',
    type: 'scatter'
};

const data = [trace1, trace2, trace3];

const layout = {
    grid: {
        rows: 3,
        columns: 1,
        pattern: 'independent',
        roworder: 'bottom to top'
    }
};

Plotly.newPlot('myDiv', data, layout);
```

## Stacked Subplots with a Shared X-Axis

```javascript
const trace1 = {
    x: [0, 1, 2],
    y: [10, 11, 12],
    type: 'scatter'
};

const trace2 = {
    x: [2, 3, 4],
    y: [100, 110, 120],
    yaxis: 'y2',
    type: 'scatter'
};

const trace3 = {
    x: [3, 4, 5],
    y: [1000, 1100, 1200],
    yaxis: 'y3',
    type: 'scatter'
};

const data = [trace1, trace2, trace3];

const layout = {
    yaxis: { domain: [0, 0.33] },
    legend: { traceorder: 'reversed' },
    yaxis2: { domain: [0.33, 0.66] },
    yaxis3: { domain: [0.66, 1] }
};

Plotly.newPlot('myDiv', data, layout);
```

## Multiple Custom Sized Subplots

```javascript
const trace1 = {
    x: [1, 2],
    y: [1, 2],
    type: 'scatter',
    name: '(1,1)'
};

const trace2 = {
    x: [1, 2],
    y: [1, 2],
    type: 'scatter',
    name: '(1,2)',
    xaxis: 'x2',
    yaxis: 'y2'
};

const trace3 = {
    x: [1, 2],
    y: [1, 2],
    type: 'scatter',
    name: '(1,2)',
    xaxis: 'x3',
    yaxis: 'y3'
};

const trace4 = {
    x: [1, 2],
    y: [1, 2],
    type: 'scatter',
    name: '(1,2)',
    xaxis: 'x4',
    yaxis: 'y4'
};

const data = [trace1, trace2, trace3, trace4];

const layout = {
    title: { text: 'Multiple Custom Sized Subplots' },
    xaxis: {
        domain: [0, 0.45],
        anchor: 'y1'
    },
    yaxis: {
        domain: [0.5, 1],
        anchor: 'x1'
    },
    xaxis2: {
        domain: [0.55, 1],
        anchor: 'y2'
    },
    yaxis2: {
        domain: [0.8, 1],
        anchor: 'x2'
    },
    xaxis3: {
        domain: [0.55, 1],
        anchor: 'y3'
    },
    yaxis3: {
        domain: [0.5, 0.75],
        anchor: 'x3'
    },
    xaxis4: {
        domain: [0, 1],
        anchor: 'y4'
    },
    yaxis4: {
        domain: [0, 0.45],
        anchor: 'x4'
    }
};

Plotly.newPlot('myDiv', data, layout);
```

## Fixed Padding Inside a Subplot Domain

*New in 4.3*

An axis `domain` is a fraction of the plot area, so the gap between two subplots grows and shrinks with the figure. `domainpad` reserves a fixed number of pixels inside the edges of the domain. Content with a fixed size, such as a subplot title, then fits at every figure size. x axes use the `left` and `right` keys, and y axes use the `top` and `bottom` keys.

In this example, each y axis reserves 30 pixels at the top of its domain for a title. The titles are annotations that sit on the top edge of each domain.

```javascript
const data = [
    { x: [1, 2, 3, 4], y: [4, 1, 3, 2], type: 'scatter' },
    { x: [1, 2, 3, 4], y: [2, 3, 1, 4], type: 'bar', xaxis: 'x2', yaxis: 'y2' }
];

const title = (text, axis) => ({
    text: text,
    xref: `x${axis} domain`,
    yref: `y${axis} domain`,
    x: 0.5,
    y: 1,
    xanchor: 'center',
    yanchor: 'bottom',
    showarrow: false,
    font: { size: 14 }
});

const layout = {
    showlegend: false,
    xaxis: { domain: [0, 0.45] },
    yaxis: { domainpad: { top: 30 } },
    xaxis2: { domain: [0.55, 1] },
    yaxis2: { anchor: 'x2', domainpad: { top: 30 } },
    annotations: [title('Scatter', ''), title('Bar', '2')]
};

Plotly.newPlot('myDiv', data, layout);
```

If the pads need more room than the domain has, plotly.js shrinks the two pads by the same factor. An axis that sets `overlaying` uses the `domainpad` of the axis that it overlays.

