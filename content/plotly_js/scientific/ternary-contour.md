---
name: Ternary Contour Plots
description: How to create D3.js-based ternary contour plots. Examples of
  Ternary Contour Plots with plotly.
permalink: javascript/ternary-contour/
thumbnail: thumbnail/ternary-contour.jpg
---

## Basic Filled Ternary Plot

```javascript
const url =
    'https://gist.githubusercontent.com/davenquinn/988167471993bc2ece29/raw/f38d9cb3dd86e315e237fde5d65e185c39c931c2/data.json';

const colors = [
    '#8dd3c7',
    '#ffffb3',
    '#bebada',
    '#fb8072',
    '#80b1d3',
    '#fdb462',
    '#b3de69',
    '#fccde5',
    '#d9d9d9',
    '#bc80bd',
    '#ccebc5',
    '#ffed6f'
];

d3.json(url, (err, rawData) => {
    if (err) throw err;

    plot(rawData);
});

function plot(rawData) {
    const data = Object.keys(rawData).map((k, i) => {
        let pts = rawData[k];
        pts = pts.concat(pts[0]);

        return {
            type: 'scatterternary',
            mode: 'lines',
            name: k,
            a: pts.map((d) => d.clay),
            b: pts.map((d) => d.sand),
            c: pts.map((d) => d.silt),
            line: { color: '#444' },
            fill: 'toself',
            fillcolor: colors[i],
            hoveron: 'fills+points'
        };
    });

    const layout = {
        ternary: {
            sum: 100,
            aaxis: makeAxis('Clay'),
            baxis: makeAxis('Sand'),
            caxis: makeAxis('Silt')
        },
        showlegend: false,
        width: 700,
        annotations: [
            {
                showarrow: false,
                text: 'Soil Types Fill Plot',
                x: 0.15,
                y: 1.1
            }
        ]
    };

    Plotly.newPlot('myDiv', data, layout);
}

function makeAxis(title) {
    return {
        title: {
            text: title
        },
        ticksuffix: '%',
        min: 0.01,
        linewidth: 2,
        ticks: 'outside',
        ticklen: 8,
        showgrid: true
    };
}
```

Inspired from Daven Quinn's <a href="http://bl.ocks.org/davenquinn/988167471993bc2ece29">block</a>
