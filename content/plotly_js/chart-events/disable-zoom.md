---
name: Disable Zoom Events
description: How to disable zoom events in JavaScript charts.
permalink: javascript/disable-zoom/
thumbnail: thumbnail/zoom.jpg
redirect_from: javascript-graphing-library/disable-zoom/
---

## Disabling Zoom Events for X Axis

```javascript
function makeplot() {
    d3.csv('https://raw.githubusercontent.com/plotly/datasets/master/2014_apple_stock.csv', function (data) {
        processData(data);
    });
}

function processData(allRows) {
    console.log(allRows);
    var x = [],
        y = [],
        standard_deviation = [];

    for (var i = 0; i < allRows.length; i++) {
        const row = allRows[i];
        x.push(row['AAPL_x']);
        y.push(row['AAPL_y']);
    }
    console.log('X', x, 'Y', y, 'SD', standard_deviation);
    makePlotly(x, y, standard_deviation);
}

function makePlotly(x, y, standard_deviation) {
    var plotDiv = document.getElementById('myDiv');
    var traces = [
        {
            x: x,
            y: y
        }
    ];

    var layout = {
        title: {
            text: 'Plotting CSV data from Ajax call'
        },
        xaxis: {
            fixedrange: true
        }
    };

    Plotly.newPlot('myDiv', traces, layout);
}
makeplot();
```

## Disabling Zoom Events for X and Y Axis

```javascript
function makeplot() {
    d3.csv('https://raw.githubusercontent.com/plotly/datasets/master/2014_apple_stock.csv', function (data) {
        processData(data);
    });
}

function processData(allRows) {
    var x = [],
        y = [],
        standard_deviation = [];

    for (var i = 0; i < allRows.length; i++) {
        const row = allRows[i];
        x.push(row['AAPL_x']);
        y.push(row['AAPL_y']);
    }
    makePlotly(x, y, standard_deviation);
}

function makePlotly(x, y, standard_deviation) {
    var plotDiv = document.getElementById('myDiv');
    var traces = [
        {
            x: x,
            y: y
        }
    ];

    var layout = {
        title: {
            text: 'Plotting CSV data from Ajax call'
        },
        yaxis: { fixedrange: true },
        xaxis: { fixedrange: true }
    };

    Plotly.newPlot('myDiv', traces, layout);
}
makeplot();
```
