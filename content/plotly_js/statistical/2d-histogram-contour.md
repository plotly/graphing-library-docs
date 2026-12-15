---
name: 2D Histogram Contour
description: How to make D3.js-based 2D Histogram Contour plots in Plotly.js.
permalink: javascript/2d-histogram-contour/
thumbnail: thumbnail/hist2dcontour.png
---

## Basic 2D Histogram Contour

```javascript
const x = [];
const y = [];
for (let i = 0; i < 500; i++) {
    x[i] = Math.random();
    y[i] = Math.random() + 1;
}

const data = [
    {
        x,
        y,
        type: 'histogram2dcontour'
    }
];
Plotly.newPlot('myDiv', data);
```

## 2D Histogram Contour Colorscale

```javascript
const x = [];
const y = [];
for (let i = 0; i < 500; i++) {
    x[i] = Math.random();
    y[i] = Math.random() + 1;
}

const data = [
    {
        x,
        y,
        colorscale: 'Blues',
        type: 'histogram2dcontour'
    }
];
Plotly.newPlot('myDiv', data);
```

## Styled 2D Histogram Contour

```javascript
const x = [];
const y = [];
for (let i = 0; i < 500; i++) {
    x[i] = Math.random();
    y[i] = Math.random() + 1;
}

const data = [
    {
        x,
        y,
        colorscale: 'Blues',
        type: 'histogram2dcontour',
        contours: {
            showlabels: true,
            labelfont: {
                family: 'Raleway',
                color: 'white'
            }
        },
        hoverlabel: {
            bgcolor: 'white',
            bordercolor: 'black',
            font: {
                family: 'Raleway',
                color: 'black'
            }
        }
    }
];
Plotly.newPlot('myDiv', data);
```
