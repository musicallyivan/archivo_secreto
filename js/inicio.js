// Cada pantalla (portada, antesala y archivo) empieza arriba.
if ("scrollRestoration" in history) history.scrollRestoration = "manual";
new MutationObserver(() => window.scrollTo({ top: 0, behavior: "instant" }))
  .observe(document.body, { attributes: true, attributeFilter: ["data-screen"] });
