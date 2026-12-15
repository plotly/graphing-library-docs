---
name: Histograms
description: How to make a D3.js-based histogram in JavaScript. Seven examples
  of colored, horizontal, and normal histogram bar charts.
permalink: javascript/histograms/
thumbnail: thumbnail/histogram.jpg
redirect_from: javascript-graphing-library/histograms/
---

## Basic Histogram

```javascript
const x = [];
for (let i = 0; i < 500; i++) {
    x[i] = Math.random();
}

const trace = {
    x,
    type: 'histogram'
};
const data = [trace];
Plotly.newPlot('myDiv', data);
```

## Horizontal Histogram

```javascript
const y = [];
for (let i = 0; i < 500; i++) {
    y[i] = Math.random();
}

const data = [
    {
        y,
        type: 'histogram',
        marker: {
            color: 'pink'
        }
    }
];
Plotly.newPlot('myDiv', data);
```

## Overlaid Histogram

```javascript
const x1 = [];
const x2 = [];
for (let i = 1; i < 500; i++) {
    const k = Math.random();
    x1.push(Math.random() + 1);
    x2.push(Math.random() + 1.1);
}
const trace1 = {
    x: x1,
    type: 'histogram',
    opacity: 0.5,
    marker: {
        color: 'green'
    }
};
const trace2 = {
    x: x2,
    type: 'histogram',
    opacity: 0.6,
    marker: {
        color: 'red'
    }
};

const data = [trace1, trace2];
const layout = { barmode: 'overlay' };
Plotly.newPlot('myDiv', data, layout);
```

## Stacked Histograms

```javascript
const x1 = [];
const x2 = [];
for (let i = 0; i < 500; i++) {
    x1[i] = Math.random();
    x2[i] = Math.random();
}

const trace1 = {
    x: x1,
    type: 'histogram'
};
const trace2 = {
    x: x2,
    type: 'histogram'
};
const data = [trace1, trace2];
const layout = { barmode: 'stack' };
Plotly.newPlot('myDiv', data, layout);
```

## Colored and Styled Histograms

```javascript
const x1 = [];
const x2 = [];
const y1 = [];
const y2 = [];
for (let i = 1; i < 500; i++) {
    const k = Math.random();
    x1.push(k * 5);
    x2.push(k * 10);
    y1.push(k);
    y2.push(k * 2);
}
const trace1 = {
    x: x1,
    y: y1,
    name: 'control',
    autobinx: false,
    histnorm: 'count',
    marker: {
        color: 'rgba(255, 100, 102, 0.7)',
        line: {
            color: 'rgba(255, 100, 102, 1)',
            width: 1
        }
    },
    opacity: 0.5,
    type: 'histogram',
    xbins: {
        end: 2.8,
        size: 0.06,
        start: 0.5
    }
};
const trace2 = {
    x: x2,
    y: y2,
    autobinx: false,
    marker: {
        color: 'rgba(100, 200, 102, 0.7)',
        line: {
            color: 'rgba(100, 200, 102, 1)',
            width: 1
        }
    },
    name: 'experimental',
    opacity: 0.75,
    type: 'histogram',
    xbins: {
        end: 4,
        size: 0.06,
        start: -3.2
    }
};
const data = [trace1, trace2];
const layout = {
    bargap: 0.05,
    bargroupgap: 0.2,
    barmode: 'overlay',
    title: {
        text: 'Sampled Results'
    },
    xaxis: {
        title: {
            text: 'Value'
        }
    },
    yaxis: {
        title: {
            text: 'Count'
        }
    }
};
Plotly.newPlot('myDiv', data, layout);
```

## Normalized Histogram

```javascript
const x = [];
for (let i = 0; i < 500; i++) {
    x[i] = Math.random();
}

const data = [
    {
        x,
        type: 'histogram',
        histnorm: 'probability',
        marker: {
            color: 'rgb(255,255,100)'
        }
    }
];
Plotly.newPlot('myDiv', data);
```

## Cumulative Histogram

```javascript
const x = [];
for (let i = 0; i < 500; i++) {
    x[i] = Math.random();
}

const trace = {
    x,
    type: 'histogram',
    cumulative: { enabled: true }
};
const data = [trace];
Plotly.newPlot('myDiv', data);
```

## Specify Binning Function

```javascript
const x = ['Apples', 'Apples', 'Apples', 'Oranges', 'Bananas'];
const y = ['5', '10', '3', '10', '5'];

const data = [
    {
        histfunc: 'count',
        y,
        x,
        type: 'histogram',
        name: 'count'
    },
    {
        histfunc: 'sum',
        y,
        x,
        type: 'histogram',
        name: 'sum'
    }
];

Plotly.newPlot('myDiv', data);
```
