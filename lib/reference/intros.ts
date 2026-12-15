/**
 * Introductions at the top of the single-page reference and the reference index.
 *
 * The text comes from the Jekyll pages `*-reference.html` and `*-ref_index.html`. Each function takes
 * `link`, which adds the site's base path to an internal path.
 */
import matlabBody from "../../reference/intros/matlab.html?raw";
import rBody from "../../reference/intros/r.html?raw";
import { pinnedVersion, publishedSchemaUrl } from "./schema.ts";
import type { ReferenceLanguage } from "./types.ts";

type Link = (path: string) => string;

const SCHEMA_LINK = `<a href="${publishedSchemaUrl(pinnedVersion())}">machine-readable Plotly.js schema reference</a>`;

const ATTRIBUTE_EXAMPLE = `data = [
    {
        type: 'scatter',  // all "scatter" attributes: <a href="#scatter">https://plotly.com/javascript/reference/#scatter</a>
        x: [1, 2, 3],     // more about "x": <a href="#scatter-x">#scatter-x</a>
        y: [3, 1, 6],     // <a href="#scatter-y">#scatter-y</a>
        marker: {         // marker is an object, valid marker keys: <a href="#scatter-marker">#scatter-marker</a>
            color: 'rgb(16, 32, 77)' // more about "marker.color": <a href="#scatter-marker-color">#scatter-marker-color</a>
        }
    },
    {
        type: 'bar',      // all "bar" chart attributes: <a href="#bar">#bar</a>
        x: [1, 2, 3],     // more about "x": <a href="#bar-x">#bar-x</a>
        y: [3, 1, 6],     // <a href="#bar-y">#bar-y</a>
        name: 'bar chart example' // <a href="#bar-name">#bar-name</a>
    }
];

layout = {                     // all "layout" attributes: <a href="#layout">#layout</a>
    title: 'simple example',  // more about "layout.title": <a href="#layout-title">#layout-title</a>
    xaxis: {                  // all "layout.xaxis" attributes: <a href="#layout-xaxis">#layout-xaxis</a>
        title: 'time'         // more about "layout.xaxis.title": <a href="#layout-xaxis-title">#layout-xaxis-title</a>
    },
    annotations: [            // all "annotation" attributes: <a href="#layout-annotations">#layout-annotations</a>
        {
            text: 'simple annotation',    // <a href="#layout-annotations-items-annotation-text">#layout-annotations-items-annotation-text</a>
            x: 0,                         // <a href="#layout-annotations-items-annotation-x">#layout-annotations-items-annotation-x</a>
            xref: 'paper',                // <a href="#layout-annotations-items-annotation-xref">#layout-annotations-items-annotation-xref</a>
            y: 0,                         // <a href="#layout-annotations-items-annotation-y">#layout-annotations-items-annotation-y</a>
            yref: 'paper'                 // <a href="#layout-annotations-items-annotation-yref">#layout-annotations-items-annotation-yref</a>
        }
    ]
}`;

const JAVASCRIPT_ORGANIZATION = `<details>
  <summary>How are Plotly attributes organized?</summary>
  <p>
    <code>plotly.js</code> charts are described declaratively as JSON objects. Every aspect of a plotly chart (the colors, the grids, the data, and so on) has a corresponding JSON attribute. This page contains an extensive list of these attributes.
  </p>
  <p>
    Plotly's graph description places attributes into two categories: traces (objects that describe a single series of data in a graph) and layout (attributes that apply to the rest of the chart, like the <code>title</code>, <code>xaxis</code>, or <code>annotations</code>). Traces are categorized by chart type (e.g. <code>scatter</code>, <code>heatmap</code>).
  </p>
  <p>Here is a simple example of a plotly chart inlined with links to each attribute's reference section.</p>
  <pre>${ATTRIBUTE_EXAMPLE}</pre>
</details>`;

function pythonStructure(link: Link, where: string): string {
  return `<p>Figures are represented as trees with named nodes called "attributes".
The root node of the tree has three top-level attributes: <code>data</code>, <code>layout</code> and <code>frames</code>.
Attributes are referred to in text and in ${where} by their full "path" i.e. the dot-delimited concatenation of their parents.
For example <code>"layout.width"</code> refers to the attribute whose key is <code>"width"</code> inside a dict which is
the value associated with a key <code>"layout"</code> at the root of the figure. If one of the parents is a list rather
than a dict, a set of brackets is inserted in the path when referring to the attribute in the abstract,
e.g. <code>"layout.annotations[].text"</code>. Finally, as explained below, the top-level "data"
attribute defines a list of typed objects called "traces" with the schema dependent upon the type,
and these attributes' paths are listed in ${where} as
<code>"data[type=scatter].name"</code>. When <a href="${link("/python/creating-and-updating-figures/")}">manipulating
a <code>plotly.graph_objects.Figure</code> object</a>, attributes can be set either directly
using Python object attributes e.g. <code>fig.layout.title.font.family="Open Sans"</code>
or using <a href="${link("/python/creating-and-updating-figures/#magic-underscore-notation")}">update methods
and "magic underscores"</a> e.g. <code>fig.update_layout(title_font_family="Open Sans")</code></p>
<p>When building a figure, it is <em>not necessary to populate every attribute</em>
of every object. At render-time, the JavaScript layer will compute default values
for each required unspecified attribute, depending upon the ones that are specified,
as documented in this page. An example of this would be <code>layout.xaxis.range</code>,
which may be specified explicitly, but if not will be computed based on the range of <code>x</code> values for
every trace linked to that axis. The JavaScript layer will ignore unknown attributes
or malformed values, although the <code>plotly.graph_objects</code> module provides
Python-side validation for attribute values. Note also that if <a href="${link("/python/templates/")}">the <code>layout.template</code>
key is present (as it is by default)</a> then default values will be drawn first from the contents
of the template and only if missing from there will the JavaScript layer infer further defaults.
The built-in template can be disabled by setting <code>layout.template="none"</code>.</p>`;
}

