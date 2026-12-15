---
name: Responsive / Fluid Layouts
description: How to create figures with responsive/fluid layouts in JavaScript.
permalink: javascript/responsive-fluid-layout/
thumbnail: thumbnail/fluid-layout.gif
redirect_from: javascript-graphing-library/responsive-fluid-layout/
---

## Responsive Plots

If you set the `responsive` attribute equal to `true` (using the `config` object), then your figures will be automatically resized when the browser window size changes. This is an especially useful feature for charts which are going to viewed on mobile devices!

```javascript
const trace1 = {
    type: 'bar',
    x: [1, 2, 3, 4],
    y: [5, 10, 2, 8],
    marker: {
        color: '#C8A2C8',
        line: {
            width: 2.5
        }
    }
};

const data = [trace1];

const layout = {
    title: {
        text: "Responsive to window's size!"
    },
    font: { size: 18 }
};

const config = { responsive: true };

Plotly.newPlot('myDiv', data, layout, config);
```
