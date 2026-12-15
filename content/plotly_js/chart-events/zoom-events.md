---
name: Zoom Events
description: How to bind callback functions to zoom events in D3.js-based JavaScript charts.
permalink: javascript/zoom-events/
thumbnail: thumbnail/zoom.jpg
redirect_from: javascript-graphing-library/zoom-events/
---

## Binding to Zoom Events

```javascript browser
var graphDiv = document.getElementById('myDiv');

var N = 40,
    x = d3.range(N),
    y = d3.range(N).map(d3.random.normal()),
    data = [{ x: x, y: y }];
const layout = { title: { text: 'Click-drag to zoom' } };

Plotly.newPlot(graphDiv, data, layout);

graphDiv.on('plotly_relayout', function (eventdata) {
    alert(
        'ZOOM!' +
            '\n\n' +
            'Event data:' +
            '\n' +
            JSON.stringify(eventdata) +
            '\n\n' +
            'x-axis start:' +
            eventdata['xaxis.range[0]'] +
            '\n' +
            'x-axis end:' +
            eventdata['xaxis.range[1]']
    );
});
```
