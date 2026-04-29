// Runtime config — fetched from /config.json served by Nginx
// This allows the app to work on any IP without rebuilding

let API_URL = "http://localhost:8080";
let DJANGO_URL = "http://localhost:8080/django";

export const configReady = fetch("/config.json")
  .then((res) => res.json())
  .then((cfg) => {
    if (cfg.API_URL)    API_URL    = cfg.API_URL;
    if (cfg.DJANGO_URL) DJANGO_URL = cfg.DJANGO_URL;
  })
  .catch(() => {
    console.warn("config.json not found, using defaults");
  });

export { API_URL, DJANGO_URL };
