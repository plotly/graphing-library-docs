---
name: Styling Markers
description: How to style markers in JavaScript.
permalink: javascript/marker-style/
thumbnail: thumbnail/marker-style.gif
---

## Add Marker Border

In order to make markers distinct, you can add a border to the markers. This can be achieved by adding the line dict to the marker dict. For example, `marker:{..., line: {...}}`.

```javascript
const x = Array.from({ length: 500 }, () => Math.random() * (6 - 3) + 3);
const y = Array.from({ length: 500 }, () => Math.random() * (6 - 3) + 3);

const data = [
    {
        x,
        y,
        type: 'scatter',
        mode: 'markers',
        marker: {
            color: 'rgb(17, 157, 255)',
            size: 20,
            line: {
                color: 'rgb(231, 99, 250)',
                width: 2
            }
        },
        showlegend: false
    },
    {
        x: [2],
        y: [4.5],
        type: 'scatter',
        mode: 'markers',
        marker: {
            color: 'rgb(17, 157, 255)',
            size: 60,
            line: {
                color: 'rgb(231, 99, 250)',
                width: 6
            }
        },
        showlegend: false
    }
];

Plotly.newPlot('myDiv', data);
```

## Dashed Marker Borders

*New in 3.4*

Set `dash` on `marker.line` to control the dash pattern of marker borders. Supported values are: `'solid'` (default), `'dot'`, `'dash'`, `'longdash'`, `'dashdot'`, `'longdashdot'`, or a custom dash length list in px (for example, `'12px,6px'`).

The `marker.line.dash` attribute is available on `scatter`, `scatterpolar`, `scattergeo`, `scatterternary`, `scattercarpet`, and `scattersmith` traces.

```javascript
const data = [
    {
        x: [1, 2, 3, 4, 5],
        y: [2, 4, 3, 5, 4],
        type: 'scatter',
        mode: 'markers',
        marker: {
            size: 25,
            color: 'white',
            line: {
                color: 'blue',
                width: 2,
                dash: 'dot'
            }
        }
    }
];

Plotly.newPlot('myDiv', data);
```

## Dashed Marker Borders - Array

You can also pass an array of dash styles to set different styles per marker.

```javascript
const styles = ['solid', 'dot', 'dash', 'longdash', 'dashdot', 'longdashdot'];

const data = [
    {
        x: [0, 1, 2, 3, 4, 5],
        y: [0, 0, 0, 0, 0, 0],
        type: 'scatter',
        mode: 'markers+text',
        text: styles,
        textposition: 'bottom center',
        marker: {
            size: 30,
            color: 'white',
            line: {
                color: 'blue',
                width: 2,
                dash: styles
            }
        }
    }
];

Plotly.newPlot('myDiv', data);
```

## Fully Opaque

Fully opaque, the default setting, is useful for non-overlapping markers. When many points overlap it can be hard to observe density.

```javascript
const x = Array.from({ length: 500 }, () => Math.random() * (6 - 3) + 3);
const y = Array.from({ length: 500 }, () => Math.random() * (6 - 3) + 3);

const data = [
    {
        x,
        y,
        type: 'scatter',
        mode: 'markers',
        marker: {
            color: 'rgb(17, 157, 255)',
            size: 20,
            line: {
                color: 'rgb(231, 99, 250)',
                width: 2
            }
        },
        showlegend: false
    },
    {
        x: [2, 2],
        y: [4.25, 4.75],
        type: 'scatter',
        mode: 'markers',
        marker: {
            color: 'rgb(17, 157, 255)',
            size: 60,
            line: {
                color: 'rgb(231, 99, 250)',
                width: 6
            }
        },
        showlegend: false
    }
];

Plotly.newPlot('myDiv', data);
```

## Trace Opacity

Setting opacity outside the marker will set the opacity of the trace. Thus, it will allow greater visbility of additional traces but like fully opaque it is hard to distinguish density.

```javascript
const x = Array.from({ length: 500 }, () => Math.random() * (6 - 3) + 3);
const y = Array.from({ length: 500 }, () => Math.random() * (4.5 - 3) + 3);
const x2 = Array.from({ length: 500 }, () => Math.random() * (6 - 3) + 3);
const y2 = Array.from({ length: 500 }, () => Math.random() * (6 - 4.5) + 4.5);

const data = [
    {
        x,
        y,
        type: 'scatter',
        mode: 'markers',
        opacity: 0.5,
        marker: {
            color: 'rgb(17, 157, 255)',
            size: 20,
            line: {
                color: 'rgb(231, 99, 250)',
                width: 2
            }
        },
        name: 'Opacity 0.5'
    },
    {
        x: x2,
        y: y2,
        type: 'scatter',
        mode: 'markers',
        marker: {
            color: 'rgb(17, 157, 255)',
            size: 20,
            line: {
                color: 'rgb(231, 99, 250)',
                width: 2
            }
        },
        name: 'Opacity 1.0'
    },
    {
        x: [2, 2],
        y: [4.25, 4.75],
        type: 'scatter',
        mode: 'markers',
        opacity: 0.5,
        marker: {
            color: 'rgb(17, 157, 255)',
            size: 60,
            line: {
                color: 'rgb(231, 99, 250)',
                width: 6
            }
        },
        showlegend: false
    }
];

Plotly.newPlot('myDiv', data);
```

## Marker Opacity

To maximise visibility of density, it is recommended to set the opacity inside the marker `marker:{opacity:0.5}`. If multiple traces exist with high density, consider using marker opacity in conjunction with trace opacity.

```javascript
const x = Array.from({ length: 500 }, () => Math.random() * (6 - 3) + 3);
const y = Array.from({ length: 500 }, () => Math.random() * (6 - 3) + 3);

const data = [
    {
        x,
        y,
        type: 'scatter',
        mode: 'markers',
        marker: {
            color: 'rgb(17, 157, 255)',
            opacity: 0.5,
            size: 20,
            line: {
                color: 'rgb(231, 99, 250)',
                width: 2
            }
        },
        showlegend: false
    },
    {
        x: [2, 2],
        y: [4.25, 4.75],
        type: 'scatter',
        mode: 'markers',
        marker: {
            color: 'rgb(17, 157, 255)',
            opacity: 0.5,
            size: 60,
            line: {
                color: 'rgb(231, 99, 250)',
                width: 6
            }
        },
        showlegend: false
    }
];

Plotly.newPlot('myDiv', data);
```

## Color Opacity

To maximise visibility of each point, set the color opacity by using alpha: `marker:{color: 'rgba(0,0,0,0.5)'}`. Here, the marker line will remain opaque.

```javascript
const x = Array.from({ length: 500 }, () => Math.random() * (6 - 3) + 3);
const y = Array.from({ length: 500 }, () => Math.random() * (6 - 3) + 3);

const data = [
    {
        x,
        y,
        type: 'scatter',
        mode: 'markers',
        marker: {
            color: 'rgba(17, 157, 255,0.5)',
            size: 20,
            line: {
                color: 'rgb(231, 99, 250)',
                width: 2
            }
        },
        showlegend: false
    },
    {
        x: [2, 2],
        y: [4.25, 4.75],
        type: 'scatter',
        mode: 'markers',
        marker: {
            color: 'rgba(17, 157, 255,0.5)',
            size: 60,
            line: {
                color: 'rgb(231, 99, 250)',
                width: 6
            }
        },
        showlegend: false
    }
];

Plotly.newPlot('myDiv', data);
```
