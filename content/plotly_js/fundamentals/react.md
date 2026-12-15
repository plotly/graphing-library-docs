---
name: React Plotly.js
description: How to use the Plotly.js React component.
permalink: javascript/react/
thumbnail: thumbnail/react.png
---

## Introduction

Use [react-plotly.js](https://github.com/plotly/react-plotly.js) to embed D3 charts in your [React](https://reactjs.org/)-powered web application. This React component takes the chart type, data, and styling as [Plotly JSON](https://help.plot.ly/json-chart-schema/) in its data and layout props, then draws the chart using Plotly.js. See below about how to get started with react-plotly.js.

## Installation

```javascript norun
$ npm install react-plotly.js plotly.js
```

## Quick Start

The easiest way to use this component is to import and pass data to a plot component:

```javascript norun
import React from 'react';
import Plot from 'react-plotly.js';

class App extends React.Component {
    render() {
        return (
            <Plot
                data={[
                    {
                        x: [1, 2, 3],
                        y: [2, 6, 3],
                        type: 'scatter',
                        mode: 'lines+markers',
                        marker: { color: 'red' }
                    },
                    { type: 'bar', x: [1, 2, 3], y: [2, 5, 3] }
                ]}
                layout={{ width: 320, height: 240, title: { text: 'A Fancy Plot' } }}
            />
        );
    }
}
```

## Advanced Usage

For information on more advanced usage patterns such as [State Management](https://github.com/plotly/react-plotly.js#state-management) or [Customizing the plotly.js bundle](https://github.com/plotly/react-plotly.js#customizing-the-plotlyjs-bundle) please see the [ReadMe for react-plotly.js](https://github.com/plotly/react-plotly.js/blob/master/README.md).

## Props and Events

More information about [Props](https://github.com/plotly/react-plotly.js/#basic-props) and [Event Handlers](https://github.com/plotly/react-plotly.js/#event-handler-props) can be found in the [ReadMe for react-plotly.js](https://github.com/plotly/react-plotly.js/blob/master/README.md).

## Plotly.js Chart Types and Attributes

Click here for more information about [Plotly Chart Types](https://plotly.com/javascript/) and [Attributes](https://plotly.com/javascript/reference/).
