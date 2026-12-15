---
name: Treemaps
description: How to make a D3.js-based treemap chart in javascript to visualize
  hierarchical data.
permalink: javascript/treemaps/
thumbnail: thumbnail/treemap.png
---

## Basic Treemap

[Treemap charts](https://en.wikipedia.org/wiki/Treemapping) visualize hierarchical data using nested rectangles. Same as [Sunburst](https://plotly.com/javascript/sunburst-charts/) the hierarchy is defined by [labels](https://plotly.com/javascript/reference/treemap/#treemap-labels) and [parents](https://plotly.com/javascript/reference/treemap/#treemap-parents) attributes. Click on one sector to zoom in/out, which also displays a pathbar in the upper-left corner of your treemap. To zoom out you can use the path bar as well.

```javascript
const data = [
    {
        type: 'treemap',
        labels: ['Eve', 'Cain', 'Seth', 'Enos', 'Noam', 'Abel', 'Awan', 'Enoch', 'Azura'],
        parents: ['', 'Eve', 'Eve', 'Seth', 'Seth', 'Eve', 'Eve', 'Awan', 'Eve']
    }
];

Plotly.newPlot('myDiv', data);
```

## Set Different Attributes in Treemap

This example uses the following attributes:

1. [values](https://plotly.com/javascript/reference/treemap/#treemap-values): sets the values associated with each of the sectors.
2. [textinfo](https://plotly.com/javascript/reference/treemap/#treemap-textinfo): determines which trace information appear on the graph that can be 'text', 'value', 'current path', 'percent root', 'percent entry', and 'percent parent', or any combination of them.
3. [pathbar](https://plotly.com/javascript/reference/treemap/#treemap-pathbar): a main extra feature of treemap to display the current path of the visible portion of the hierarchical map. It may also be useful for zooming out of the graph.
4. [branchvalues](https://plotly.com/javascript/reference/treemap/#treemap-branchvalues): determines how the items in `values` are summed. When set to "total", items in `values` are taken to be value of all its descendants. In the example below Eva = 65, which is equal to 14 + 12 + 10 + 2 + 6 + 6 + 1 + 4.

When set to "remainder", items in `values` corresponding to the root and the branches sectors are taken to be the extra part not part of the sum of the values at their leaves.

```javascript
const labels = ['Eve', 'Cain', 'Seth', 'Enos', 'Noam', 'Abel', 'Awan', 'Enoch', 'Azura'];
const parents = ['', 'Eve', 'Eve', 'Seth', 'Seth', 'Eve', 'Eve', 'Awan', 'Eve'];
const data = [
    {
        type: 'treemap',
        labels,
        parents,
        values: [10, 14, 12, 10, 2, 6, 6, 1, 4],
        textinfo: 'label+value+percent parent+percent entry',
        domain: { x: [0, 0.48] },
        outsidetextfont: { size: 20, color: '#377eb8' },
        marker: { line: { width: 2 } },
        pathbar: { visible: false }
    },
    {
        type: 'treemap',
        branchvalues: 'total',
        labels,
        parents,
        domain: { x: [0.52, 1] },
        values: [65, 14, 12, 10, 2, 6, 6, 1, 4],
        textinfo: 'label+value+percent parent+percent entry',
        outsidetextfont: { size: 20, color: '#377eb8' },
        marker: { line: { width: 2 } },
        pathbar: { visible: false }
    }
];
const layout = {
    annotations: [
        {
            showarrow: false,
            text: 'branchvalues: <b>remainder</b>',
            x: 0.25,
            xanchor: 'center',
            y: 1.1,
            yanchor: 'bottom'
        },
        {
            showarrow: false,
            text: 'branchvalues: <b>total</b>',
            x: 0.75,
            xanchor: 'center',
            y: 1.1,
            yanchor: 'bottom'
        }
    ]
};

Plotly.newPlot('myDiv', data, layout);
```

## Set Color of Treemap Sectors

There are three different ways to change the color of the sectors in Treemap:
1) [marker.colors](https://plotly.com/javascript/reference/treemap/#treemap-marker-colors), 2) [colorway](https://plotly.com/javascript/reference/layout/#layout-colorway), 3) [colorscale](https://plotly.com/javascript/reference/treemap/#treemap-marker-colorscale). The following examples show how to use each of them.

```javascript
const labels = ['A1', 'A2', 'A3', 'A4', 'A5', 'B1', 'B2'];
const parents = ['', 'A1', 'A2', 'A3', 'A4', '', 'B1'];
const data = [
    {
        type: 'treemap',
        labels,
        parents,
        marker: { colors: ['pink', 'royalblue', 'lightgray', 'purple', 'cyan', 'lightgray', 'lightblue'] }
    }
];

Plotly.newPlot('myDiv', data);
```

## Example

This example uses `treemapcolorway` attribute, which should be set in layout.

```javascript
const labels = ['A1', 'A2', 'A3', 'A4', 'A5', 'B1', 'B2'];
const parents = ['', 'A1', 'A2', 'A3', 'A4', '', 'B1'];
const data = [
    {
        type: 'treemap',
        labels,
        parents
    }
];
const layout = { treemapcolorway: ['pink', 'lightgray'] };

Plotly.newPlot('myDiv', data, layout);
```

## Example

This example uses marker.colorscale to change the sector's color.

```javascript
const values = ['11', '12', '13', '14', '15', '20', '30'];
const labels = ['A1', 'A2', 'A3', 'A4', 'A5', 'B1', 'B2'];
const parents = ['', 'A1', 'A2', 'A3', 'A4', '', 'B1'];

const data = [
    {
        type: 'treemap',
        values,
        labels,
        parents,
        marker: { colorscale: 'Blues' }
    }
];

Plotly.newPlot('myDiv', data);
```

## Nested Layers in Treemap

The following example uses hierarchical data that includes layers and grouping. Treemap and [Sunburst](https://plotly.com/javascript/sunburst-charts/) charts reveal insights into the data, and the format of your hierarchical data. [maxdepth](https://plotly.com/javascript/reference/treemap/#treemap-maxdepth) attribute sets the number of rendered sectors from the given level.

```javascript
d3.csv('https://raw.githubusercontent.com/plotly/datasets/master/coffee-flavors.csv', (err, rows) => {
    function unpack(rows, key) {
        return rows.map((row) => row[key]);
    }

    const data = [
        {
            type: 'treemap',
            ids: unpack(rows, 'ids'),
            labels: unpack(rows, 'labels'),
            parents: unpack(rows, 'parents')
        }
    ];

    Plotly.newPlot('myDiv', data);
});
```