/** The explanation of how attributes are organized, written for the library that the language uses */
const LEGACY_BODIES = { r: rBody, matlab: matlabBody } as const;

/** What the reference index says the reference describes, by language */
const LIBRARY_PHRASE: Partial<Record<ReferenceLanguage, string>> = {
  r: "the <code>plotly</code> library",
  matlab: "the <code>plotly</code> library",
  julia: "the <code>PlotlyJS.jl</code> library",
  fsharp: "the Plotly library",
};

/**
 * Text above the single page that lists every attribute.
 *
 * @param language - Language of the page
 * @param link - Adds the site base to an internal path
 */
export function singlePageIntro(language: ReferenceLanguage, link: Link): string {
  if (language === "javascript") return JAVASCRIPT_ORGANIZATION;
  if (language === "r" || language === "matlab") return `<details><summary>How are Plotly attributes organized?</summary>${LEGACY_BODIES[language]}</details>`;
  // The Jekyll pages for Julia and F# had no introduction on the single page
  if (language === "julia" || language === "fsharp") return "";
  return `<p>This page is the exhaustive reference for all of the attributes in the core <a href="${link("/python/figure-structure/")}">figure data structure</a>
that the <code>plotly</code> library operates on. It is automatically-generated from the ${SCHEMA_LINK}.</p>
${pythonStructure(link, "this page")}`;
}

/**
 * Text above the lists of reference pages on the reference index.
 *
 * @param language - Language of the page
 * @param link - Adds the site base to an internal path
 */
export function landingIntro(language: ReferenceLanguage, link: Link): string {
  const phrase = LIBRARY_PHRASE[language];
  if (phrase) {
    // These languages have no sidebar in this build, so the sections are linked below
    const lead = `<p>The pages linked below together form the exhaustive reference for all of the attributes in the core figure data structure
that ${phrase} operates on. They are automatically-generated from the ${SCHEMA_LINK}.</p>`;
    if (language !== "r" && language !== "matlab") return lead;
    const single = link(`/${language}/reference/`);
    const body = LEGACY_BODIES[language].replaceAll('href="#', `href="${single}#`);
    return `${lead}\n<h2 id="how-are-plotly-attributes-organized">How are Plotly attributes organized?</h2>\n${body}`;
  }
  if (language === "javascript") {
    return `<p>The pages linked in the sidebar together form the exhaustive reference for all of the attributes in the core figure data structure
that the <code>plotly</code> library operates on. They are automatically-generated from the ${SCHEMA_LINK}.</p>
<h2 id="how-are-plotly-attributes-organized">How are Plotly attributes organized?</h2>
<p><code>plotly.js</code> charts are described declaratively as JSON objects. Every aspect of a plotly chart (the colors, the grids, the data, and so on) has a corresponding JSON attribute. The reference lists these attributes.</p>
<p>Plotly's graph description places attributes into two categories: traces (objects that describe a single series of data in a graph) and layout (attributes that apply to the rest of the chart, like the <code>title</code>, <code>xaxis</code>, or <code>annotations</code>). Traces are categorized by chart type (e.g. <code>scatter</code>, <code>heatmap</code>).</p>
<p>Here is a simple example of a plotly chart inlined with links to each attribute's reference section on the <a href="${link("/javascript/reference/")}">single-page reference</a>.</p>
<pre>${ATTRIBUTE_EXAMPLE.replace(/href="#/g, `href="${link("/javascript/reference/")}#`)}</pre>`;
  }
  return `<p>The pages linked in the sidebar together form the exhaustive reference for all of the attributes in the core <a href="${link("/python/figure-structure/")}">figure data structure</a>
that the <code>plotly</code> library operates on. They are automatically-generated from the ${SCHEMA_LINK}.</p>
<h2 id="how-to-use-these-reference-pages">How to use these Reference pages</h2>
${pythonStructure(link, "this reference")}`;
}
