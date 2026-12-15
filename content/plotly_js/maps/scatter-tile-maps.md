---
name: Scatter Plots on Tile Maps
description: How to make scatter plots on tile maps in Plotly.JS
permalink: javascript/scatter-tile-maps/
thumbnail: thumbnail/scatter-mapbox.jpg
redirect_from: javascript/scattermapbox/
---

## Basic Example

```javascript
const data = [
    {
        type: 'scattermap',
        lat: ['45.5017'],
        lon: ['-73.5673'],
        mode: 'markers',
        marker: {
            size: 14
        },
        text: ['Montreal']
    }
];

const layout = {
    autosize: true,
    hovermode: 'closest',
    map: {
        bearing: 0,
        center: {
            lat: 45,
            lon: -73
        },
        pitch: 0,
        zoom: 5
    }
};

Plotly.newPlot('myDiv', data, layout);
```

## Multiple Markers

```javascript
d3.csv('https://raw.githubusercontent.com/bcdunbar/datasets/master/meteorites_subset.csv', (err, rows) => {
    const classArray = unpack(rows, 'class');
    const classes = [...new Set(classArray)];

    function unpack(rows, key) {
        return rows.map((row) => row[key]);
    }

    const data = classes.map((classes) => {
        const rowsFiltered = rows.filter((row) => row.class === classes);
        return {
            type: 'scattermap',
            name: classes,
            lat: unpack(rowsFiltered, 'reclat'),
            lon: unpack(rowsFiltered, 'reclong')
        };
    });

    const layout = {
        title: { text: 'Meteorite Landing Locations' },
        font: {
            color: 'white'
        },
        dragmode: 'zoom',
        map: {
            center: {
                lat: 38.03697222,
                lon: -90.70916722
            },
            domain: {
                x: [0, 1],
                y: [0, 1]
            },
            style: 'dark',
            zoom: 1
        },
        margin: {
            r: 20,
            t: 40,
            b: 20,
            l: 20,
            pad: 0
        },
        paper_bgcolor: '#191A1A',
        plot_bgcolor: '#191A1A',
        showlegend: true,
        annotations: [
            {
                x: 0,
                y: 0,
                xref: 'paper',
                yref: 'paper',
                text: 'Source: <a href="https://data.nasa.gov/Space-Science/Meteorite-Landings/gh4g-9sfh" style="color: rgb(255,255,255)">NASA</a>',
                showarrow: false
            }
        ]
    };

    Plotly.newPlot('myDiv', data, layout);
});
```

## Adding Colorscale to Maps

```javascript
d3.csv('https://raw.githubusercontent.com/plotly/datasets/master/2015_06_30_precipitation.csv', (err, rows) => {
    function unpack(rows, key) {
        return rows.map((row) => row[key]);
    }

    const scl = [
        [0, 'rgb(150,0,90)'],
        [0.125, 'rgb(0, 0, 200)'],
        [0.25, 'rgb(0, 25, 255)'],
        [0.375, 'rgb(0, 152, 255)'],
        [0.5, 'rgb(44, 255, 150)'],
        [0.625, 'rgb(151, 255, 0)'],
        [0.75, 'rgb(255, 234, 0)'],
        [0.875, 'rgb(255, 111, 0)'],
        [1, 'rgb(255, 0, 0)']
    ];

    const data = [
        {
            type: 'scattermap',
            mode: 'markers',
            text: unpack(rows, 'Globvalue'),
            lon: unpack(rows, 'Lon'),
            lat: unpack(rows, 'Lat'),
            marker: {
                color: unpack(rows, 'Globvalue'),
                colorscale: scl,
                cmin: 0,
                cmax: 1.4,
                reversescale: true,
                opacity: 0.5,
                size: 3,
                colorbar: {
                    thickness: 10,
                    title: { side: 'right' },
                    outlinecolor: 'rgba(68,68,68,0)',
                    ticks: 'outside',
                    ticklen: 3,
                    shoticksuffix: 'last',
                    ticksuffix: 'inches',
                    dtick: 0.1
                }
            },
            name: 'NA Precipitation'
        }
    ];

    const layout = {
        dragmode: 'zoom',
        map: {
            center: {
                lat: 38.03697222,
                lon: -90.70916722
            },
            domain: {
                x: [0, 1],
                y: [0, 1]
            },
            style: 'light',
            zoom: 3
        },
        margin: {
            r: 0,
            t: 0,
            b: 0,
            l: 0,
            pad: 0
        },
        showlegend: false
    };

    Plotly.newPlot('myDiv', data, layout);
});
```

## Adding Lines to Maps

```javascript
d3.csv(
    'https://raw.githubusercontent.com/plotly/datasets/c34aaa0b1b3cddad335173cb7bc0181897201ee6/2011_february_aa_flight_paths.csv',
    (err, rows) => {
        function unpack(rows, key) {
            return rows.map((row) => row[key]);
        }

        function getMaxOfArray(numArray) {
            return Math.max.apply(null, numArray);
        }

        const data = [];
        const count = unpack(rows, 'cnt');
        const startLongitude = unpack(rows, 'start_lon');
        const endLongitude = unpack(rows, 'end_lon');
        const startLat = unpack(rows, 'start_lat');
        const endLat = unpack(rows, 'end_lat');

        for (let i = 0; i < count.length; i++) {
            const opacityValue = count[i] / getMaxOfArray(count);

            const result = {
                type: 'scattermap',
                lon: [startLongitude[i], endLongitude[i]],
                lat: [startLat[i], endLat[i]],
                mode: 'lines',
                line: {
                    width: 1,
                    color: 'red'
                },
                opacity: opacityValue
            };

            data.push(result);
        }

        const layout = {
            dragmode: 'zoom',
            map: {
                center: {
                    lat: 38.03697222,
                    lon: -90.70916722
                },
                domain: {
                    x: [0, 1],
                    y: [0, 1]
                },
                style: 'dark',
                zoom: 2
            },
            margin: {
                r: 0,
                t: 0,
                b: 0,
                l: 0,
                pad: 0
            },
            paper_bgcolor: '#191A1A',
            plot_bgcolor: '#191A1A',
            showlegend: false
        };

        Plotly.newPlot('myDiv', data, layout);
    }
);
```

## Set Marker Symbols

This example uses the [symbol attribute](https://plotly.com/javascript/reference/scattermap/#scattermap-marker-symbol) to set the marker symbol.
Symbol names come from the [Maki icon set](https://labs.mapbox.com/maki-icons/) (updated to Maki 8 in Plotly.js v4).
Since v4, icons are tinted with `marker.color`; earlier versions always drew them in black.

```javascript
const data = [
    {
        type: 'scattermap',
        mode: 'markers+text+lines',
        lon: [-75, -80, -50],
        lat: [45, 20, -20],
        marker: { size: 20, color: 'black', symbol: ['bus', 'harbor', 'airport'] },
        text: ['Bus', 'Harbor', 'Airport'],
        textposition: 'bottom right'
    }
];

const layout = {
    map: { style: 'outdoors', zoom: 0.7 },
    showlegend: false,
    height: 500,
    width: 700
};

Plotly.newPlot('myDiv', data, layout);
```
