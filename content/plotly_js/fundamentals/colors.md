---
name: Specifying Colors
description: How to specify colors in JavaScript. The CSS color string formats
  Plotly.js accepts for every color attribute.
permalink: javascript/colors/
thumbnail: thumbnail/colorway.jpg
---

## Color Format Examples

One bar per accepted color format, each written a different way but all resolving to a valid color.

```javascript
const data = [
    {
        type: 'bar',
        x: ['named', 'hex', 'hex + alpha', 'rgb', 'rgb / alpha', 'hsl', 'hwb'],
        y: [1, 1, 1, 1, 1, 1, 1],
        marker: {
            color: [
                'crimson',
                '#2ca02c',
                '#1f77b4aa',
                'rgb(255 127 14)',
                'rgba(148, 103, 189, 0.45)',
                'hsl(180, 70%, 40%)',
                'hwb(320 10% 20%)'
            ],
            line: { color: '#444', width: 1 }
        }
    }
];

const layout = {
    title: { text: 'Accepted Color String Formats' },
    yaxis: { visible: false },
    width: 700,
    height: 400
};

Plotly.newPlot('myDiv', data, layout);
```
