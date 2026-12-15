---
name: Legends
description: How to modify the legend in D3.js-based javascript graphs. Seven
  examples of how to move, color, and hide the legend.
permalink: javascript/legend/
thumbnail: thumbnail/legends.gif
redirect_from: javascript-graphing-library/legend/
---

## Hiding the Legend

```javascript
const trace1 = {
    x: [0, 1, 2, 3, 4, 5, 6, 7, 8],
    y: [0, 3, 6, 4, 5, 2, 3, 5, 4],
    type: 'scatter'
};
const trace2 = {
    x: [0, 1, 2, 3, 4, 5, 6, 7, 8],
    y: [0, 4, 7, 8, 3, 6, 3, 3, 4],
    type: 'scatter'
};
const data = [trace1, trace2];
const layout = { showlegend: false };
Plotly.newPlot('myDiv', data, layout);
```

## Legend Names

```javascript
const trace1 = {
    x: [0, 1, 2, 3, 4, 5, 6, 7, 8],
    y: [0, 3, 6, 4, 5, 2, 3, 5, 4],
    name: 'Blue Trace',
    type: 'scatter'
};
const trace2 = {
    x: [0, 1, 2, 3, 4, 5, 6, 7, 8],
    y: [0, 4, 7, 8, 3, 6, 3, 3, 4],
    name: 'Orange Trace',
    type: 'scatter'
};
const data = [trace1, trace2];
Plotly.newPlot('myDiv', data);
```

## Legend Order

By default, legend items follow the order of the traces in `data`, and shapes come after the traces. The `legendrank` attribute of a trace or shape changes this order. Items with a smaller rank come first. The default rank is 1000. Thus, a rank below 1000 moves an item before all unranked items, and a rank above 1000 moves it after them.

In this example, the shape has the lowest rank, so it comes first. The first trace in `data` has the highest rank, so it moves to the bottom of the legend.

```javascript
const data = [
    { type: 'bar', name: 'fourth', x: ['a', 'b'], y: [2, 1], legendrank: 5 },
    { type: 'bar', name: 'second', x: ['a', 'b'], y: [2, 1], legendrank: 4 },
    { type: 'bar', name: 'first', x: ['a', 'b'], y: [1, 2], legendrank: 2 },
    { type: 'bar', name: 'third', x: ['a', 'b'], y: [1, 2], legendrank: 3 }
];

const layout = {
    shapes: [
        {
            type: 'line',
            name: 'line shape',
            legendrank: 1,
            showlegend: true,
            xref: 'paper',
            x0: 0.05,
            x1: 0.45,
            y0: 1.5,
            y1: 1.5,
            line: { dash: '5px' }
        }
    ]
};

Plotly.newPlot('myDiv', data, layout);
```

### Legend Order of Pie Slices

*New in 3.6*

For `pie` traces, `legendrank` also accepts an array, with one rank for each slice. In this example, the legend lists the slices in the order of their ranks, not in the order of `values`.

```javascript
const data = [
    {
        type: 'pie',
        labels: ['Oxygen', 'Hydrogen', 'Carbon', 'Nitrogen', 'Other'],
        values: [4500, 2500, 1053, 500, 600],
        legendrank: [3, 1, 2, 5, 4]
    }
];

Plotly.newPlot('myDiv', data);
```

## Positioning the Legend Inside the Plot

```javascript
const trace1 = {
    x: [0, 1, 2, 3, 4, 5, 6, 7, 8],
    y: [0, 3, 6, 4, 5, 2, 3, 5, 4],
    type: 'scatter'
};
const trace2 = {
    x: [0, 1, 2, 3, 4, 5, 6, 7, 8],
    y: [0, 4, 7, 8, 3, 6, 3, 3, 4],
    type: 'scatter'
};
const data = [trace1, trace2];
const layout = {
    showlegend: true,
    legend: {
        x: 1,
        xanchor: 'right',
        y: 1
    }
};
Plotly.newPlot('myDiv', data, layout);
```

## Positioning the Legend Outside the Plot

```javascript
const trace1 = {
    x: [0, 1, 2, 3, 4, 5, 6, 7, 8],
    y: [0, 3, 6, 4, 5, 2, 3, 5, 4],
    type: 'scatter'
};
const trace2 = {
    x: [0, 1, 2, 3, 4, 5, 6, 7, 8],
    y: [0, 4, 7, 8, 3, 6, 3, 3, 4],
    type: 'scatter'
};
const data = [trace1, trace2];
const layout = {
    showlegend: true,
    legend: {
        x: 1,
        y: 0.5
    }
};
Plotly.newPlot('myDiv', data, layout);
```

## Styling and Coloring the Legend

