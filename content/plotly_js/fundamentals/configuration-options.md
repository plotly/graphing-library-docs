---
name: Configuration Options
description: How to set the configuration options for figures in JavaScript.
permalink: javascript/configuration-options/
thumbnail: thumbnail/modebar-icons.png
---

## Scroll and Zoom

```javascript
// mousewheel or two-finger scroll zooms the plot

const trace1 = {
    x: ['2020-10-04', '2021-11-04', '2023-12-04'],
    y: [90, 40, 60],
    type: 'scatter'
};

const data = [trace1];

const layout = {
    title: {
        text: 'Scroll and Zoom'
    },
    showlegend: false
};

Plotly.newPlot('myDiv', data, layout, { scrollZoom: true });
```

## Editable Mode

In editable mode, users can edit the chart title, axis labels and trace names in the legend.

```javascript
const trace1 = {
    x: [0, 1, 2, 3, 4],
    y: [1, 5, 3, 7, 5],
    mode: 'lines+markers',
    type: 'scatter'
};

const trace2 = {
    x: [1, 2, 3, 4, 5],
    y: [4, 0, 4, 6, 8],
    mode: 'lines+markers',
    type: 'scatter'
};

const data = [trace1, trace2];
const layout = {
    title: {
        text: 'Click Here<br>to Edit Chart Title'
    }
};

Plotly.newPlot('myDiv', data, layout, { editable: true });
```

## Making a Static Chart

```javascript
const trace1 = {
    x: [0, 1, 2, 3, 4, 5, 6],
    y: [1, 9, 4, 7, 5, 2, 4],
    mode: 'markers',
    marker: {
        size: [20, 40, 25, 10, 60, 90, 30]
    }
};

const data = [trace1];

const layout = {
    title: {
        text: 'Create a Static Chart'
    },
    showlegend: false
};

Plotly.newPlot('myDiv', data, layout, { staticPlot: true });
```

## Customize Download Plot Options

The "Download plot" button in the modebar reads `toImageButtonOptions` for the image format, size, scale and filename.

*New in 4.0*

If `filename` is not set, the file takes its name from the plot title, shortened to 40 characters and without punctuation. If the title is empty or holds LaTeX, the name comes from the subtitle. If the plot has neither, the file is `plot-image`.

```javascript
const trace1 = {
    x: [0, 1, 2, 3, 4, 5, 6],
    y: [1, 9, 4, 7, 5, 2, 4],
    mode: 'markers',
    marker: {
        size: [20, 40, 25, 10, 60, 90, 30]
    }
};

const data = [trace1];

const layout = {
    title: {
        text: 'Download Chart as SVG instead of PNG'
    },
    showlegend: false
};

const config = {
    toImageButtonOptions: {
        format: 'svg', // one of png, svg, jpeg, webp, full-json
        filename: 'custom_image',
        height: 500,
        width: 700,
        scale: 1 // Multiply title/legend/axis/canvas sizes by this factor
    }
};

Plotly.newPlot('myDiv', data, layout, config);
```

## Force The Modebar to Always Be Visible

When users hover over a figure generated with `plotly.js`, a `modebar` appears in the top-right of the figure. This presents users with several options for interacting with the figure.

By default, the `modebar` is only visible while the user is hovering over the chart. If you would like the `modebar` to always be visible regardless of whether or not the user is currently hovering over the figure, set the `displayModeBar` attribute in the `config` of your figure to `true`.

```javascript
const data = [
    {
        y: ['Marc', 'Henrietta', 'Jean', 'Claude', 'Jeffrey', 'Jonathan', 'Jennifer', 'Zacharias'],
        x: [90, 40, 60, 80, 75, 92, 87, 73],
        type: 'bar',
        orientation: 'h'
    }
];

const layout = {
    title: {
        text: 'Always Display the Modebar'
    },
    showlegend: false
};

Plotly.newPlot('myDiv', data, layout, { displayModeBar: true });
```

## Never Display The Modebar

When users hover over a figure generated with `plotly.js`, a `modebar` appears in the top-right of the figure. This presents users with several options for interacting with the figure.

By default, the `modebar` is only visible while the user is hovering over the chart. If you would like the `modebar` to never be visible, then set the `displayModeBar` attribute in the `config` of your figure to `false`.

```javascript
const trace1 = {
    x: ['Zebras', 'Lions', 'Pelicans'],
    y: [90, 40, 60],
    type: 'bar',
    name: 'New York Zoo'
};

const trace2 = {
    x: ['Zebras', 'Lions', 'Pelicans'],
    y: [10, 80, 45],
    type: 'bar',
    name: 'San Francisco Zoo'
};

const data = [trace1, trace2];

const layout = {
    title: {
        text: 'Hide the Modebar'
    },
    showlegend: true
};

Plotly.newPlot('myDiv', data, layout, { displayModeBar: false });
```

## Remove ModeBar Buttons

