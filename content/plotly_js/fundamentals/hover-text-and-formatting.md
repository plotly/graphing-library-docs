---
name: Hover Text and Formatting
description: How to add hover text and format hover values in D3.js-based javascript charts.
permalink: javascript/hover-text-and-formatting/
thumbnail: thumbnail/hover-text.png
redirect_from: javascript-graphing-library/hover-text-and-formatting/
---

## Adding Hover Text to Data in Line and Scatter Plots

```javascript
const data = [
    {
        x: [0, 0.5, 1, 1.5, 2],
        y: [1, 3, 2, 4, 2],
        mode: 'markers',
        marker: { size: 16 },
        text: ['Text A', 'Text B', 'Text C', 'Text D', 'Text E'],
        type: 'scatter'
    }
];
const layout = {
    title: {
        text: 'Hover over the points to see the text'
    }
};
Plotly.newPlot('myDiv', data, layout);
```

## Rounding X and Y Hover Values

```javascript browser
// Round x and y hover values by setting hoverformat in layout.xaxis and/or layout.yaxis
// using D3 number formatting ( https://github.com/mbostock/d3/wiki/Formatting )

var N = 40,
    x = d3.range(N).map(d3.random.normal()),
    y1 = d3.range(N).map(d3.random.normal()),
    y2 = d3.range(N).map(d3.random.normal()),
    data = [
        {
            x: x,
            y: y1,
            type: 'scatter',
            mode: 'markers',
            marker: { color: 'rgba(200, 50, 100, .7)', size: 16 },
            hoverinfo: 'x+y'
        },
        {
            x: x,
            y: y2,
            type: 'scatter',
            mode: 'markers',
            marker: { color: 'rgba(10, 180, 180, .8)', size: 16 },
            hoverinfo: 'x+y'
        }
    ];
const layout = {
    hovermode: 'closest',
    title: {
        text: 'Formatting X & Y Hover Values'
    },
    xaxis: {
        zeroline: false,
        hoverformat: '.2f',
        title: {
            text: 'Rounded: 2 values after the decimal point on hover'
        }
    },
    yaxis: {
        zeroline: false,
        hoverformat: '.2r',
        title: {
            text: 'Rounded: 2 significant values on hover'
        }
    }
};

Plotly.newPlot('myDiv', data, layout);
```

## Unified Hover Mode

If "x unified" (or "y unified"), a single hoverlabel will appear for multiple points at the closest x- (or y-) coordinate within the `hoverdistance` with the caveat that no more than one hoverlabel will appear per trace.

```javascript
const data = [
    {
        x: ['2020-01-01', '2020-02-01', '2020-03-01', '2020-04-01'],
        y: [10, 15, 12, 18],
        mode: 'markers+lines',
        name: 'Series A',
        hovertemplate: null,
        type: 'scatter'
    },
    {
        x: ['2020-01-01', '2020-02-01', '2020-03-01', '2020-04-01'],
        y: [8, 12, 16, 14],
        mode: 'markers+lines',
        name: 'Series B',
        hovertemplate: null,
        type: 'scatter'
    }
];

const layout = {
    title: {
        text: "layout.hovermode='x unified'"
    },
    hovermode: 'x unified',
    xaxis: {
        title: 'Date'
    },
    yaxis: {
        title: 'Value'
    }
};

Plotly.newPlot('myDiv', data, layout);
```

## Sorting Items in Unified Hover Labels

*New in 3.6*

In `'x unified'` and `'y unified'` hover modes, the items in the hover label follow the order of the traces in `data`. This is the default, `hoversort: 'trace'`. Set `layout.hoversort` to `'value descending'` or `'value ascending'` to sort the items by the value that they show. Sorted items make it easier to compare the traces at each point.

```javascript
const months = ['2020-01-01', '2020-02-01', '2020-03-01', '2020-04-01', '2020-05-01', '2020-06-01'];

const data = [
    { x: months, y: [10, 14, 18, 15, 12, 20], mode: 'lines+markers', name: 'Series A', type: 'scatter' },
    { x: months, y: [16, 12, 11, 17, 19, 14], mode: 'lines+markers', name: 'Series B', type: 'scatter' },
    { x: months, y: [12, 18, 15, 11, 16, 17], mode: 'lines+markers', name: 'Series C', type: 'scatter' }
];

const layout = {
    title: { text: "layout.hoversort='value descending'" },
    hovermode: 'x unified',
    hoversort: 'value descending'
};

Plotly.newPlot('myDiv', data, layout);
```

## Custom Unified Hover Title

*New in 3.1*

Customize the title shown in unified hovermode by specifying `unifiedhovertitle.text`. The unified hover title is a template string that supports using variables from the data. Numbers are formatted using d3-format's syntax `%{variable:d3-format}`, for example `"Price: %{y:$.2f}"`. Dates are formatted using d3-time-format's syntax `%{variable|d3-time-format}`, for example `"Day: %{x|%A}"`.

```javascript
const data = [
    {
        x: ['2020-01-01', '2020-02-01', '2020-03-01', '2020-04-01'],
        y: [150.25, 165.5, 142.75, 178.9],
        mode: 'lines+markers',
        name: 'Stock A',
        type: 'scatter'
    },
    {
        x: ['2020-01-01', '2020-02-01', '2020-03-01', '2020-04-01'],
        y: [85.3, 92.15, 88.45, 95.2],
        mode: 'lines+markers',
        name: 'Stock B',
        type: 'scatter'
    }
];

const layout = {
    title: {
        text: 'Stock Prices with Custom Unified Hover Title'
    },
    hovermode: 'x unified',
    xaxis: {
        title: 'Date',
        unifiedhovertitle: {
            text: '<b>%{x|%A, %B %d, %Y}</b>'
        }
    },
    yaxis: {
        title: 'Price (USD)',
        tickprefix: '$'
    }
};

Plotly.newPlot('myDiv', data, layout);
```
