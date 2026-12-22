// Añade la clave a las llamadas a la API. Cargar ANTES que el resto de scripts.
(() => {
  const API = (window.CARLA_API_URL || "https://archivo-secreto-api-v3.onrender.com").replace(/\/$/, "");
  const STORE = "archivo-api-key";
  const originalFetch = window.fetch.bind(window);
  let cancelled = false;

  window.fetch = async (input, init = {}) => {
    const url = typeof input === "string" ? input : input.url || String(input);
    if (!url.startsWith(`${API}/api/`) || url.endsWith("/api/health")) return originalFetch(input, init);

    const send = (key, options) => {
      const headers = new Headers(options.headers || {});
      if (key) headers.set("X-Clave", key);
      return originalFetch(input, { ...options, headers });
    };

    const used = sessionStorage.getItem(STORE);
    let response = await send(used, init);
    if (response.status !== 401 || cancelled) return response;

    // Otra llamada puede haber pedido la clave mientras esta esperaba.
    let key = sessionStorage.getItem(STORE);
    if (!key || key === used) key = window.prompt("Clave del archivo en la nube")?.trim();
    if (!key) { cancelled = true; return response; }
    sessionStorage.setItem(STORE, key);

    const { signal, ...retry } = init; // el temporizador original puede haber vencido
    response = await send(key, retry);
    if (response.status === 401) sessionStorage.removeItem(STORE);
    return response;
  };
})();
