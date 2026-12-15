---
name: Text Template
description: How to use D3.js-based text template in Plotly.js.
permalink: javascript/texttemplate/
thumbnail: thumbnail/texttemplate.jpg
---

## Add Text Template in Pie Chart

To show an arbitrary text in your chart you can use [texttemplate](https://plotly.com/javascript/reference/pie/#pie-texttemplate), which is a template string used for rendering the information, and will override [textinfo](https://plotly.com/javascript/reference/treemap/#treemap-textinfo).

```javascript
const data = [
    {
        type: 'pie',
        values: [2, 5, 3, 2.5],
        labels: ['R', 'Python', 'Java Script', 'Matlab'],
        texttemplate: '%{label}: %{value} (%{percent})',
        textposition: 'inside'
    }
];

Plotly.newPlot('myDiv', data);
```

## Customize Text Template

The following example uses [textfont](https://plotly.com/javascript/reference/scatterternary/#scatterternary-textfont) to customize the added text.

```javascript
const data = [
    {
        type: 'scatterternary',
        a: [3, 2, 5],
        b: [2, 5, 2],
        c: [5, 2, 2],
        mode: 'markers+text',
        text: ['A', 'B', 'C'],
        texttemplate: '%{text}<br>(%{a:.2f}, %{b:.2f}, %{c:.2f})',
        textposition: 'bottom center',
        textfont: { family: 'Times', size: [18, 21, 20], color: ['IndianRed', 'MediumPurple', 'DarkOrange'] }
    }
];

Plotly.newPlot('myDiv', data);
```

## Set Date in Text Template

The following example displays how to show date by setting [axis.type](https://plotly.com/javascript/reference/layout/yaxis/#layout-yaxis-type) in [funnel charts](https://plotly.com/javascript/funnel-charts/).

```javascript
const data = [
    {
        type: 'funnel',
        name: 'Montreal',
        orientation: 'h',
        y: ['2018-01-01', '2018-07-01', '2019-01-01', '2020-01-01'],
        x: [100, 60, 40, 20],
        textposition: 'inside',
        texttemplate: '%{label}'
    },
    {
        type: 'funnel',
        name: 'Vancouver',
        orientation: 'h',
        y: ['2018-01-01', '2018-07-01', '2019-01-01', '2020-01-01'],
        x: [90, 70, 50, 10],
        textposition: 'inside',
        textinfo: 'label'
    }
];

const layout = { yaxis: { type: 'date' } };

Plotly.newPlot('myDiv', data, layout);
```