To delete buttons from the modebar, pass an array of strings containing the names of the buttons you want to remove to the `modeBarButtonsToRemove` attribute in the figure's configuration object. Note that different chart types have different default modebars. The following is a list of all the modebar buttons and the chart types they are associated with:

- '2D', `zoom2d`, `pan2d`, `select2d`, `lasso2d`, `zoomIn2d`, `zoomOut2d`, `autoScale2d`, `resetScale2d`
- '3D', `zoom3d`, `pan3d`, `orbitRotation`, `tableRotation`, `resetCameraDefault3d`, `resetCameraLastSave3d`, `hoverClosest3d`
- 'Cartesian', `hoverClosestCartesian`, `hoverCompareCartesian`
- 'Geo', `zoomInGeo`, `zoomOutGeo`, `resetGeo`, `hoverClosestGeo`
- 'Map', `zoomInMap`, `zoomOutMap`, `resetViewMap`
- 'Sankey', `resetSankeyGroup`
- 'Shape drawing', `drawline`, `drawopenpath`, `drawclosedpath`, `drawcircle`, `drawrect`, `eraseshape`
- 'Other', `hoverClosestPie`, `toggleHover`, `resetViews`, `toImage`, `sendChartToCloud`, `toggleSpikelines`

```javascript
const data = [
    {
        x: ['trees', 'flowers', 'hedges'],
        y: [90, 130, 40],
        type: 'bar'
    }
];

const layout = {
    title: {
        text: 'Remove Modebar Buttons'
    },
    showlegend: false
};

Plotly.newPlot('myDiv', data, layout, { modeBarButtonsToRemove: ['toImage'] });
```

## Add Buttons to ModeBar

