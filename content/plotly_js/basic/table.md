---
name: Tables
description: How to make a D3.js-based tables in javascript.
permalink: javascript/table/
thumbnail: thumbnail/table.gif
---

## Basic Table

```javascript
const values = [
    ['Salaries', 'Office', 'Merchandise', 'Legal', '<b>TOTAL</b>'],
    [1200000, 20000, 80000, 2000, 12120000],
    [1300000, 20000, 70000, 2000, 130902000],
    [1300000, 20000, 120000, 2000, 131222000],
    [1400000, 20000, 90000, 2000, 14102000]
];

const data = [
    {
        type: 'table',
        header: {
            values: [['<b>EXPENSES</b>'], ['<b>Q1</b>'], ['<b>Q2</b>'], ['<b>Q3</b>'], ['<b>Q4</b>']],
            align: 'center',
            line: { width: 1, color: 'black' },
            fill: { color: 'grey' },
            font: { family: 'Arial', size: 12, color: 'white' }
        },
        cells: {
            values,
            align: 'center',
            line: { color: 'black', width: 1 },
            font: { family: 'Arial', size: 11, color: ['black'] }
        }
    }
];

Plotly.newPlot('myDiv', data);
```

## Styled Table

```javascript
const values = [
    ['Salaries', 'Office', 'Merchandise', 'Legal', '<b>TOTAL</b>'],
    [1200000, 20000, 80000, 2000, 12120000],
    [1300000, 20000, 70000, 2000, 130902000],
    [1300000, 20000, 120000, 2000, 131222000],
    [1400000, 20000, 90000, 2000, 14102000]
];

const data = [
    {
        type: 'table',
        header: {
            values: [['<b>EXPENSES</b>'], ['<b>Q1</b>'], ['<b>Q2</b>'], ['<b>Q3</b>'], ['<b>Q4</b>']],
            align: ['left', 'center'],
            line: { width: 1, color: '#506784' },
            fill: { color: '#119DFF' },
            font: { family: 'Arial', size: 12, color: 'white' }
        },
        cells: {
            values,
            align: ['left', 'center'],
            line: { color: '#506784', width: 1 },
            fill: { color: ['#25FEFD', 'white'] },
            font: { family: 'Arial', size: 11, color: ['#506784'] }
        }
    }
];

Plotly.newPlot('myDiv', data);
```

## Table From a CSV

```javascript
d3.csv('https://raw.githubusercontent.com/plotly/datasets/master/Mining-BTC-180.csv', (err, rows) => {
    function unpack(rows, key) {
        return rows.map((row) => row[key]);
    }

    const headerNames = d3.keys(rows[0]);

    const headerValues = [];
    const cellValues = [];
    for (let i = 0; i < headerNames.length; i++) {
        const headerValue = [headerNames[i]];
        headerValues[i] = headerValue;
        const cellValue = unpack(rows, headerNames[i]);
        cellValues[i] = cellValue;
    }

    // clean date
    for (let i = 0; i < cellValues[1].length; i++) {
        const dateValue = cellValues[1][i].split(' ')[0];
        cellValues[1][i] = dateValue;
    }

    const data = [
        {
            type: 'table',
            columnwidth: [150, 600, 1000, 900, 600, 500, 1000, 1000, 1000],
            columnorder: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
            header: {
                values: headerValues,
                align: 'center',
                line: { width: 1, color: 'rgb(50, 50, 50)' },
                fill: { color: ['rgb(235, 100, 230)'] },
                font: { family: 'Arial', size: 8, color: 'white' }
            },
            cells: {
                values: cellValues,
                align: ['center', 'center'],
                line: { color: 'black', width: 1 },
                fill: { color: ['rgba(228, 222, 249, 0.65)', 'rgb(235, 193, 238)', 'rgba(228, 222, 249, 0.65)'] },
                font: { family: 'Arial', size: 9, color: ['black'] }
            }
        }
    ];

    const layout = {
        title: {
            text: 'Bitcoin mining stats for 180 days'
        }
    };

    Plotly.newPlot('myDiv', data, layout);
});
```

## Changing Size of Rows and Columns

```javascript
const values = [
    ['Salaries', 'Office', 'Merchandise', 'Legal', '<b>TOTAL<br>EXPENSES</b>'],
    [
        'Lorem ipsum dolor sit amet, tollit discere inermis pri ut. Eos ea iusto timeam, an prima laboramus vim. Id usu aeterno adversarium, summo mollis timeam vel ad',
        'Lorem ipsum dolor sit amet, tollit discere inermis pri ut. Eos ea iusto timeam, an prima laboramus vim. Id usu aeterno adversarium, summo mollis timeam vel ad',
        'Lorem ipsum dolor sit amet, tollit discere inermis pri ut. Eos ea iusto timeam, an prima laboramus vim. Id usu aeterno adversarium, summo mollis timeam vel ad',
        'Lorem ipsum dolor sit amet, tollit discere inermis pri ut. Eos ea iusto timeam, an prima laboramus vim. Id usu aeterno adversarium, summo mollis timeam vel ad',
        'Lorem ipsum dolor sit amet, tollit discere inermis pri ut. Eos ea iusto timeam, an prima laboramus vim. Id usu aeterno adversarium, summo mollis timeam vel ad'
    ]
];

const data = [
    {
        type: 'table',
        columnorder: [1, 2],
        columnwidth: [80, 400],
        header: {
            values: [['<b>EXPENSES</b><br>as of July 2017'], ['<b>DESCRIPTION</b>']],
            align: ['left', 'center'],
            height: 40,
            line: { width: 1, color: '#506784' },
            fill: { color: '#119DFF' },
            font: { family: 'Arial', size: 12, color: 'white' }
        },
        cells: {
            values,
            align: ['left', 'center'],
            height: 30,
            line: { color: '#506784', width: 1 },
            fill: { color: ['#25FEFD', 'white'] },
            font: { family: 'Arial', size: 11, color: ['#506784'] }
        }
    }
];

Plotly.newPlot('myDiv', data);
```

## Alternating Row Colors

```javascript
const values = [
    ['Salaries', 'Office', 'Merchandise', 'Legal', '<b>TOTAL</b>'],
    [1200000, 20000, 80000, 2000, 12120000],
    [1300000, 20000, 70000, 2000, 130902000],
    [1300000, 20000, 120000, 2000, 131222000],
    [1400000, 20000, 90000, 2000, 14102000]
];

const headerColor = 'grey';
const rowEvenColor = 'lightgrey';
const rowOddColor = 'white';

const data = [
    {
        type: 'table',
        header: {
            values: [['<b>EXPENSES</b>'], ['<b>Q1</b>'], ['<b>Q2</b>'], ['<b>Q3</b>'], ['<b>Q4</b>']],
            align: 'center',
            line: { width: 1, color: 'black' },
            fill: { color: headerColor },
            font: { family: 'Arial', size: 12, color: 'white' }
        },
        cells: {
            values,
            align: 'center',
            line: { color: 'black', width: 1 },
            fill: { color: [[rowOddColor, rowEvenColor, rowOddColor, rowEvenColor, rowOddColor]] },
            font: { family: 'Arial', size: 11, color: ['black'] }
        }
    }
];

Plotly.newPlot('myDiv', data);
```

## Table Subplots

Please see [Table Subplots](https://plotly.com/javascript/table-subplots) documentation.
