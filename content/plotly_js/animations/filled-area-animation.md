---
name: Filled-Area Animation
description: How to make an animated filled-area plot with Plotly JS
permalink: javascript/filled-area-animation/
thumbnail: thumbnail/apple_stock_animation.gif
---

## Filled-Area-Animation

```javascript browser
d3.csv('https://raw.githubusercontent.com/plotly/datasets/master/2014_apple_stock.csv', (err, rows) => {
    function unpack(rows, key) {
        return rows.map((row) => row[key]);
    }

    const frames = [];
    const x = unpack(rows, 'AAPL_x');
    const y = unpack(rows, 'AAPL_y');

    const n = 100;
    for (let i = 0; i < n; i++) {
        frames[i] = { data: [{ x: [], y: [] }] };
        frames[i].data[0].x = x.slice(0, i + 1);
        frames[i].data[0].y = y.slice(0, i + 1);
    }

    Plotly.newPlot(
        'myDiv',
        [
            {
                x: frames[1].data[0].x,
                y: frames[1].data[0].y,
                fill: 'tozeroy',
                type: 'scatter',
                mode: 'lines',
                line: { color: 'green' }
            }
        ],
        {
            title: {
                text: 'Filled-Area Animation'
            },
            xaxis: {
                type: 'date',
                range: [frames[99].data[0].x[0], frames[99].data[0].x[99]]
            },
            yaxis: {
                range: [0, 90]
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
                                        duration: 0
                                    },
                                    frame: {
                                        duration: 40,
                                        redraw: false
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
                                        duration: 0,
                                        redraw: false
                                    }
                                }
                            ],
                            label: 'Pause'
                        }
                    ]
                }
            ]
        }
    ).then(() => {
        Plotly.addFrames('myDiv', frames);
    });
});
```

## Multiple Trace Filled-Area

```javascript browser
d3.csv('https://raw.githubusercontent.com/plotly/datasets/master/finance-charts-apple.csv', (err, rows) => {
    function unpack(rows, key) {
        return rows.map((row) => row[key]);
    }

    const frames = [];
    const x = unpack(rows, 'Date');
    const y = unpack(rows, 'AAPL.High');
    const x2 = unpack(rows, 'Date');
    const y2 = unpack(rows, 'AAPL.Low');

    const n = 100;
    for (let i = 0; i < n; i++) {
        frames[i] = {
            data: [
                { x: [], y: [] },
                { x: [], y: [] }
            ]
        };
        frames[i].data[1].x = x.slice(0, i + 1);
        frames[i].data[1].y = y.slice(0, i + 1);
        frames[i].data[0].x = x2.slice(0, i + 1);
        frames[i].data[0].y = y2.slice(0, i + 1);
    }

    const trace2 = {
        type: 'scatter',
        mode: 'lines',
        name: 'AAPL High',
        fill: 'tonexty',
        x: frames[5].data[1].x,
        y: frames[5].data[1].y,
        line: { color: 'grey' }
    };

    const trace1 = {
        type: 'scatter',
        mode: 'lines',
        name: 'AAPL Low',
        x: frames[5].data[0].x,
        y: frames[5].data[0].y,
        line: { color: 'lightgrey' }
    };

    const data = [trace1, trace2];

    const layout = {
        title: {
            text: 'Multiple Trace Filled-Area Animation'
        },
        xaxis: {
            range: [frames[99].data[0].x[0], frames[99].data[0].x[99]],
            showgrid: false
        },
        yaxis: {
            range: [120, 140],
            showgrid: false
        },
        legend: {
            orientation: 'h',
            x: 0.5,
            y: 1.2,
            xanchor: 'center'
        },
        updatemenus: [
            {
                x: 0.5,
                y: 0,
                yanchor: 'top',
                xanchor: 'center',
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
                                    duration: 0
                                },
                                frame: {
                                    duration: 40,
                                    redraw: false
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
                                    duration: 0,
                                    redraw: false
                                }
                            }
                        ],
                        label: 'Pause'
                    }
                ]
            }
        ]
    };

    Plotly.newPlot('myDiv', data, layout).then(() => {
        Plotly.addFrames('myDiv', frames);
    });
});
```
