// Draw every committed figure on the page with the one plotly.js already loaded,
// and keep every figure's colors in step with the site theme. Each figure's JSON
// downloads as its div nears the screen.
//
// Light mode is plotly.js's own default look, as on the current site. Dark mode
// applies the plotly_dark layout template from /plotly-themes.json. Switching
// back to light redraws the figure from its authored layout.
(() => {
  if (!window.Plotly) {
    console.error("plotly.js did not load; figures cannot render");
    return;
  }

  // Resolve the theme file next to this script, so a site served from a subpath still finds it
  const themesUrl = new URL("plotly-themes.json", document.currentScript.src);
  let darkTemplate = null;
  const themesReady = fetch(themesUrl)
    .then((response) => response.json())
    .then((json) => {
      darkTemplate = json.dark;
      // plotly.js hard-codes the active and hover button fill to near-white, so the template's light button text vanishes on it.
      // Light buttons with dark text read well in the idle, hover and active states.
      darkTemplate.updatemenudefaults = { ...darkTemplate.updatemenudefaults, bgcolor: "#C8D4E3", font: { color: "#2a3f5f" } };
    })
    .catch((error) => console.error("plot themes did not load", error));

  const isDark = () => document.documentElement.dataset.theme === "dark";
  const clone = (value) => JSON.parse(JSON.stringify(value));

  // The layout without any template this script added, kept so light mode can restore it
  const authoredLayout = (layout) => {
    const copy = clone(layout);
    delete copy.template;
    return copy;
  };

  // Bring a drawn figure in line with the current theme, unless the example set its own template
  const applyTheme = (gd) => {
    if (!darkTemplate || !gd._fullLayout || gd.dataset.ownTemplate === "true") return;
    const want = isDark() ? "dark" : "light";
    if (gd.dataset.appliedTheme === want) return;
    // The first dark redraw of a browser-run figure captures its layout as drawn in light mode
    gd.__authored ??= authoredLayout(gd.layout);
    const layout = clone(gd.__authored);
    if (want === "dark") layout.template = { layout: darkTemplate };
    Plotly.react(gd, gd.data, layout);
    gd.dataset.appliedTheme = want;
  };

  const draw = (target, figure) => {
    const layout = figure.layout ?? {};
    // A fixed width wider than the column would be clipped. Let the figure fill the column
    // instead; the authored width still applies wherever it fits.
    if (layout.width && target.clientWidth && layout.width > target.clientWidth) {
      delete layout.width;
      layout.autosize = true;
    }
    if (layout.template) target.dataset.ownTemplate = "true";
    else target.__authored = authoredLayout(layout);
    if (isDark() && !layout.template && darkTemplate) layout.template = { layout: darkTemplate };
    target.dataset.appliedTheme = isDark() && darkTemplate && target.dataset.ownTemplate !== "true" ? "dark" : "light";
    const config = figure.config ?? { responsive: true };
    // Frames, for animated figures, travel inside a figure object
    if (figure.frames) return Plotly.newPlot(target, { data: figure.data, layout, config, frames: figure.frames });
    return Plotly.newPlot(target, figure.data, layout, config);
  };

  // Figure URLs are relative to this script, so a site served from a subpath still finds them
  const scriptUrl = document.currentScript.src;

  const load = (target) => {
    // One figure failing must not stop the others on the page
    fetch(new URL(target.dataset.src, scriptUrl))
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json();
      })
      .then((figure) => themesReady.then(() => draw(target, figure)))
      .catch((error) => {
        console.error(`figure ${target.id} failed to draw`, error);
        target.classList.add("figure--missing");
        target.textContent = "This figure did not load. Reload the page to try again.";
      });
  };

  // Fetch a figure when it comes within one screen of the viewport, so it is usually drawn before the reader reaches it
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        load(entry.target);
      }
    },
    { rootMargin: "100% 0px" },
  );

  document.querySelectorAll(".figure[data-src]").forEach((target) => observer.observe(target));

  themesReady.then(() => {
    // Browser-run examples draw themselves; bring them in line once they have
    setTimeout(() => {
      document.querySelectorAll(".figure.js-plotly-plot").forEach((gd) => {
        if (!gd.dataset.appliedTheme) {
          gd.dataset.appliedTheme = "light";
          applyTheme(gd);
        }
      });
    }, 1500);
  });

  // Starlight writes the resolved theme to <html data-theme>; re-theme every figure when it changes
  new MutationObserver(() => {
    document.querySelectorAll(".figure.js-plotly-plot").forEach(applyTheme);
  }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
})();
