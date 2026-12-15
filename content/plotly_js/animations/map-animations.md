---
name: Map Animation
description: How to make an animated map with Plotly JS
permalink: javascript/map-animations/
thumbnail: thumbnail/map-animation.gif
---

## Map Animations

```javascript browser
d3.csv('https://raw.githubusercontent.com/plotly/datasets/master/gapminder_with_codes.csv', (err, rows) => {
    function filter_and_unpack(rows, key, year) {
        return rows.filter((row) => row['year'] == year).map((row) => row[key]);
    }

    const frames = [];
    const slider_steps = [];

    const n = 11;
    let num = 1952;
    for (let i = 0; i <= n; i++) {
        const z = filter_and_unpack(rows, 'lifeExp', num);
        const locations = filter_and_unpack(rows, 'iso_alpha', num);
        frames[i] = { data: [{ z, locations, text: locations }], name: num };
        slider_steps.push({
            label: num.toString(),
            method: 'animate',
            args: [
                [num],
                {
                    mode: 'immediate',
                    transition: { duration: 300 },
                    frame: { duration: 300 }
                }
            ]
        });
        num = num + 5;
    }

    const data = [
        {
            type: 'choropleth',
            locationmode: 'world',
            locations: frames[0].data[0].locations,
            z: frames[0].data[0].z,
            text: frames[0].data[0].locations,
            zauto: false,
            zmin: 30,
            zmax: 90
        }
    ];
    const layout = {
        title: {
            text: 'World Life Expectency<br>1952 - 2007'
        },
        geo: {
            scope: 'world',
            fitbounds: false,
            countrycolor: 'rgb(255, 255, 255)',
            showland: true,
            landcolor: 'rgb(217, 217, 217)',
            showlakes: true,
            lakecolor: 'rgb(255, 255, 255)',
            subunitcolor: 'rgb(255, 255, 255)',
            lonaxis: {},
            lataxis: {}
        },
        updatemenus: [
            {
                x: 0.1,
                y: 0,
                yanchor: 'top',
                xanchor: 'right',
                showactive: false,
                direction: 'left',
                type: 'buttons',
                pad: { t: 87, r: 10 },
                buttons: [
                    {
                        method: 'animate',
                        args: [
                            null,
                            {
                                fromcurrent: true,
                                transition: {
                                    duration: 200
                                },
                                frame: {
                                    duration: 500
                                }
                            }
                        ],
                        label: 'Play'
                    },
                    {
                        method: 'animate',
                        args: [
                            [null],
                            {
                                mode: 'immediate',
                                transition: {
                                    duration: 0
                                },
                                frame: {
                                    duration: 0
                                }
                            }
                        ],
                        label: 'Pause'
                    }
                ]
            }
        ],
        sliders: [
            {
                active: 0,
                steps: slider_steps,
                x: 0.1,
                len: 0.9,
                xanchor: 'left',
                y: 0,
                yanchor: 'top',
                pad: { t: 50, b: 10 },
                currentvalue: {
                    visible: true,
                    prefix: 'Year:',
                    xanchor: 'right',
                    font: {
                        size: 20,
                        color: '#666'
                    }
                },
                transition: {
                    duration: 300,
                    easing: 'cubic-in-out'
                }
            }
        ]
    };

    Plotly.newPlot('myDiv', data, layout).then(() => {
        Plotly.addFrames('myDiv', frames);
    });
});
```
