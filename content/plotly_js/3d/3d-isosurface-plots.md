---
name: 3D Isosurface Plots
description: How to make 3D isosurface plots in javascript.
permalink: javascript/3d-isosurface-plots/
thumbnail: thumbnail/isosurface.jpg
---

## Basic Isosurface Plot

```javascript
const data = [
    {
        type: 'isosurface',
        x: [0, 0, 0, 0, 1, 1, 1, 1],
        y: [0, 1, 0, 1, 0, 1, 0, 1],
        z: [1, 1, 0, 0, 1, 1, 0, 0],
        value: [1, 2, 3, 4, 5, 6, 7, 8],
        isomin: 2,
        isomax: 6,
        colorscale: 'Reds'
    }
];

const layout = {
    margin: { t: 0, l: 0, b: 0 },
    scene: {
        camera: {
            eye: {
                x: 1.88,
                y: -2.12,
                z: 0.96
            }
        }
    }
};

Plotly.newPlot('myDiv', data, layout);
```

## Isosurface with Additional Slices

```javascript
d3.csv('https://raw.githubusercontent.com/plotly/datasets/master/clebsch-cubic.csv', (err, rows) => {
    function unpack(rows, key) {
        return rows.map((row) => parseFloat(row[key]));
    }

    const data = [
        {
            type: 'isosurface',
            x: unpack(rows, 'x'),
            y: unpack(rows, 'y'),
            z: unpack(rows, 'z'),
            value: unpack(rows, 'value'),
            isomin: -100,
            isomax: 100,
            surface: { show: true, count: 1, fill: 0.8 },
            slices: {
                z: {
                    show: true,
                    locations: [-0.3, 0.5]
                }
            },
            caps: {
                x: { show: false },
                y: { show: false },
                z: { show: false }
            }
        }
    ];

    const layout = {
        margin: { t: 0, l: 0, b: 0 },
        scene: {
            camera: {
                eye: {
                    x: 1.86,
                    y: 0.61,
                    z: 0.98
                }
            }
        }
    };

    Plotly.newPlot('myDiv', data, layout);
});
```

## Multiple Isosurfaces with Caps

```javascript
d3.csv('https://raw.githubusercontent.com/plotly/datasets/master/clebsch-cubic.csv', (err, rows) => {
    function unpack(rows, key) {
        return rows.map((row) => parseFloat(row[key]));
    }

    const data = [
        {
            type: 'isosurface',
            x: unpack(rows, 'x'),
            y: unpack(rows, 'y'),
            z: unpack(rows, 'z'),
            value: unpack(rows, 'value'),
            isomin: -10,
            isomax: 10,
            surface: { show: true, count: 4, fill: 1, pattern: 'odd' },
            caps: {
                x: { show: true },
                y: { show: true },
                z: { show: true }
            }
        }
    ];

    const layout = {
        margin: { t: 0, l: 0, b: 0 },
        scene: {
            camera: {
                eye: {
                    x: 1.86,
                    y: 0.61,
                    z: 0.98
                }
            }
        }
    };

    Plotly.newPlot('myDiv', data, layout);
});
```
