---
name: Heatmaps
description: How to make a D3.js-based heatmap in javascript with a matrix.
  Seven examples of colored and labeled heatmaps with custom colorscales.
permalink: javascript/heatmaps/
thumbnail: thumbnail/heatmap.jpg
redirect_from:
  - javascript-graphing-library/heatmaps/
  - javascript-graphing-library/heatmap-webgl/
  - javascript/heatmap-webgl/
---

## Basic Heatmap

```javascript
const data = [
    {
        z: [
            [1, 20, 30],
            [20, 1, 60],
            [30, 60, 1]
        ],
        type: 'heatmap'
    }
];

Plotly.newPlot('myDiv', data);
```

## Heatmap with Categorical Axis Labels

In this example we also show how to ignore [hovertext](https://plotly.com/javascript/hover-text-and-formatting/) when we have missing values in the data by setting the [hoverongaps](https://plotly.com/javascript/reference/heatmap/#heatmap-hoverongaps) to False.

```javascript
const data = [
    {
        z: [
            [1, null, 30, 50, 1],
            [20, 1, 60, 80, 30],
            [30, 60, 1, -10, 20]
        ],
        x: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        y: ['Morning', 'Afternoon', 'Evening'],
        type: 'heatmap',
        hoverongaps: false
    }
];

Plotly.newPlot('myDiv', data);
```

## Annotated Heatmap

```javascript
const xValues = ['A', 'B', 'C', 'D', 'E'];

const yValues = ['W', 'X', 'Y', 'Z'];

const zValues = [
    [0.0, 0.0, 0.75, 0.75, 0.0],
    [0.0, 0.0, 0.75, 0.75, 0.0],
    [0.75, 0.75, 0.75, 0.75, 0.75],
    [0.0, 0.0, 0.0, 0.75, 0.0]
];

const colorscaleValue = [
    [0, '#3D9970'],
    [1, '#001f3f']
];

const data = [
    {
        x: xValues,
        y: yValues,
        z: zValues,
        type: 'heatmap',
        colorscale: colorscaleValue,
        showscale: false
    }
];

const layout = {
    title: {
        text: 'Annotated Heatmap'
    },
    annotations: [],
    xaxis: {
        ticks: '',
        side: 'top'
    },
    yaxis: {
        ticks: '',
        ticksuffix: ' ',
        width: 700,
        height: 700,
        autosize: false
    }
};

for (let i = 0; i < yValues.length; i++) {
    for (let j = 0; j < xValues.length; j++) {
        const currentValue = zValues[i][j];
        if (currentValue != 0.0) {
            var textColor = 'white';
        } else {
            var textColor = 'black';
        }
        const result = {
            xref: 'x1',
            yref: 'y1',
            x: xValues[j],
            y: yValues[i],
            text: zValues[i][j],
            font: {
                family: 'Arial',
                size: 12,
                color: 'rgb(50, 171, 96)'
            },
            showarrow: false,
            font: {
                color: textColor
            }
        };
        layout.annotations.push(result);
    }
}

Plotly.newPlot('myDiv', data, layout);
```

## Heatmap with Unequal Block Sizes

```javascript
function linspace(a, b, n) {
    return d3.range(n).map((i) => a + (i * (b - a)) / (n - 1));
}
//number of spiral loops

const nspiral = 2;

// angle

const th = linspace(-Math.PI / 13, 2 * Math.PI * nspiral, 1000);

//Empty Value Containers

const xValues = [];
const yValues = [];
var yShift = [];
const finalX = [];
const finalY = [];

//spiral

for (let i = 0; i < th.length; i++) {
    const a = 1.120529;
    const b = 0.306349;
    const r = a * Math.exp(-b * th[i]);
    const xResult = r * Math.cos(th[i]);
    const yResult = r * Math.sin(th[i]);
    xValues.push(xResult);
    yValues.push(yResult);
}

function getMaxOfArray(numArray) {
    return Math.max.apply(null, numArray);
}

function getMinOfArray(numArray) {
    return Math.min.apply(null, numArray);
}

//Shift spiral north so that it is centered

var yShift = (1.6 - (getMaxOfArray(yValues) - getMinOfArray(yValues))) / 2;

const spiralTrace = {
    x: xValues.map((xi) => -xi + xValues[0]),
    y: yValues.map((yi) => yi - yValues[0] + yShift),
    type: 'scatter',
    line: {
        color: 'white',
        width: 3
    }
};

//Build the rectangles as a heatmap and specify the edges of the heatmap squares

const phi = (1 + Math.sqrt(5)) / 2;
const xe = [0, 1, 1 + 1 / phi ** 4, 1 + 1 / phi ** 3, phi];
const ye = [0, 1 / phi ** 3, 1 / phi ** 3 + 1 / phi ** 4, 1 / phi ** 2, 1];

const zValues = [
    [13, 3, 3, 5],
    [13, 2, 1, 5],
    [13, 10, 11, 12],
    [13, 8, 8, 8]
];

const hm = {
    x: xe,
    y: ye.map((yi) => yi + yShift),
    z: zValues,
    type: 'heatmap',
    colorscale: 'Viridis'
};

const axisTemplate = {
    range: [0, 1.6],
    autorange: false,
    showgrid: false,
    zeroline: false,
    linecolor: 'black',
    showticklabels: false,
    ticks: ''
};

const data = [spiralTrace, hm];

const layout = {
    title: {
        text: 'Heatmap with Unequal Block Sizes'
    },
    margin: {
        t: 200,
        r: 200,
        b: 200,
        l: 200
    },
    xaxis: axisTemplate,
    yaxis: axisTemplate,
    showlegend: false,
    width: 700,
    height: 700,
    autosize: false
};

Plotly.newPlot('myDiv', data, layout);
```