```javascript
const trace1 = {
    x: [0, 1, 2, 3, 4, 5, 6, 7, 8],
    y: [0, 3, 6, 4, 5, 2, 3, 5, 4],
    type: 'scatter'
};
const trace2 = {
    x: [0, 1, 2, 3, 4, 5, 6, 7, 8],
    y: [0, 4, 7, 8, 3, 6, 3, 3, 4],
    type: 'scatter'
};
const data = [trace1, trace2];
const layout = {
    legend: {
        x: 0,
        y: 1,
        traceorder: 'normal',
        font: {
            family: 'sans-serif',
            size: 12,
            color: '#000'
        },
        bgcolor: '#E2E2E2',
        bordercolor: '#FFFFFF',
        borderwidth: 2
    }
};
Plotly.newPlot('myDiv', data, layout);
```

## Changing the orientation of Legend

```javascript
const trace1 = {
    x: [0, 1, 2, 3, 4, 5, 6, 7, 8],
    y: [0, 3, 6, 4, 5, 2, 3, 5, 4],
    type: 'scatter'
};
const trace2 = {
    x: [0, 1, 2, 3, 4, 5, 6, 7, 8],
    y: [0, 4, 7, 8, 3, 6, 3, 3, 4],
    type: 'scatter'
};
const data = [trace1, trace2];
const layout = { showlegend: true, legend: { orientation: 'h' } };

Plotly.newPlot('myDiv', data, layout);
```

## Hiding Legend Entries

```javascript
const trace1 = {
    x: [0, 1, 2],
    y: [1, 2, 3],
    name: 'First Trace',
    showlegend: false,
    type: 'scatter'
};
const trace2 = {
    x: [0, 1, 2, 3],
    y: [8, 4, 2, 0],
    name: 'Second Trace',
    showlegend: true,
    type: 'scatter'
};
const data = [trace1, trace2];
Plotly.newPlot('myDiv', data);
```

## Grouped Legend

```javascript
const trace1 = {
    x: [1, 2, 3],
    y: [2, 1, 3],
    legendgroup: 'group',
    marker: { color: 'rgb(164, 194, 244)' },
    mode: 'markers',
    name: 'first legend group',
    type: 'scatter'
};

const trace2 = {
    x: [1, 2, 3],
    y: [2, 2, 2],
    legendgroup: 'group',
    line: { color: 'rgb(164, 194, 244)' },
    mode: 'lines',
    name: 'first legend group - average',
    type: 'scatter'
};

const trace3 = {
    x: [1, 2, 3],
    y: [4, 9, 2],
    legendgroup: 'group2',
    marker: { color: 'rgb(142, 124, 195)' },
    mode: 'markers',
    name: 'second legend group',
    type: 'scatter'
};

const trace4 = {
    x: [1, 2, 3],
    y: [5, 5, 5],
    legendgroup: 'group2',
    line: { color: 'rgb(142, 124, 195)' },
    mode: 'lines',
    name: 'second legend group - average',
    type: 'scatter'
};

const data = [trace1, trace2, trace3, trace4];

Plotly.newPlot('myDiv', data);
```

## Subplot Grouped Legend

```javascript
const trace1 = {
    x: ['a'],
    y: [2],
    legendgroup: 'a',
    marker: {
        color: 'rgba(102,194,165,1)',
        line: { color: 'transparent' }
    },
    name: 'a',
    type: 'bar',
    xaxis: 'x',
    yaxis: 'y'
};

const trace2 = {
    x: ['b'],
    y: [3],
    legendgroup: 'b',
    marker: {
        color: 'rgba(252,141,98,1)',
        line: { color: 'transparent' }
    },
    name: 'b',
    type: 'bar',
    xaxis: 'x',
    yaxis: 'y'
};

const trace3 = {
    x: ['c'],
    y: [2],
    legendgroup: 'c',
    marker: {
        color: 'rgba(141,160,203,1)',
        line: { color: 'transparent' }
    },
    name: 'c',
    type: 'bar',
    xaxis: 'x',
    yaxis: 'y'
};

const trace4 = {
    x: ['a'],
    y: [4],
    legendgroup: 'a',
    marker: {
        color: 'rgba(102,194,165,1)',
        line: { color: 'transparent' }
    },
    name: 'a',
    showlegend: false,
    type: 'bar',
    xaxis: 'x2',
    yaxis: 'y2'
};

const trace5 = {
    x: ['b'],
    y: [2],
    legendgroup: 'b',
    marker: {
        color: 'rgba(252,141,98,1)',
        line: { color: 'transparent' }
    },
    name: 'b',
    showlegend: false,
    type: 'bar',
    xaxis: 'x2',
    yaxis: 'y2'
};

const trace6 = {
    x: ['c'],
    y: [4],
    legendgroup: 'c',
    marker: {
        color: 'rgba(141,160,203,1)',
        line: { color: 'transparent' }
    },
    name: 'c',
    showlegend: false,
    type: 'bar',
    xaxis: 'x2',
    yaxis: 'y2'
};

const data = [trace1, trace2, trace3, trace4, trace5, trace6];

const layout = {
    hovermode: 'closest',
    margin: {
        r: 10,
        t: 25,
        b: 40,
        l: 60
    },
    showlegend: true,
    xaxis: {
        anchor: 'y',
        categoryorder: 'array',
        domain: [0, 1],
        type: 'category',
        showgrid: false,
        showticklabels: false
    },
    xaxis2: {
        anchor: 'y2',
        categoryorder: 'array',
        domain: [0, 1],
        type: 'category',
        showgrid: false
    },
    yaxis: {
        anchor: 'x',
        domain: [0.52, 1],
        showgrid: false
    },
    yaxis2: {
        anchor: 'x2',
        domain: [0, 0.48],
        showgrid: false
    }
};

Plotly.newPlot('myDiv', data, layout);
```

