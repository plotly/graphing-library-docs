---
name: 3D Surface Lighting
description: How to customize lighting for 3D surface charts.
permalink: javascript/3d-surface-lighting/
thumbnail: thumbnail/3d-surface.jpg
---

## Ambient Lighting

```javascript
d3.csv('https://raw.githubusercontent.com/michaelbabyn/plot_data/master/sin_saddle.csv', (err, rows) => {
    function unpack(rows, key) {
        return rows.map((row) => row[key]);
    }

    const z_data = [];
    for (let i = 0; i < 100; i++) {
        z_data.push(unpack(rows, i));
    }

    const data = [
        {
            z: z_data,
            type: 'surface',
            colorscale: 'Viridis',
            lighting: { ambient: 0.9 }
        },
        {
            z: z_data,
            type: 'surface',
            scene: 'scene2',
            colorscale: 'Viridis',
            lighting: { ambient: 0.2 }
        }
    ];

    const layout = {
        title: {
            text: 'Ambient Lighting'
        },
        grid: {
            rows: 1,
            columns: 2,
            pattern: 'independent'
        },
        scene: {
            aspectmode: 'cube',
            domain: { row: 0, column: 0 }
        },
        scene2: {
            aspectmode: 'cube',
            domain: { row: 0, column: 1 }
        }
    };
    Plotly.newPlot('myDiv', data, layout);
});
```

## Roughness

```javascript
d3.csv('https://raw.githubusercontent.com/michaelbabyn/plot_data/master/sin_saddle.csv', (err, rows) => {
    function unpack(rows, key) {
        return rows.map((row) => row[key]);
    }

    const z_data = [];
    for (let i = 0; i < 100; i++) {
        z_data.push(unpack(rows, i));
    }

    const data = [
        {
            z: z_data,
            type: 'surface',
            colorscale: 'Viridis',
            lighting: { roughness: 0.9 }
        },
        {
            z: z_data,
            type: 'surface',
            scene: 'scene2',
            colorscale: 'Viridis',
            lighting: { roughness: 0.2 }
        }
    ];

    const layout = {
        title: {
            text: 'Roughness'
        },
        grid: {
            rows: 1,
            columns: 2,
            pattern: 'independent'
        },
        scene: {
            aspectmode: 'cube',
            domain: { row: 0, column: 0 }
        },
        scene2: {
            aspectmode: 'cube',
            domain: { row: 0, column: 1 }
        }
    };
    Plotly.newPlot('myDiv', data, layout);
});
```

## Diffuse

```javascript
d3.csv('https://raw.githubusercontent.com/michaelbabyn/plot_data/master/sin_saddle.csv', (err, rows) => {
    function unpack(rows, key) {
        return rows.map((row) => row[key]);
    }

    const z_data = [];
    for (let i = 0; i < 100; i++) {
        z_data.push(unpack(rows, i));
    }

    const data = [
        {
            z: z_data,
            type: 'surface',
            colorscale: 'Viridis',
            lighting: { diffuse: 0.9 }
        },
        {
            z: z_data,
            type: 'surface',
            scene: 'scene2',
            colorscale: 'Viridis',
            lighting: { diffuse: 0.1 }
        }
    ];

    const layout = {
        title: {
            text: 'Diffuse Reflection'
        },
        grid: {
            rows: 1,
            columns: 2,
            pattern: 'independent'
        },
        scene: {
            aspectmode: 'cube',
            domain: { row: 0, column: 0 }
        },
        scene2: {
            aspectmode: 'cube',
            domain: { row: 0, column: 1 }
        }
    };
    Plotly.newPlot('myDiv', data, layout);
});
```

## Specular

```javascript
d3.csv('https://raw.githubusercontent.com/michaelbabyn/plot_data/master/sin_saddle.csv', (err, rows) => {
    function unpack(rows, key) {
        return rows.map((row) => row[key]);
    }

    const z_data = [];
    for (let i = 0; i < 100; i++) {
        z_data.push(unpack(rows, i));
    }

    const data = [
        {
            z: z_data,
            type: 'surface',
            colorscale: 'Viridis',
            lighting: { specular: 0.1 }
        },
        {
            z: z_data,
            type: 'surface',
            scene: 'scene2',
            colorscale: 'Viridis',
            lighting: { specular: 2 }
        }
    ];

    const layout = {
        title: {
            text: 'Specular Reflection'
        },
        grid: {
            rows: 1,
            columns: 2,
            pattern: 'independent'
        },
        scene: {
            aspectmode: 'cube',
            domain: { row: 0, column: 0 }
        },
        scene2: {
            aspectmode: 'cube',
            domain: { row: 0, column: 1 }
        }
    };
    Plotly.newPlot('myDiv', data, layout);
});
```

## Fresnel

```javascript
d3.csv('https://raw.githubusercontent.com/michaelbabyn/plot_data/master/sin_saddle.csv', (err, rows) => {
    function unpack(rows, key) {
        return rows.map((row) => row[key]);
    }

    const z_data = [];
    for (let i = 0; i < 100; i++) {
        z_data.push(unpack(rows, i));
    }

    const data = [
        {
            z: z_data,
            type: 'surface',
            colorscale: 'Viridis',
            lighting: { fresnel: 0.1 }
        },
        {
            z: z_data,
            type: 'surface',
            scene: 'scene2',
            colorscale: 'Viridis',
            lighting: { fresnel: 5 }
        }
    ];

    const layout = {
        title: {
            text: 'Fresnel'
        },
        grid: {
            rows: 1,
            columns: 2,
            pattern: 'independent'
        },
        scene: {
            aspectmode: 'cube',
            domain: { row: 0, column: 0 }
        },
        scene2: {
            aspectmode: 'cube',
            domain: { row: 0, column: 1 }
        }
    };
    Plotly.newPlot('myDiv', data, layout);
});
```

## Reference

See [https://plotly.com/javascript/reference/surface/#surface-lighting](https://plotly.com/javascript/reference/surface/#surface-lighting) for more information!
