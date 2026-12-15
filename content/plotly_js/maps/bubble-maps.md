---
name: Bubble Maps
description: How to make a D3.js-based bubble map in JavaScript. A bubble map
  overlays a bubble chart on a map.
permalink: javascript/bubble-maps/
thumbnail: thumbnail/bubble-map.jpg
redirect_from: javascript-graphing-library/bubble-maps/
---

## Europe Bubble Map

```javascript
const data = [
    {
        type: 'scattergeo',
        mode: 'markers',
        locations: ['FRA', 'DEU', 'RUS', 'ESP'],
        marker: {
            size: [20, 30, 15, 10],
            color: [10, 20, 40, 50],
            cmin: 0,
            cmax: 50,
            colorscale: 'Greens',
            colorbar: {
                title: { text: 'Some rate' },
                ticksuffix: '%',
                showticksuffix: 'last'
            },
            line: {
                color: 'black'
            }
        },
        name: 'europe data'
    }
];

const layout = {
    geo: {
        scope: 'europe',
        resolution: 50,
        fitbounds: false
    }
};

Plotly.newPlot('myDiv', data, layout);
```

## USA Bubble Map

```javascript
d3.csv('https://raw.githubusercontent.com/plotly/datasets/master/2014_us_cities.csv', (err, rows) => {
    function unpack(rows, key) {
        return rows.map((row) => row[key]);
    }

    const cityName = unpack(rows, 'name');
    const cityPop = unpack(rows, 'pop');
    const cityLat = unpack(rows, 'lat');
    const cityLon = unpack(rows, 'lon');
    const color = [, 'rgb(255,65,54)', 'rgb(133,20,75)', 'rgb(255,133,27)', 'lightgrey'];
    const citySize = [];
    const hoverText = [];
    const scale = 50000;

    for (let i = 0; i < cityPop.length; i++) {
        const currentSize = cityPop[i] / scale;
        const currentText = `${cityName[i]} pop: ${cityPop[i]}`;
        citySize.push(currentSize);
        hoverText.push(currentText);
    }

    const data = [
        {
            type: 'scattergeo',
            locationmode: 'USA-states',
            lat: cityLat,
            lon: cityLon,
            hoverinfo: 'text',
            text: hoverText,
            marker: {
                size: citySize,
                line: {
                    color: 'black',
                    width: 2
                }
            }
        }
    ];

    const layout = {
        title: { text: '2014 US City Populations' },
        showlegend: false,
        geo: {
            scope: 'usa',
            projection: {
                type: 'albers usa'
            },
            showland: true,
            landcolor: 'rgb(217, 217, 217)',
            subunitwidth: 1,
            countrywidth: 1,
            subunitcolor: 'rgb(255,255,255)',
            countrycolor: 'rgb(255,255,255)'
        }
    };

    Plotly.newPlot('myDiv', data, layout);
});
```
