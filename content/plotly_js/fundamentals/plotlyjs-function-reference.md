---
name: Function Reference
description: Plotly.js function reference. How to create, update, and modify graphs drawn with Plotly's JavaScript Graphing Library.
permalink: javascript/plotlyjs-function-reference/
redirect_from: javascript-graphing-library/plotlyjs-function-reference/
---

## Common parameters

- `graphDiv`: The functions documented here all create or modify a plot that is drawn into a `<div>` element on the page, commonly referred to as `graphDiv` or `plotDiv`. The first argument to each function on this page is a reference to this element, and it can be either a DOM node, i.e. the output of `document.getElementById()`, or a string, in which case it will be treated as the `id` of the `div`. A note on sizing: You can either supply height and width in the `layout` object (see below), or give the `<div>` a height and width in CSS.
- `data`: The data to be plotted is described in an array usually called `data`, whose elements are trace objects of various types (e.g. `scatter`, `bar` etc) as documented [in the Full Reference](/javascript/reference/).
- `layout`: The layout of the plot – non-data-related visual attributes such as the title, annotations etc – is described in an object usually called `layout`, as documented [in the Full Reference](/javascript/reference/layout/).
- `config`: High-level configuration options for the plot, such as the scroll/zoom/hover behaviour, is described in an object usually called `config`, as [documented here](/javascript/configuration-options/). The difference between `config` and `layout` is that `layout` relates to the content of the plot, whereas `config` relates to the context in which the plot is being shown.
- `frames`: Animation frames are described in an object usually called `frames` as per the [example here](/javascript/gapminder-example/). They can contain `data` and `layout` objects, which define any changes to be animated, and a `traces` object that defines which traces to animate. Additionally, frames containing `name` and/or `group` attributes can be referenced by [Plotly.animate](/javascript/plotlyjs-function-reference/#plotlyanimate) after they are added by [Plotly.addFrames](/javascript/plotlyjs-function-reference/#plotlyaddframes)

## Plotly.newPlot

Draws a new plot in an `<div>` element, *overwriting any existing plot*. To update an existing plot in a `<div>`, it is much more efficient to use [`Plotly.react`](#plotlyreact) than to overwrite it.

**Signature:** `Plotly.newPlot(graphDiv, data, layout, config)`

- `graphDiv`: DOM node or string id of a DOM node
- `data`: array of objects, see [documentation](/javascript/reference/) (defaults to `[]`)
- `layout`: object, see [documentation](/javascript/reference/layout/) (defaults to `{}`)
- `config`: object, see [documentation](/javascript/configuration-options/) (defaults to `{}`)

**Signature:** `Plotly.newPlot(graphDiv, obj)`

- `graphDiv`: DOM node or string id of a DOM node
- `obj`: single object with keys for `data`, `layout`, `config` and `frames`, see above for contents (defaults to `{data: [], layout: {}, config: {}, frames: []}`)

After plotting, the `data` or `layout` can always be retrieved from the `<div>` element in which the plot was drawn:

```javascript norun
const graphDiv = document.getElementById('id_of_the_div')

const data = [{
  x: [1999, 2000, 2001, 2002],
  y: [10, 15, 13, 17],
  type: 'scatter'
}];

const layout = {
  title: {
    text: 'Sales Growth'
  },
  xaxis: {
    title: {
      text: 'Year'
    },
    showgrid: false,
    zeroline: false
  },
  yaxis: {
    title: {
      text: 'Percent'
    },
    showline: false
  }
};
Plotly.newPlot(graphDiv, data, layout);

...
const dataRetrievedLater = graphDiv.data;
const layoutRetrievedLater = graphDiv.layout;
```

## Plotly.react

`Plotly.react` has the same signature as [`Plotly.newPlot`](#plotlynewplot) above, and can be used in its place to create a plot, but when called again on the same `<div>` will update it far more efficiently than [`Plotly.newPlot`](#plotlynewplot), which would destroy and recreate the plot. `Plotly.react` is as fast as `Plotly.restyle`/`Plotly.relayout` documented below.

Important Note: In order to use this method to plot new items in arrays under `data` such as `x` or `marker.color` etc, these items must either have been added immutably (i.e. the identity of the parent array must have changed) or the value of [`layout.datarevision`](/javascript/reference/layout/#layout-datarevision) must have changed.

## Plotly.restyle

*This function has comparable performance to [`Plotly.react`](#plotlyreact) and is faster than redrawing the whole plot with [`Plotly.newPlot`](#plotlynewplot).*

An efficient means of changing attributes in the `data` array in an existing plot. When restyling, you may choose to have the specified changes affect as many traces as desired. The update is given as a single object and the traces that are affected are given as a list of traces indices. Note, leaving the trace indices unspecified assumes that you want to restyle **all** the traces.

**Signature:** `Plotly.restyle(graphDiv, update [, traceIndices])`

- `graphDiv`: DOM node or string id of a DOM node
- `update`: object, see below for examples (defaults to `{}`)
- `traceIndices`: array of integer indices into existing value of `data` (optional, default behaviour is to apply to all traces)

```javascript norun
// restyle a single trace using attribute strings
const update = {
    opacity: 0.4,
    'marker.color': 'red'
};
Plotly.restyle(graphDiv, update, 0);
```

```javascript norun
// restyle all traces using attribute strings
const update = {
    opacity: 0.4,
    'marker.color': 'red'
};
Plotly.restyle(graphDiv, update);
```

```javascript norun
// restyle two traces using attribute strings
const update = {
    opacity: 0.4,
    'marker.color': 'red'
};
Plotly.restyle(graphDiv, update, [1, 2]);
```

Try it on CodePen: [Plotly.restyle](https://codepen.io/plotly/pen/meaKYw/).

The above examples have applied values across single or multiple traces. However, you can also specify **arrays** of values to apply to traces **in turn**.

```javascript norun
// restyle the first trace's marker color 'red' and the second's 'green'
const update = {
    'marker.color': ['red', 'green']
};
Plotly.restyle(graphDiv, update, [0, 1]);
```

```javascript norun
// alternate between red and green for all traces (note omission of traces)
const update = {
    'marker.color': ['red', 'green']
};
Plotly.restyle(graphDiv, update);
```

Try it on CodePen: [Plotly.restyle Traces in Turn](https://codepen.io/plotly/pen/NGeBGL/).

In restyle, arrays are assumed to be used in conjunction with the trace indices provided. Therefore, to apply an array **as a value**, you need to wrap it in an additional array. For example:

```javascript norun
// update the color attribute of the first trace so that the markers within the same trace
// have different colors
const update = {
    'marker.color': [['red', 'green']]
};
Plotly.restyle(graphDiv, update, [0]);
```

```javascript norun
// update two traces with new z data
const update = {
    z: [
        [
            [1, 2, 3],
            [2, 1, 2],
            [1, 1, 1]
        ],
        [
            [0, 1, 1],
            [0, 2, 1],
            [3, 2, 1]
        ]
    ]
};
Plotly.restyle(graphDiv, update, [1, 2]);
```

Try it on CodePen: [Plotly.restyle Arrays](https://codepen.io/plotly/pen/wKRxJE/).

The term **attribute strings** is used above to mean **flattened** (e.g., `{marker: {color: 'red'}}` vs. `{'marker.color': red}`). When you pass an attribute string to restyle inside the update object, it’s assumed to mean **update only this attribute**. Therefore, if you wish to replace and entire sub-object, you may simply specify **one less level of nesting**.

```javascript norun
// replace the entire marker object with the one provided
const update = {
    marker: { color: 'red' }
};
Plotly.restyle(graphDiv, update, [0]);
```

Try it on CodePen: [Plotly.restyle Attribute strings](https://codepen.io/plotly/pen/LpMBOy/).

Finally, you may wish to selectively reset or ignore certain properties when restyling. This may be useful when specifying multiple properties for multiple traces so that you can carefully target what is and is not affected. In general \`null\` resets a property to the default while \`undefined\` applies no change to the current state.

```javascript norun
// Set the first trace's line to red, the second to the default, and ignore the third
Plotly.restyle(
    graphDiv,
    {
        'line.color': ['red', null, undefined]
    },
    [0, 1, 2]
);
```

Try it on CodePen: [null vs. undefined in Plotly.restyle](https://codepen.io/plotly/pen/XMWRqj/).

## Plotly.relayout

*This function has comparable performance to [`Plotly.react`](#plotlyreact) and is faster than redrawing the whole plot with [`Plotly.newPlot`](#plotlynewplot).*

An efficient means of updating the `layout` object of an existing plot. The call signature and arguments for relayout are similar (but simpler) to restyle. Because there are no indices to deal with, arrays need not be wrapped. Also, no argument specifying applicable trace indices is passed in.

**Signature:** `Plotly.relayout(graphDiv, update)`

- `graphDiv`: DOM node or string id of a DOM node
- `update`: object, see below for examples (defaults to `{}`)

```javascript norun
// update only values within nested objects
const update = {
    title: { text: 'some new title' }, // updates the title
    'xaxis.range': [0, 5], // updates the xaxis range
    'yaxis.range[1]': 15 // updates the end of the yaxis range
};
Plotly.relayout(graphDiv, update);
```

Try it on CodePen: [Plotly.relayout](https://codepen.io/plotly/pen/meajqx/).

## Plotly.update

*This function has comparable performance to [`Plotly.react`](#plotlyreact) and is faster than redrawing the whole plot with [`Plotly.newPlot`](#plotlynewplot).*

An efficient means of updating both the `data` array and `layout` object in an existing plot, basically a combination of `Plotly.restyle` and `Plotly.relayout`.

**Signature:** `Plotly.update(graphDiv, data_update, layout_update, [, traceIndices])`

- `graphDiv`: DOM node or string id of a DOM node
- `data_update`: object, see `Plotly.restyle` above (defaults to `{}`)
- `layout_update`: object, see `Plotly.relayout` above (defaults to `{}`)
- `traceIndices`: array of integer indices into existing value of `data`, see `Plotly.restyle` above (optional, default behaviour is to apply to all traces)

```javascript norun
//update the layout and all the traces
const layout_update = {
    title: { text: 'some new title' } // updates the title
};
const data_update = {
    'marker.color': 'red'
};
Plotly.update(graphDiv, data_update, layout_update);
```

```javascript norun
//update the layout and a single trace
const layout_update = {
    title: { text: 'some new title' } // updates the title
};
const data_update = {
    'marker.color': 'red'
};
Plotly.update(graphDiv, data_update, layout_update, 0);
```

```javascript norun
//update the layout and two specific traces
const layout_update = {
    title: { text: 'some new title' } // updates the title
};
const data_update = {
    'marker.color': 'red'
};
Plotly.update(graphDiv, data_update, layout_update, [0, 2]);
```

Try it on CodePen: [Plotly.update](https://codepen.io/plotly/pen/PKGrem/).

## Plotly.validate

`Plotly.validate` allows users to validate their input `data` array and `layout` object. This can be done on the `data` array and `layout` object passed into `Plotly.newPlot` or on an updated `graphDiv` with `Plotly.validate(graphDiv.data, graphDiv.layout)`.

**Signature:** `Plotly.validate(data, layout)`

- `data`: array of objects
- `layout`: object

```javascript norun
const data = [
    {
        type: 'bar',
        y: [2, 1, 3, 2],
        orientation: 'horizontal'
    }
];

const out = Plotly.validate(data, layout);
console.log(out[0].msg);
// "In data trace 0, key orientation is set to an invalid value (horizontal)"
```

## Plotly.makeTemplate

`Plotly.makeTemplate` copies the style information from a figure. It does this by returning a `template` object which can be passed to the `layout.template` attribute of another figure.

**Signature:** `Plotly.makeTemplate(figure)`

- `figure` or `DOM Node`: where `figure` is a plot object, with `{data, layout}` members. If a DOM node is used it must be a div element already containing a plot.

```javascript norun
const figure = {
    data: [
        {
            type: 'bar',
            marker: { color: 'red' },
            y: [2, 1, 3, 2]
        }
    ],
    layout: {
        title: {
            text: 'Quarterly Earnings'
        }
    }
};

const template = Plotly.makeTemplate(figure);

const newData = [
    {
        type: 'bar',
        y: [3, 2, 5, 8]
    }
];

const layout = { template };

Plotly.newPlot(graphDiv, newData, layout);
```

## Plotly.validateTemplate

`Plotly.validateTemplate` allows users to Test for consistency between the given figure and a template, either already included in the figure or given separately. Note that not every issue identified here is necessarily a problem, it depends on what you're using the template for.

**Signature:** `Plotly.validateTemplate(figure, template)`

- `figure` or `DOM Node`: where `figure` is a plot object, with `{data, layout}` members.
- `template`: the template, with its own `{data, layout}`, to test. If omitted, we will look for a template already attached as the plot's `layout.template` attribute.

```javascript norun
const out = Plotly.validateTemplate(figure, template);
console.log(out[0].msg);
// "The template has 1 traces of type bar but there are none in the data."
```

## Plotly.addTraces

*This function has comparable performance to [`Plotly.react`](#plotlyreact) and is faster than redrawing the whole plot with [`Plotly.newPlot`](#plotlynewplot).*

This allows you to add **new** traces to an existing `graphDiv` at any location in its [data array](#common-parameters). Every `graphDiv` object has a `data` component which is an array of JSON blobs that each describe one trace. The full list of trace types can be found [in the Full Reference](/javascript/reference/).

```javascript norun
// add a single trace to an existing graphDiv
Plotly.addTraces(graphDiv, { y: [2, 1, 2] });

// add two traces
Plotly.addTraces(graphDiv, [{ y: [2, 1, 2] }, { y: [4, 5, 7] }]);

// add a trace at the beginning of the data array
Plotly.addTraces(graphDiv, { y: [1, 5, 7] }, 0);
```

Try it on CodePen: [Plotly.addtraces](https://codepen.io/plotly/pen/xwmJvL/).

## Plotly.deleteTraces

*This function has comparable performance to [`Plotly.react`](#plotlyreact) and is faster than redrawing the whole plot with [`Plotly.newPlot`](#plotlynewplot).*

This allows you to remove traces from an existing `graphDiv` by specifying the indices of the traces to be removed.

```javascript norun
// remove the first trace
Plotly.deleteTraces(graphDiv, 0);

// remove the last two traces
Plotly.deleteTraces(graphDiv, [-2, -1]);
```

Try it on CodePen: [Plotly.deleteTraces](https://codepen.io/plotly/pen/meaGRo/).

## Plotly.moveTraces

*This function has comparable performance to [`Plotly.react`](#plotlyreact) and is faster than redrawing the whole plot with [`Plotly.newPlot`](#plotlynewplot).*

This allows you to reorder traces in an existing `graphDiv`. This will change the ordering of the layering and the legend.

All traces defined in `graphDiv` are ordered in an array. They are drawn one by one from first to last. Each time a new layer or trace is drawn to the canvas the new trace is drawn directly over the current canvas, replacing the colors of the traces and background. This algorithm to image stacking/drawing is known as the [Painter's Algorithm](https://www.youtube.com/watch?v=oMgOR3PxmDU). As its name implies the Painter's Algorithm is typically the manner in which a painter paints a landscape, starting from objects with the most perspective depth and progressively moving forward and layering over the background objects.

```javascript norun
// move the first trace (at index 0) the the end of the data array
Plotly.moveTraces(graphDiv, 0);

// move selected traces (at indices [0, 3, 5]) to the end of the data array
Plotly.moveTraces(graphDiv, [0, 3, 5]);

// move last trace (at index -1) to the beginning of the data array (index 0)
Plotly.moveTraces(graphDiv, -1, 0);

// move selected traces (at indices [1, 4, 5]) to new indices [0, 3, 2]
Plotly.moveTraces(graphDiv, [1, 4, 5], [0, 3, 2]);
```

Try it on CodePen: [Plotly.moveTraces](https://codepen.io/plotly/pen/LpMJyB/).

## Plotly.extendTraces

*This function has comparable performance to [`Plotly.react`](#plotlyreact) and is faster than redrawing the whole plot with [`Plotly.newPlot`](#plotlynewplot).*

This allows you to add data to traces in an existing `graphDiv`.

```javascript norun
// extend one trace
Plotly.extendTraces(graphDiv, { y: [[rand()]] }, [0]);

// extend multiple traces
Plotly.extendTraces(graphDiv, { y: [[rand()], [rand()]] }, [0, 1]);

// extend multiple traces up to a maximum of 10 points per trace
Plotly.extendTraces(graphDiv, { y: [[rand()], [rand()]] }, [0, 1], 10);
```

Try it on CodePen: [Plotly.extendTraces](https://codepen.io/plotly/pen/apaoOw/).

## Plotly.prependTraces

*This function has comparable performance to [`Plotly.react`](#plotlyreact) and is faster than redrawing the whole plot with [`Plotly.newPlot`](#plotlynewplot).*

This allows you to prepend data to an existing trace `graphDiv`.

```javascript norun
// prepend one trace
Plotly.prependTraces(graphDiv, { y: [[rand()]] }, [0]);

// prepend multiple traces
Plotly.prependTraces(graphDiv, { y: [[rand()], [rand()]] }, [0, 1]);

// prepend multiple traces up to a maximum of 10 points per trace
Plotly.prependTraces(graphDiv, { y: [[rand()], [rand()]] }, [0, 1], 10);
```

## Plotly.addFrames

*This function has comparable performance to [`Plotly.react`](#plotlyreact) and is faster than redrawing the whole plot with [`Plotly.newPlot`](#plotlynewplot).*

This allows you to add animation frames to a `graphDiv`. The `group` or `name` attribute of a frame can be used by [Plotly.animate](/javascript/plotlyjs-function-reference/#plotlyanimate) in place of a frame object (or array of frame objects). See [example here](/javascript/gapminder-example/).

## Plotly.animate

Add dynamic behaviour to plotly graphs with `Plotly.animate`.

**Signature:** `Plotly.animate(graphDiv, frameOrGroupNameOrFrameList, animationAttributes)`

- `graphDiv`: DOM node or string id of a DOM node
- `frameOrGroupNameOrFrameList`: A frame to be animated or an array of frames to be animated in sequence. Frames added by [Plotly.addFrames](/javascript/plotlyjs-function-reference/#plotlyaddframes) which have a `group` attribute, can be animated by passing their group name here. Similarly, you can reference frames by an array of strings of frame `name` values.
- `animationAttributes`: An object, see [documentation](/javascript/animations/) for examples.

```javascript norun
Plotly.newPlot('graph', [
    {
        x: [1, 2, 3],
        y: [0, 0.5, 1],
        line: { simplify: false }
    }
]);

function randomize() {
    Plotly.animate(
        'graph',
        {
            data: [{ y: [Math.random(), Math.random(), Math.random()] }],
            traces: [0],
            layout: {}
        },
        {
            transition: {
                duration: 500,
                easing: 'cubic-in-out'
            },
            frame: {
                duration: 500
            }
        }
    );
}
```

Try it on CodePen: [Plotly.animate](https://codepen.io/plotly/pen/ZpWPpj/).

## Plotly.purge

Using `purge` will clear the div, and remove any Plotly plots that have been placed in it.

```javascript norun
// purge will be used on the div that you wish clear of Plotly plots
Plotly.purge(graphDiv);
```

Try it on CodePen: [Plotly.purge](https://codepen.io/plotly/pen/xOVpeb/).

## Plotly.toImage

`toImage` will generate a promise to an image of the plot in data URL format.

`format` takes one of `png`, `jpeg`, `webp`, `svg`, or `full-json`. The default is `png`. `full-json` returns the figure as JSON instead of a rendered image. The JSON holds the data, layout, frames, and config, with every default value filled in. Set `imageDataOnly` to `true` to get the raw JSON string rather than a `data:application/json` URL.

```javascript norun
// Plotly.toImage will turn the plot in the given div into a data URL string
// toImage takes the div as the first argument and an object specifying image properties as the other
Plotly.toImage(graphDiv, { format: 'png', width: 800, height: 600 }).then((dataUrl) => {
    // use the dataUrl
});
```

Try it on CodePen: [Plotly.toImage](https://codepen.io/plotly/pen/mEPxyQ/).

## Plotly.downloadImage

`downloadImage` will trigger a request to download the image of a Plotly plot.

`format` takes the same values as `Plotly.toImage`.

```javascript norun
// downloadImage will accept the div as the first argument and an object specifying image properties as the other
Plotly.downloadImage(graphDiv, { format: 'png', width: 800, height: 600, filename: 'newplot' });
```

Try it on CodePen: [Plotly.toImage](https://codepen.io/plotly/pen/jrqzar/).

## Using events

Plots emit events prefixed with `plotly_` when clicked or hovered over, and event handlers can be bound to events using the `on` method that is exposed by the plot div object. For more information and examples of how to use Plotly events see: [https://plotly.com/javascript/plotlyjs-events/](https://plotly.com/javascript/plotlyjs-events/).
