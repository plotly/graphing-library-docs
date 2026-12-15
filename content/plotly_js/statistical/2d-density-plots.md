---
name: 2D Density Plots
description: How to make a D3.js-based 2D density plot in JavaScript. Examples
  of density plots with kernel density estimations, custom color-scales, and
  smoothing.
permalink: javascript/2d-density-plots/
thumbnail: thumbnail/2d-density-plot.jpg
redirect_from: javascript-graphing-library/2d-density-plots/
---

## 2D Histogram Contour Plot <br>with Histogram Subplots

```javascript
// from http://bl.ocks.org/mbostock/4349187
// Sample from a normal distribution with mean 0, stddev 1.

function normal() {
    let x = 0;
    let y = 0;
    let rds;
    let c;
    do {
        x = Math.random() * 2 - 1;
        y = Math.random() * 2 - 1;
        rds = x * x + y * y;
    } while (rds == 0 || rds > 1);
    c = Math.sqrt((-2 * Math.log(rds)) / rds); // Box-Muller transform
    return x * c; // throw away extra sample y * c
}

const N = 2000;
const a = -1;
const b = 1.2;

const step = (b - a) / (N - 1);
const t = new Array(N);
const x = new Array(N);
const y = new Array(N);

for (let i = 0; i < N; i++) {
    t[i] = a + step * i;
    x[i] = t[i] ** 3 + 0.3 * normal();
    y[i] = t[i] ** 6 + 0.3 * normal();
}

const trace1 = {
    x,
    y,
    mode: 'markers',
    name: 'points',
    marker: {
        color: 'rgb(102,0,0)',
        size: 2,
        opacity: 0.4
    },
    type: 'scatter'
};
const trace2 = {
    x,
    y,
    name: 'density',
    ncontours: 20,
    colorscale: 'Hot',
    reversescale: true,
    showscale: false,
    type: 'histogram2dcontour'
};
const trace3 = {
    x,
    name: 'x density',
    marker: { color: 'rgb(102,0,0)' },
    yaxis: 'y2',
    type: 'histogram'
};
const trace4 = {
    y,
    name: 'y density',
    marker: { color: 'rgb(102,0,0)' },
    xaxis: 'x2',
    type: 'histogram'
};
const data = [trace1, trace2, trace3, trace4];
const layout = {
    showlegend: false,
    autosize: false,
    width: 600,
    height: 550,
    margin: { t: 50 },
    hovermode: 'closest',
    bargap: 0,
    xaxis: {
        domain: [0, 0.85],
        showgrid: false,
        zeroline: false
    },
    yaxis: {
        domain: [0, 0.85],
        showgrid: false,
        zeroline: false
    },
    xaxis2: {
        domain: [0.85, 1],
        showgrid: false,
        zeroline: false
    },
    yaxis2: {
        domain: [0.85, 1],
        showgrid: false,
        zeroline: false
    }
};
Plotly.newPlot('myDiv', data, layout);
```

## 2D Histogram Contour Plot with Slider Control

Add slider controls to 2d-density-plot plots with the <a href="https://github.com/plotly/postMessage-API" target="_blank">postMessage API</a>.

See the <a href="https://jsfiddle.net/plotlygraphs/y9sdy76h/4/" target="_blank">code on JSFiddle</a>.

Watch <a href="https://raw.githubusercontent.com/plotly/documentation/gh-pages/all_static/images/flight_conflicts.gif" target="_blank">the 5 second video</a> of how it works. The example lives in a [CodePen](https://jsfiddle.net/plotlygraphs/y9sdy76h/4/embedded/result,js,html/) because it needs page controls outside the chart.
