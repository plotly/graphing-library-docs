// Runtime for legacy Julia and MATLAB pages. It loads after plotly.js 2.x.
(() => {
  // The pages call require(["plotly"], fn), which RequireJS answered on the old site. Plotly is already loaded here.
  window.require = (deps, callback) => callback(window.Plotly);

  // MATLAB figures are stored as JSON next to an empty div
  const draw = () => {
    for (const script of document.querySelectorAll("script[data-figure-for]")) {
      const target = document.getElementById(script.dataset.figureFor);
      if (target && !target.dataset.drawn) {
        target.dataset.drawn = "true";
        window.Plotly.newPlot(target, JSON.parse(script.textContent), { responsive: true });
      }
    }
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", draw);
  else draw();
})();