## Legend Group Click Behavior

A click on a grouped legend item toggles the whole group. `legend.groupclick` changes that. Set it to `toggleitem`, and a click toggles only the item under the cursor.

*New in 4.1*

`legend.groupdoubleclick` makes the same choice for a double-click. It takes the same two values, and it defaults to the value of `groupclick`.

A double-click also isolates what it acts on, because `legend.itemdoubleclick` defaults to `toggleothers`. In the example below, a click toggles one trace. A double-click shows one whole group and hides the other.

```javascript
const trace1 = {
    x: [1, 2, 3],
    y: [2, 1, 3],
    legendgroup: 'group',
    marker: { color: 'rgb(164, 194, 244)' },
    mode: 'markers',
    name: 'first legend group',
    type: 'scatter'
};

const trace2 = {
    x: [1, 2, 3],
    y: [2, 2, 2],
    legendgroup: 'group',
    line: { color: 'rgb(164, 194, 244)' },
    mode: 'lines',
    name: 'first legend group - average',
    type: 'scatter'
};

const trace3 = {
    x: [1, 2, 3],
    y: [4, 9, 2],
    legendgroup: 'group2',
    marker: { color: 'rgb(142, 124, 195)' },
    mode: 'markers',
    name: 'second legend group',
    type: 'scatter'
};

const trace4 = {
    x: [1, 2, 3],
    y: [5, 5, 5],
    legendgroup: 'group2',
    line: { color: 'rgb(142, 124, 195)' },
    mode: 'lines',
    name: 'second legend group - average',
    type: 'scatter'
};

const data = [trace1, trace2, trace3, trace4];

const layout = {
    legend: {
        groupclick: 'toggleitem',
        groupdoubleclick: 'togglegroup'
    }
};

Plotly.newPlot('myDiv', data, layout);
```

## Legend Title Click Behavior

```javascript
const trace1 = {
    x: [1, 2, 3],
    y: [2, 1, 3],
    name: 'Trace 1',
    type: 'scatter'
};

const trace2 = {
    x: [1, 2, 3],
    y: [1, 3, 2],
    name: 'Trace 2',
    type: 'scatter'
};

const trace3 = {
    x: [1, 2, 3],
    y: [3, 2, 1],
    name: 'Trace 3',
    legend: 'legend2',
    type: 'scatter'
};

const trace4 = {
    x: [1, 2, 3],
    y: [2, 3, 1],
    name: 'Trace 4',
    legend: 'legend2',
    type: 'scatter'
};

const data = [trace1, trace2, trace3, trace4];

const layout = {
    legend: {
        title: { text: 'First Legend' },
        titleclick: 'toggleothers',
        titledoubleclick: 'toggle'
    },
    legend2: {
        title: { text: 'Second Legend' },
        titleclick: 'toggleothers',
        titledoubleclick: 'toggle',
        y: 0.5
    }
};

Plotly.newPlot('myDiv', data, layout);
```

## Legend Item Height

*New in 4.2*

`legend.itemheight` sets the height in pixels of the legend swatch for traces with a `fill`. The default and the minimum are 6. A taller swatch shows more of the trace fill, which helps a reader match a `fillpattern` to its legend item. Every legend item grows to fit the swatch, so a larger value makes every row of the legend taller.

```javascript
const x = [1, 2, 3, 4, 5];

const data = [
    {
        x: x,
        y: [3, 4, 3, 5, 4],
        name: 'Hatched',
        fill: 'tozeroy',
        fillpattern: { shape: '/', size: 8 },
        type: 'scatter'
    },
    {
        x: x,
        y: [1, 2, 1.5, 2.5, 2],
        name: 'Dotted',
        fill: 'tozeroy',
        fillpattern: { shape: '.', size: 8 },
        type: 'scatter'
    }
];

const layout = {
    title: { text: 'legend.itemheight: 24' },
    legend: { itemheight: 24 }
};

Plotly.newPlot('myDiv', data, layout);
```
