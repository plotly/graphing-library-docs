---
name: Bullet Charts
description: How to make a D3.js-based bullet chart in javascript.
permalink: javascript/bullet-charts/
thumbnail: thumbnail/bullet.png
redirect_from: javascript-graphing-library/bullet-charts
---

## Basic Bullet Charts

Stephen Few's Bullet Chart was invented to replace dashboard [gauges](https://plotly.com/javascript/gauge-charts/) and meters, combining both types of charts into simple bar charts with qualitative bars (steps), quantitative bar (bar) and performance line (threshold); all into one simple layout.
Steps typically are broken into several values, which are defined with an array. The bar represent the actual value that a particular variable reached, and the threshold usually indicate a goal point relative to the value achieved by the bar. See [indicator page](https://plotly.com/javascript/gauge-charts/) for more detail.

```javascript
const data = [
    {
        type: 'indicator',
        mode: 'number+gauge+delta',
        gauge: { shape: 'bullet' },
        delta: { reference: 300 },
        value: 220,
        domain: { x: [0, 1], y: [0, 1] },
        title: { text: 'Profit' }
    }
];

const layout = { width: 600, height: 250 };
Plotly.newPlot('myDiv', data, layout);
```

## Add Steps, and Threshold

Below is the same example using "steps" attribute, which is shown as shading, and "threshold" to determine boundaries that visually alert you if the value cross a defined threshold.

```javascript
const data = [
    {
        type: 'indicator',
        mode: 'number+gauge+delta',
        value: 220,
        domain: { x: [0, 1], y: [0, 1] },
        title: {
            text: '<b>Profit</b>'
        },
        delta: { reference: 200 },
        gauge: {
            shape: 'bullet',
            axis: { range: [null, 300] },
            threshold: {
                line: { color: 'red', width: 2 },
                thickness: 0.75,
                value: 280
            },
            steps: [
                { range: [0, 150], color: 'lightgray' },
                { range: [150, 250], color: 'gray' }
            ]
        }
    }
];

const layout = { width: 600, height: 250 };
const config = { responsive: true };

Plotly.newPlot('myDiv', data, layout, config);
```

## Custom Bullet Chart

The following example shows how to customize your charts. For more information about all possible options check our [reference page](https://plotly.com/javascript/reference/indicator/).

```javascript
const data = [
    {
        type: 'indicator',
        mode: 'number+gauge+delta',
        value: 220,
        domain: { x: [0, 1], y: [0, 1] },
        delta: { reference: 280, position: 'top' },
        title: {
            text: "<b>Profit</b><br><span style='color: gray; font-size:0.8em'>U.S. $</span>",
            font: { size: 14 }
        },
        gauge: {
            shape: 'bullet',
            axis: { range: [null, 300] },
            threshold: {
                line: { color: 'red', width: 2, gradient: { yanchor: 'vertical' } },
                thickness: 0.75,
                value: 270
            },
            bgcolor: 'white',
            steps: [{ range: [0, 150], color: 'cyan' }],
            bar: { color: 'darkblue' }
        }
    }
];

const layout = { width: 400, height: 230 };
const config = { responsive: true };

Plotly.newPlot('myDiv', data, layout, config);
```

## Multi Bullet

Bullet charts can be stacked for comparing several values at once as illustrated below:

```javascript
const data = [
    {
        type: 'indicator',
        mode: 'number+gauge+delta',
        value: 180,
        delta: { reference: 200 },
        domain: { x: [0.25, 1], y: [0.08, 0.25] },
        title: { text: 'Revenue' },
        gauge: {
            shape: 'bullet',
            axis: { range: [null, 300] },
            threshold: {
                line: { color: 'black', width: 2 },
                thickness: 0.75,
                value: 170
            },
            steps: [
                { range: [0, 150], color: 'gray' },
                {
                    range: [150, 250],
                    color: 'lightgray'
                }
            ],
            bar: { color: 'black' }
        }
    },
    {
        type: 'indicator',
        mode: 'number+gauge+delta',
        value: 35,
        delta: { reference: 200 },
        domain: { x: [0.25, 1], y: [0.4, 0.6] },
        title: { text: 'Profit' },
        gauge: {
            shape: 'bullet',
            axis: { range: [null, 100] },
            threshold: {
                line: { color: 'black', width: 2 },
                thickness: 0.75,
                value: 50
            },
            steps: [
                { range: [0, 25], color: 'gray' },
                { range: [25, 75], color: 'lightgray' }
            ],
            bar: { color: 'black' }
        }
    },
    {
        type: 'indicator',
        mode: 'number+gauge+delta',
        value: 220,
        delta: { reference: 200 },
        domain: { x: [0.25, 1], y: [0.7, 0.9] },
        title: { text: 'Satisfaction' },
        gauge: {
            shape: 'bullet',
            axis: { range: [null, 300] },
            threshold: {
                line: { color: 'black', width: 2 },
                thickness: 0.75,
                value: 210
            },
            steps: [
                { range: [0, 150], color: 'gray' },
                { range: [150, 250], color: 'lightgray' }
            ],
            bar: { color: 'black' }
        }
    }
];

const layout = {
    width: 600,
    height: 250,
    margin: { t: 10, r: 25, l: 25, b: 10 }
};
Plotly.newPlot('myDiv', data, layout);
```
