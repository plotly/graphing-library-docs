---
name: Scatter Plots on Tile Maps
description: How to make scatter plots on tile maps in Python.
permalink: python/tile-scatter-maps/
thumbnail: thumbnail/scatter-mapbox.jpg
redirect_from: python/scattermapbox/
---

### Basic example with Plotly Express

Here we show the [Plotly Express](/python/plotly-express/) function `px.scatter_map` for a scatter plot on a tile map.

[Plotly Express](/python/plotly-express/) is the easy-to-use, high-level interface to Plotly, which [operates on a variety of types of data](/python/px-arguments/) and produces [easy-to-style figures](/python/styling-plotly-express/).

```python
import plotly.express as px
df = px.data.carshare()
fig = px.scatter_map(df, lat="centroid_lat", lon="centroid_lon",     color="peak_hour", size="car_hours",
                  color_continuous_scale=px.colors.cyclical.IceFire, size_max=15, zoom=10)
fig.show()
```

### Basic Example with GeoPandas

`px.scatter_map` can work well with [GeoPandas](https://geopandas.org/) dataframes whose `geometry` is of type `Point`.

```python norun
import plotly.express as px
import geopandas as gpd
from geodatasets import get_url

geo_df = gpd.read_file(get_url("naturalearth.cities"))

fig = px.scatter_map(geo_df,
                        lat=geo_df.geometry.y,
                        lon=geo_df.geometry.x,
                        hover_name="name",
                        zoom=1)
fig.show()
```

#### Basic Example

```python
import plotly.graph_objects as go

fig = go.Figure(go.Scattermap(
        lat=['45.5017'],
        lon=['-73.5673'],
        mode='markers',
        marker=go.scattermap.Marker(
            size=14
        ),
        text=['Montreal'],
    ))

fig.update_layout(
    hovermode='closest',
    map=dict(
        bearing=0,
        center=go.layout.map.Center(
            lat=45,
            lon=-73
        ),
        pitch=0,
        zoom=5
    )
)

fig.show()
```

#### Multiple Markers

```python
import plotly.graph_objects as go

fig = go.Figure(go.Scattermap(
        lat=['38.91427','38.91538','38.91458',
             '38.92239','38.93222','38.90842',
             '38.91931','38.93260','38.91368',
             '38.88516','38.921894','38.93206',
             '38.91275'],
        lon=['-77.02827','-77.02013','-77.03155',
             '-77.04227','-77.02854','-77.02419',
             '-77.02518','-77.03304','-77.04509',
             '-76.99656','-77.042438','-77.02821',
             '-77.01239'],
        mode='markers',
        marker=go.scattermap.Marker(
            size=9
        ),
        text=["The coffee bar","Bistro Bohem","Black Cat",
             "Snap","Columbia Heights Coffee","Azi's Cafe",
             "Blind Dog Cafe","Le Caprice","Filter",
             "Peregrine","Tryst","The Coupe",
             "Big Bear Cafe"],
    ))

fig.update_layout(
    autosize=True,
    hovermode='closest',
    map=dict(
        bearing=0,
        center=dict(
            lat=38.92,
            lon=-77.07
        ),
        pitch=0,
        zoom=10
    ),
)

fig.show()
```

#### Nuclear Waste Sites on Campuses

```python
import plotly.graph_objects as go
import pandas as pd

df = pd.read_csv('https://raw.githubusercontent.com/plotly/datasets/master/Nuclear%20Waste%20Sites%20on%20American%20Campuses.csv')
site_lat = df.lat
site_lon = df.lon
locations_name = df.text

fig = go.Figure()

fig.add_trace(go.Scattermap(
        lat=site_lat,
        lon=site_lon,
        mode='markers',
        marker=go.scattermap.Marker(
            size=17,
            color='rgb(255, 0, 0)',
            opacity=0.7
        ),
        text=locations_name,
        hoverinfo='text'
    ))

fig.add_trace(go.Scattermap(
        lat=site_lat,
        lon=site_lon,
        mode='markers',
        marker=go.scattermap.Marker(
            size=8,
            color='rgb(242, 177, 172)',
            opacity=0.7
        ),
        hoverinfo='none'
    ))

fig.update_layout(
    title=dict(text='Nuclear Waste Sites on Campus'),
    autosize=True,
    hovermode='closest',
    showlegend=False,
    map=dict(
        bearing=0,
        center=dict(
            lat=38,
            lon=-94
        ),
        pitch=0,
        zoom=3,
        style='light'
    ),
)

fig.show()
```

### Fit the Map View to the Data

*New in 7.0*

If a figure sets no `center` and no `zoom` for the map, the map frames the trace data when it first draws. This also applies to Plotly Express functions such as `px.scatter_map` when you do not pass `center` or `zoom`. The map fits the data again after the data changes, until the user pans, zooms, rotates or tilts the map. If the data crosses the antimeridian, the map frames the shorter way around the globe.

To open the map on a specific view, set `map.center` or `map.zoom`. To turn off the fit and open on a world view at zoom 1, set `map.fitbounds` to `False`.

```python
import plotly.graph_objects as go

fig = go.Figure(go.Scattermap(
    mode="markers+text",
    lon=[-122.4, -73.9, -87.6], lat=[37.8, 40.7, 41.9],
    text=["San Francisco", "New York", "Chicago"], textposition="top right",
    marker=dict(size=12, color="#d62728"),
))

fig.update_layout(map_style="basic", showlegend=False, margin=dict(t=30, b=0, l=0, r=0))

fig.show()
```

### Set Marker Symbols

You can define the symbol on your map by setting [`symbol`](https://plotly.com/python/reference/scattermap/#scattermap-marker-symbol) attribute.

```python
import plotly.graph_objects as go

fig = go.Figure(go.Scattermap(
    mode = "markers+text+lines",
    lon = [-75, -80, -50], lat = [45, 20, -20],
    marker = {'size': 20, 'symbol': ["bus", "harbor", "airport"]},
    text = ["Bus", "Harbor", "airport"],textposition = "bottom right"))

fig.update_layout(
    map = {
        'style': "outdoors", 'zoom': 0.7},
    showlegend = False)

fig.show()
```

#### Symbol Colors

*New in 7.0*

The symbols take the color of `marker.color`. A single color applies to every symbol, and a list sets one color for each point.

```python
import plotly.graph_objects as go

fig = go.Figure(go.Scattermap(
    mode="markers+text",
    lon=[-75, -80, -50], lat=[45, 20, -20],
    marker=dict(size=20, symbol=["bus", "harbor", "airport"], color=["crimson", "royalblue", "darkgreen"]),
    text=["Bus", "Harbor", "Airport"], textposition="bottom right",
))

fig.update_layout(map=dict(style="outdoors", zoom=0.7), showlegend=False)

fig.show()
```

#### Supported Symbols

Plotly uses the icons of [Maki v8.2.0](https://cdn.jsdelivr.net/npm/@mapbox/maki@8.2.0/icons/) for symbols and supports the following values for `symbol`:

"aerialway", "airfield", "airport", "alcohol-shop", "american-football",
"amusement-park", "animal-shelter", "aquarium", "arrow", "art-gallery",
"attraction", "bakery", "bank", "bank-JP", "bar", "barrier", "baseball",
"basketball", "bbq", "beach", "beer", "bicycle", "bicycle-share",
"blood-bank", "bowling-alley", "bridge", "building", "building-alt1", "bus",
"cafe", "campsite", "car", "car-rental", "car-repair", "casino", "castle",
"castle-JP", "caution", "cemetery", "cemetery-JP", "charging-station",
"cinema", "circle", "circle-stroked", "city", "clothing-store", "college",
"college-JP", "commercial", "communications-tower", "confectionery",
"construction", "convenience", "cricket", "cross", "dam", "danger",
"defibrillator", "dentist", "diamond", "doctor", "dog-park",
"drinking-water", "elevator", "embassy", "emergency-phone", "entrance",
"entrance-alt1", "farm", "fast-food", "fence", "ferry", "ferry-JP",
"fire-station", "fire-station-JP", "fitness-centre", "florist", "fuel",
"furniture", "gaming", "garden", "garden-centre", "gate", "gift", "globe",
"golf", "grocery", "hairdresser", "harbor", "hardware", "heart", "heliport",
"highway-rest-area", "historic", "home", "horse-riding", "hospital",
"hospital-JP", "hot-spring", "ice-cream", "industry", "information",
"jewelry-store", "karaoke", "landmark", "landmark-JP", "landuse", "laundry",
"library", "lift-gate", "lighthouse", "lighthouse-JP", "lodging", "logging",
"marae", "marker", "marker-stroked", "mobile-phone", "monument",
"monument-JP", "mountain", "museum", "music", "natural", "nightclub",
"observation-tower", "optician", "paint", "park", "park-alt1", "parking",
"parking-garage", "parking-paid", "pharmacy", "picnic-site", "pitch",
"place-of-worship", "playground", "police", "police-JP", "post", "post-JP",
"prison", "racetrack", "racetrack-boat", "racetrack-cycling",
"racetrack-horse", "rail", "rail-light", "rail-metro", "ranger-station",
"recycling", "religious-buddhist", "religious-christian",
"religious-jewish", "religious-muslim", "religious-shinto",
"residential-community", "restaurant", "restaurant-bbq",
"restaurant-noodle", "restaurant-pizza", "restaurant-seafood",
"restaurant-sushi", "road-accident", "roadblock", "rocket", "school",
"school-JP", "scooter", "shelter", "shoe", "shop", "skateboard", "skiing",
"slaughterhouse", "slipway", "snowmobile", "soccer", "square",
"square-stroked", "stadium", "star", "star-stroked", "suitcase", "swimming",
"table-tennis", "taxi", "teahouse", "telephone", "tennis", "terminal",
"theatre", "toilet", "toll", "town", "town-hall", "triangle",
"triangle-stroked", "tunnel", "veterinary", "viewpoint", "village",
"volcano", "volleyball", "warehouse", "waste-basket", "watch", "water",
"waterfall", "watermill", "wetland", "wheelchair", "windmill", "zoo"

#### Add Clusters

*New in 5.11*

Display clusters of data points by setting `cluster`. Here, we enable clusters with `enabled=True`. You can also enable clusters by setting other `cluster` properties. Other available properties include `color` (for setting the color of the clusters), `size` (for setting the size of a cluster step), and `step` (for configuring how many points it takes to create a cluster or advance to the next cluster step).

```python
import plotly.express as px
import pandas as pd

df = pd.read_csv(
    "https://raw.githubusercontent.com/plotly/datasets/master/2011_february_us_airport_traffic.csv"
)
fig = px.scatter_map(df, lat="lat", lon="long", size="cnt", zoom=3)
fig.update_traces(cluster=dict(enabled=True))
fig.show()
```

#### Font Customization

You can customize the font on `go.Scattermap` traces with `textfont`. For example, you can set the font `family`.

```python
import plotly.graph_objects as go

fig = go.Figure(go.Scattermap(
    mode = "markers+text+lines",
    lon = [-75, -80, -50], lat = [45, 20, -20],
    marker = {'size': 20, 'symbol': ["bus", "harbor", "airport"]},
    text = ["Bus", "Harbor", "airport"], textposition = "bottom right",
    textfont = dict(size=18, color="black", family="Open Sans Bold")
    ))

fig.update_layout(
    map = {
        'style': "outdoors", 'zoom': 0.7},
    showlegend = False,)

fig.show()
```

`go.Scattermap` supports the following values for `textfont.family`:

'Metropolis Black Italic', 'Metropolis Black', 'Metropolis Bold Italic', 'Metropolis Bold', 'Metropolis Extra Bold Italic', 'Metropolis Extra Bold', 'Metropolis Extra Light Italic', 'Metropolis Extra Light', 'Metropolis Light Italic', 'Metropolis Light', 'Metropolis Medium Italic', 'Metropolis Medium', 'Metropolis Regular Italic', 'Metropolis Regular', 'Metropolis Semi Bold Italic', 'Metropolis Semi Bold', 'Metropolis Thin Italic', 'Metropolis Thin', 'Open Sans Bold Italic', 'Open Sans Bold', 'Open Sans Extrabold Italic', 'Open Sans Extrabold', 'Open Sans Italic', 'Open Sans Light Italic', 'Open Sans Light', 'Open Sans Regular', 'Open Sans Semibold Italic', 'Open Sans Semibold', 'Klokantech Noto Sans Bold', 'Klokantech Noto Sans CJK Bold', 'Klokantech Noto Sans CJK Regular', 'Klokantech Noto Sans Italic', and 'Klokantech Noto Sans Regular'.


##### Font Weight

*New in 5.23*

You can specify a numeric font weight on `go.Scattermap` with `textfont.weight`.

```python
import plotly.graph_objects as go

fig = go.Figure(go.Scattermap(
    mode = "markers+text+lines",
    lon = [-75, -80, -50], lat = [45, 20, -20],
    marker = dict(size=20, symbol=["bus", "harbor", "airport"]),
    text = ["Bus", "Harbor", "airport"], textposition = "bottom right",
    textfont = dict(size=18, color="black", weight=900)
    ))

fig.update_layout(
    map = dict(
        style="outdoors", zoom=0.7),
    showlegend = False,)

fig.show()
```


#### Reference

See [function reference for `px.scatter_map`](https://plotly.com/python-api-reference/generated/plotly.express.scatter_map) or https://plotly.com/python/reference/scattermap/ for more information about the attributes available.
