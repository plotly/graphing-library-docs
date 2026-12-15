---
name: Setting Graph Size
description: How to change the size of D3.js-based graphs in javascript.
permalink: javascript/setting-graph-size/
thumbnail: thumbnail/multiple-axes.jpg
redirect_from: javascript-graphing-library/setting-graph-size/
---

## Adjusting Height, Width, and Margins

```javascript
const data = [
    {
        x: [0, 1, 2, 3, 4, 5, 6, 7, 8],
        y: [0, 1, 2, 3, 4, 5, 6, 7, 8],
        type: 'scatter'
    }
];
const layout = {
    autosize: false,
    width: 500,
    height: 500,
    margin: {
        l: 50,
        r: 50,
        b: 100,
        t: 100,
        pad: 4
    },
    paper_bgcolor: '#7f7f7f',
    plot_bgcolor: '#c7c7c7'
};
Plotly.newPlot('myDiv', data, layout);
```

## Automatically Adjust Margins

Set `automargin=true` ([reference](https://plotly.com/python/reference/layout/xaxis/#layout-xaxis-automargin)) and Plotly will automatically increase the margin size to prevent ticklabels from being cut off or overlapping with axis titles.

```javascript
const data = [
    {
        x: ['Apples', 'Oranges', 'Watermelon', 'Pears'],
        y: [3, 2, 1, 4],
        type: 'bar'
    }
];
const layout = {
    autosize: false,
    width: 500,
    height: 500,
    yaxis: {
        title: {
            text: 'Y-axis Title',
            font: { size: 30 }
        },
        ticktext: ['long label', 'Very long label', '3', 'label'],
        tickvals: [1, 2, 3, 4],
        tickmode: 'array',
        automargin: true
    },
    paper_bgcolor: '#7f7f7f',
    plot_bgcolor: '#c7c7c7'
};
Plotly.newPlot('myDiv', data, layout);
```
