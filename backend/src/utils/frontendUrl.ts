import AppError from "./appError.ts";

function frontendBaseUrl() {
  const configuredUrl = process.env.FRONTEND_URL?.trim();
  if (!configuredUrl) {
    throw new AppError("Frontend URL is not configured", 500);
  }

  let url: URL;
  try {
    url = new URL(configuredUrl);
  } catch {
    throw new AppError("Frontend URL is invalid", 500);
  }

  if (url.protocol !== "https:" && url.protocol !== "http:") {
    throw new AppError("Frontend URL must use HTTP or HTTPS", 500);
  }

  url.pathname = url.pathname
    .replace(/\/api\/v\d+\/?$/i, "")
    .replace(/\/+$/, "");
  url.search = "";
  url.hash = "";
  return url.toString().replace(/\/$/, "");
}

export function getFrontendUrl(path = "") {
  const base = frontendBaseUrl();
  const route = path.replace(/^\/+/, "");
  return route ? new URL(route, `${base}/`).toString() : base;
}

export function getFrontendOrigin() {
  return new URL(frontendBaseUrl()).origin;
}
