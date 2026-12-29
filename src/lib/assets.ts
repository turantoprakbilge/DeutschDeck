/// <reference types="vite/client" />

export function assetUrl(relativePath: string): string {
  const base = import.meta.env?.BASE_URL || "/";
  const cleanBase = base.endsWith("/") ? base : `${base}/`;
  const cleanPath = relativePath.replace(/^\/+/, "");
  return `${cleanBase}${cleanPath}`;
}
