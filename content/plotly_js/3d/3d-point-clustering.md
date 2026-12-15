---
name: 3D Cluster Graph
description: How to make a 3D Cluster Graph in JavaScript.
permalink: javascript/3d-point-clustering/
thumbnail: thumbnail/3d-clusters.jpg
redirect_from: javascript-graphing-library/3d-point-clustering/
---

## 3D Point Clustering

```javascript
d3.csv('https://raw.githubusercontent.com/plotly/datasets/master/alpha_shape.csv', (err, rows) => {
    function unpack(rows, key) {
        return rows.map((row) => row[key]);
    }

    const data = [
        {
            x: unpack(rows, 'x'),
            y: unpack(rows, 'y'),
            z: unpack(rows, 'z'),
            mode: 'markers',
            type: 'scatter3d',
            marker: {
                color: 'rgb(23, 190, 207)',
                size: 2
            }
        },
        {
            alphahull: 7,
            opacity: 0.1,
            type: 'mesh3d',
            x: unpack(rows, 'x'),
            y: unpack(rows, 'y'),
            z: unpack(rows, 'z')
        }
    ];

    const layout = {
        autosize: true,
        height: 480,
        scene: {
            aspectratio: {
                x: 1,
                y: 1,
                z: 1
            },
            camera: {
                center: {
                    x: 0,
                    y: 0,
                    z: 0
                },
                eye: {
                    x: 1.25,
                    y: 1.25,
                    z: 1.25
                },
                up: {
                    x: 0,
                    y: 0,
                    z: 1
                }
            },
            xaxis: {
                type: 'linear',
                zeroline: false
            },
            yaxis: {
                type: 'linear',
                zeroline: false
            },
            zaxis: {
                type: 'linear',
                zeroline: false
            }
        },
        title: {
            text: '3d point clustering'
        },
        width: 477
    };

    Plotly.newPlot('myDiv', data, layout);
});
```
