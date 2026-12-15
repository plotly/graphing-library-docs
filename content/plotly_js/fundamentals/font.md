---
name: Text and Font Styling
description: How to edit and style the font of D3.js-based graphs in javascript.
permalink: javascript/font/
thumbnail: thumbnail/hover-text.png
redirect_from: javascript-graphing-library/font/
---

## Global Font Properties

```javascript
const data = [
    {
        x: [0, 1, 2, 3, 4, 5, 6, 7, 8],
        y: [0, 1, 2, 3, 4, 5, 6, 7, 8],
        type: 'scatter'
    }
];
const layout = {
    title: {
        text: 'Global Font'
    },
    font: {
        family: 'Courier New, monospace',
        size: 18,
        color: '#7f7f7f'
    }
};
Plotly.newPlot('myDiv', data, layout);
```
