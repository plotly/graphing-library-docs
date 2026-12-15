---
name: LaTeX
description: How to add LaTeX to javascript D3.js-based graphs.
permalink: javascript/LaTeX/
thumbnail: thumbnail/venn.jpg
redirect_from: javascript-graphing-library/LaTeX/
---

## LaTeX Typesetting

```javascript
// remember to load MathJax v3 or v4 (tex-svg.js) - see https://plotly.com/javascript/LaTeX/
const trace1 = {
    x: [1, 2, 3, 4],
    y: [1, 4, 9, 16],
    name: '$\\alpha_{1c} = 352 \\pm 11 \\text{ km s}^{-1}$',
    type: 'scatter'
};
const trace2 = {
    x: [1, 2, 3, 4],
    y: [0.5, 2, 4.5, 8],
    name: '$\\beta_{1c} = 25 \\pm 11 \\text{ km s}^{-1}$',
    type: 'scatter'
};
const data = [trace1, trace2];
const layout = {
    xaxis: {
        title: {
            text: '$\\sqrt{(n_\\text{c}(t|{T_\\text{early}}))}$'
        }
    },
    yaxis: {
        title: {
            text: '$d, r \\text{ (solar radius)}$'
        }
    }
};
Plotly.newPlot('myDiv', data, layout);
```
