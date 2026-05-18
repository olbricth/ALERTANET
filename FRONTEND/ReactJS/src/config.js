// Runtime config — fetched from /config.json served by Nginx
// This allows the app to work on any IP without rebuilding

let API_URL = "";
let DJANGO_URL = "/django";

export const configReady = fetch("/config.json")
  .then((res) => res.json())
  .then((cfg) => {
    if (cfg.API_URL    !== undefined) API_URL    = cfg.API_URL;
    if (cfg.DJANGO_URL !== undefined) DJANGO_URL = cfg.DJANGO_URL;
  })
  .catch(() => {
    console.warn("config.json not found, using defaults");
  });

export { API_URL, DJANGO_URL };
