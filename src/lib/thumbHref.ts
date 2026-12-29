import { existsSync } from "node:fs";
import { assetHref } from "./assetHref";

/** Small WebP from public/thumbs/ when one exists for this image, otherwise the original file. */
export function thumbHref(pathname: string, value: string) {
  const name = value.split("/").pop()?.replace(/\.[^.]+$/, "");
  const thumb = `/thumbs/${name}.webp`;
  return assetHref(pathname, value.startsWith("/") && existsSync(`public${thumb}`) ? thumb : value);
}
