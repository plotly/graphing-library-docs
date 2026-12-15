---
name: Read CSV Data from an Ajax Call
description: How to make Ajax calls in javascript for Plotlyjs.
permalink: javascript/ajax-call/
thumbnail: thumbnail/line-plots.jpg
redirect_from: javascript-graphing-library/ajax-call/
---

## Plotting CSV Data from Ajax Call

```javascript browser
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
    var plotDiv = document.getElementById('plot');
    var traces = [
        {
            x: x,
            y: y
        }
    ];

    Plotly.newPlot('myDiv', traces, {
        title: {
            text: 'Plotting CSV data from Ajax call'
        }
    });
}
makeplot();
```