The following example shows how to add a button to your modebar, either by using one of the [Plotly icons](https://github.com/plotly/plotly.js/blob/master/src/fonts/ploticon.js) or an [arbitrary icon](https://fontawesome.com/icons?d=gallery&m=free) with a custom behaviour.

```javascript browser
var icon1 = {
    width: 500,
    height: 600,
    path: 'M224 512c35.32 0 63.97-28.65 63.97-64H160.03c0 35.35 28.65 64 63.97 64zm215.39-149.71c-19.32-20.76-55.47-51.99-55.47-154.29 0-77.7-54.48-139.9-127.94-155.16V32c0-17.67-14.32-32-31.98-32s-31.98 14.33-31.98 32v20.84C118.56 68.1 64.08 130.3 64.08 208c0 102.3-36.15 133.53-55.47 154.29-6 6.45-8.66 14.16-8.61 21.71.11 16.4 12.98 32 32.1 32h383.8c19.12 0 32-15.6 32.1-32 .05-7.55-2.61-15.27-8.61-21.71z'
};

var colors = ['green', 'red', 'blue'];
var data = [
    {
        mode: 'lines',
        y: [2, 1, 2],
        line: { color: colors[0], width: 3, shape: 'spline' }
    }
];

var layout = {
    title: {
        text: 'add mode bar button with custom icon'
    }
};

var config = {
    displayModeBar: true,
    modeBarButtonsToAdd: [
        {
            name: 'color toggler',
            icon: icon1,
            click: function (gd) {
                var newColor = colors[Math.floor(3 * Math.random())];
                Plotly.restyle(gd, 'line.color', newColor);
            }
        },
        {
            name: 'button1',
            icon: Plotly.Icons.pencil,
            direction: 'up',
            click: function (gd) {
                alert('button1');
            }
        }
    ],
    modeBarButtonsToRemove: ['pan2d', 'select2d', 'lasso2d', 'resetScale2d', 'zoomOut2d']
};

Plotly.newPlot('myDiv', data, layout, config);
```

## Add the JSON Download Button

*New in 4.1*

The `downloadJson` modebar button saves the figure as a JSON file. The button is opt-in. Add `downloadJson` to the `modeBarButtonsToAdd` config option, or to the `layout.modebar.add` attribute.

The file holds the data, layout, frames, and config of the figure, with every default value filled in. The button uses the same `full-json` export as [`Plotly.downloadImage`](https://plotly.com/javascript/static-image-export/).

```javascript
const data = [
    {
        x: ['trees', 'flowers', 'hedges'],
        y: [90, 130, 40],
        type: 'bar'
    }
];

const layout = {
    title: { text: 'Download This Figure as JSON' }
};

const config = {
    modeBarButtonsToAdd: ['downloadJson']
};

Plotly.newPlot('myDiv', data, layout, config);
```

## Disabling Buttons for Specific Axes

*New in 3.1*

Disabling the zoom in, zoom out, and autoscale buttons for specific axes is supported on cartesian axes using the `modebardisable` attribute. In the following example, the zoom in and zoom out buttons are disabled on the `xaxis`, meaning these buttons only zoom in and out on the `yaxis`. Disable the autoscale button using `modebardisable='autoscale'`. You can also disable both autoscaling and zoom buttons using `modebardisable='zoominout+autoscale'`.

```javascript
const data = [
    {
        type: 'scatter',
        mode: 'lines+markers',
        x: ['2023-01-01', '2023-02-01', '2023-03-01', '2023-04-01', '2023-05-01', '2023-06-01'],
        y: [150, 160, 155, 170, 165, 180],
        name: 'Google Stock Price'
    }
];

const layout = {
    title: 'Google Stock Price Over Time with Mode Bar Disabled',
    xaxis: {
        title: 'Date',
        type: 'date',
        // Try zooming in or out using the modebar buttons. These only apply to the yaxis in this example.
        modebardisable: 'zoominout'
    },
    yaxis: {
        title: 'Stock Price (USD)'
    }
};

Plotly.newPlot('myDiv', data, layout);
```

## Share a Chart to Plotly Cloud

The `sendChartToCloud` modebar button, labelled "Share chart…", sends the chart to
[Plotly Cloud](https://cloud.plotly.com) and opens it in a new tab, where you can copy a sharing link and set the
chart's visibility. A confirmation dialog is shown before sending the chart.

Sharing requires a Plotly Cloud account, which can be created during the sharing process.

The button is shown by default. Set `showSendToCloud: false` to hide it, or set `plotlyServerURL` to send charts to
an alternate URL instead of the default `https://cloud.plotly.com/newchart`.

```javascript
const data = [
    {
        values: [19, 26, 55],
        labels: ['Residential', 'Non-Residential', 'Utility'],
        type: 'pie'
    }
];

const layout = {
    title: {
        text: 'Share a Chart to Plotly Cloud'
    }
};

const config = {
    // These config options match the defaults
    showSendToCloud: true,
    plotlyServerURL: 'https://cloud.plotly.com/newchart'
};

Plotly.newPlot('myDiv', data, layout, config);
```

## Change the Default Locale

Load and register a non-default locale by adding `<script src="https://cdn.plot.ly/plotly-locale-YOUR-LOCALE-latest.js"></script>`
to your HTML after the plotly.js tag and then reference the locale in the `config`. For Example, the codepen example below has
`<script src="https://cdn.plot.ly/plotly-locale-fr-latest.js"></script>` in its HTML.  For more information and a list of available locales, see
[the localization section of the plotly.js dist README](https://github.com/plotly/plotly.js/blob/v{{plotlyjs_version}}/dist/README.md#to-include-localization).

```javascript
const trace1 = {
    type: 'scatter',
    mode: 'lines',
    x: ['2018-01-01', '2018-08-31'],
    y: [10, 5],
    line: { color: '#17BECF' }
};

const trace2 = {
    type: 'scatter',
    mode: 'lines',
    x: ['2018-01-01', '2018-08-31'],
    y: [3, 7],
    line: { color: '#7F7F7F' }
};

const data = [trace1, trace2];

const layout = {
    title: {
        text: 'Custom Locale'
    }
};

const config = { locale: 'fr' };

Plotly.newPlot('myDiv', data, layout, config);
```

## Hide the Plotly Logo on the Modebar

```javascript
const trace1 = {
    x: ['trees', 'flowers', 'hedges'],
    y: [90, 130, 40],
    type: 'bar'
};

const data = [trace1];

const layout = {
    title: {
        text: 'Hide the Plotly Logo on the Modebar'
    },
    showlegend: false
};

Plotly.newPlot('myDiv', data, layout, { displaylogo: false });
```

## Making a Responsive Chart

```javascript
const trace1 = {
    type: 'bar',
    x: [1, 2, 3, 4],
    y: [5, 10, 2, 8],
    marker: {
        color: '#C8A2C8',
        line: {
            width: 2.5
        }
    }
};

const data = [trace1];

const layout = {
    title: {
        text: 'Responsive to window size!'
    },
    font: { size: 18 }
};

Plotly.newPlot('myDiv', data, layout, { responsive: true });
```

## Hide Notifications

*New in 3.5*

Plotly shows a short notification in the top-right corner of the page for some actions. Examples are a download from the modebar, the first click on a legend item, and the first zoom. Set `displayNotifier` to `false` to hide these notifications.

```javascript
const data = [
    {
        x: [1, 2, 3, 4, 5],
        y: [2, 6, 3, 8, 5],
        type: 'scatter'
    }
];

const layout = {
    title: { text: 'Notifications Hidden' }
};

const config = { displayNotifier: false };

Plotly.newPlot('myDiv', data, layout, config);
```

## Double Click Delay

`doubleClickDelay` sets the longest interval between two consecutive clicks that counts as a double-click, in milliseconds. The interval runs from the first mousedown to the second mouseup. The default is 500 ms.

This setting propagates to all on-subplot double clicks, except on geo and map subplots.

```javascript
const data = [
    {
        type: 'bar',
        y: [3, 5, 3, 2],
        x: ['2019-09-02', '2019-10-10', '2019-11-12', '2019-12-22']
    }
];

const layout = { xaxis: { type: 'date' } };

const config = { doubleClickDelay: 1000 };

Plotly.newPlot('myDiv', data, layout, config);
```
