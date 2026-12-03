const SUPABASE_URL = "https://adbufukmwdgjnvvqvzpt.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_rQ1KbLeLo-NT3aUH66z4dg_GIN8n51z";

async function visorFetch(path) {
  const url = new URL(path, location.origin);
  let name;
  let args;
  if (url.pathname === "/api/layers") {
    name = "neiva_layers";
    args = {};
  } else if (url.pathname === "/api/features") {
    name = "neiva_features";
    args = {
      p_layer: url.searchParams.get("layer"),
      p_bbox: (url.searchParams.get("bbox") || "").split(",").map(Number)
    };
  } else if (url.pathname === "/api/search") {
    name = "neiva_search";
    args = { p_query: url.searchParams.get("q") };
  } else {
    throw new Error("Ruta de consulta no permitida.");
  }
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30000);
  try {
    const response = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${name}`, {
      method: "POST",
      headers: {
        apikey: SUPABASE_PUBLISHABLE_KEY,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(args),
      signal: controller.signal
    });
    if (!response.ok) {
      const payload = await response.json();
      throw new Error(payload.message || `Error de consulta (${response.status}).`);
    }
    return response;
  } catch (error) {
    if (error.name === "AbortError") {
      throw new Error("La consulta tardó demasiado. Acerque el mapa o intente de nuevo.");
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}
