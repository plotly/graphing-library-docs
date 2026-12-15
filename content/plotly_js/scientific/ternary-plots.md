---
name: Ternary Plots
description: How to create D3.js-based ternary plots. Examples of Ternary Plots with plotly.
permalink: javascript/ternary-plots/
thumbnail: thumbnail/ternary-plot.jpg
redirect_from: javascript/ternary-plot/
---

## Basic Ternary Plot with Markers

```javascript
const rawData = [
    { journalist: 75, developer: 25, designer: 0, label: 'point 1' },
    { journalist: 70, developer: 10, designer: 20, label: 'point 2' },
    { journalist: 75, developer: 20, designer: 5, label: 'point 3' },
    { journalist: 5, developer: 60, designer: 35, label: 'point 4' },
    { journalist: 10, developer: 80, designer: 10, label: 'point 5' },
    { journalist: 10, developer: 90, designer: 0, label: 'point 6' },
    { journalist: 20, developer: 70, designer: 10, label: 'point 7' },
    { journalist: 10, developer: 20, designer: 70, label: 'point 8' },
    { journalist: 15, developer: 5, designer: 80, label: 'point 9' },
    { journalist: 10, developer: 10, designer: 80, label: 'point 10' },
    { journalist: 20, developer: 10, designer: 70, label: 'point 11' }
];

Plotly.newPlot(
    'myDiv',
    [
        {
            type: 'scatterternary',
            mode: 'markers',
            a: rawData.map((d) => d.journalist),
            b: rawData.map((d) => d.developer),
            c: rawData.map((d) => d.designer),
            text: rawData.map((d) => d.label),
            marker: {
                symbol: 100,
                color: '#DB7365',
                size: 14,
                line: { width: 2 }
            }
        }
    ],
    {
        ternary: {
            sum: 100,
            aaxis: makeAxis('Journalist', 0),
            baxis: makeAxis('<br>Developer', 45),
            caxis: makeAxis('<br>Designer', -45),
            bgcolor: '#fff1e0'
        },
        annotations: [
            {
                showarrow: false,
                text: 'Replica of Tom Pearson\'s <a href="http://bl.ocks.org/tomgp/7674234">block</a>',
                x: 1.0,
                y: 1.3,
                font: { size: 15 }
            }
        ],
        paper_bgcolor: '#fff1e0'
    }
);

function makeAxis(title, tickangle) {
    return {
        title: {
            text: title,
            font: {
                size: 20
            }
        },
        tickangle,
        tickfont: {
            size: 15
        },
        tickcolor: 'rgba(0,0,0,0)',
        ticklen: 5,
        showline: true,
        showgrid: true
    };
}
```

Inspired from Tom Pearson's <a href="http://bl.ocks.org/tomgp/7674234">block</a>

## Soil Types Ternary Plot

```javascript
const url =
    'https://gist.githubusercontent.com/davenquinn/988167471993bc2ece29/raw/f38d9cb3dd86e315e237fde5d65e185c39c931c2/data.json';

d3.json(url, (err, rawData) => {
    if (err) throw err;

    plot(rawData);
});

function plot(rawData) {
    const data = Object.keys(rawData).map((k) => {
        const pts = rawData[k];

        return {
            type: 'scatterternary',
            mode: 'lines',
            name: k,
            a: pts.map((d) => d.clay),
            b: pts.map((d) => d.sand),
            c: pts.map((d) => d.silt),
            line: { color: '#c00' }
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
                text: 'Replica of Daven Quinn\'s <a href="http://bl.ocks.org/davenquinn/988167471993bc2ece29">block</a>',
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

## Spikelines

*New in 4.2*

Set `showspikes` on a ternary axis to draw a spikeline from the hovered point to that axis. Each spikeline carries a label with the axis value, formatted with the axis `hoverformat`. `spikecolor`, `spikedash`, `spikethickness`, `spikemode` and `spikesnap` style the lines, as on cartesian axes. If `spikecolor` is not set, the spikeline takes the color of the trace.

```javascript
const axis = (title) => ({
    title: { text: title },
    showspikes: true,
    spikethickness: 1,
    hoverformat: '.0f'
});

const data = [
    {
        type: 'scatterternary',
        mode: 'markers',
        a: [75, 70, 75, 5, 10, 10, 20, 10, 15, 10, 20],
        b: [25, 10, 20, 60, 80, 90, 70, 20, 5, 10, 10],
        c: [0, 20, 5, 35, 10, 0, 10, 70, 80, 80, 70],
        marker: { size: 12, color: '#DB7365' }
    }
];

const layout = {
    title: { text: 'Hover a point to show its spikelines' },
    ternary: {
        sum: 100,
        aaxis: axis('Journalist'),
        baxis: axis('Developer'),
        caxis: axis('Designer')
    }
};

Plotly.newPlot('myDiv', data, layout);
```

