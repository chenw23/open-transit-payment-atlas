import fs from "node:fs";
import path from "node:path";

const DIST_DIR = path.resolve("dist");
const BEACON_URL = "https://static.cloudflareinsights.com/beacon.min.js";
const expectedToken =
  process.env.PUBLIC_CLOUDFLARE_WEB_ANALYTICS_TOKEN?.trim() ?? "";

function walkHtml(directory: string): string[] {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) return walkHtml(file);
    return entry.name.endsWith(".html") ? [file] : [];
  });
}

function decodeHtmlAttribute(value: string): string {
  return value
    .replace(/&#(\d+);/g, (_, codePoint: string) =>
      String.fromCodePoint(Number(codePoint)),
    )
    .replace(/&#x([0-9a-f]+);/gi, (_, codePoint: string) =>
      String.fromCodePoint(Number.parseInt(codePoint, 16)),
    )
    .replaceAll("&quot;", '"')
    .replaceAll("&#34;", '"')
    .replaceAll("&amp;", "&")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">");
}

const htmlFiles = walkHtml(DIST_DIR).sort();
const errors: string[] = [];

for (const file of htmlFiles) {
  const relativeFile = path.relative(DIST_DIR, file);
  const html = fs.readFileSync(file, "utf8");
  const beaconCount = html.split(BEACON_URL).length - 1;

  if (!expectedToken) {
    if (beaconCount !== 0) {
      errors.push(`${relativeFile}: analytics beacon emitted without a token`);
    }
    continue;
  }

  if (beaconCount !== 1) {
    errors.push(
      `${relativeFile}: expected one analytics beacon, found ${beaconCount}`,
    );
    continue;
  }

  const attribute = html.match(/\sdata-cf-beacon="([^"]+)"/i)?.[1];
  if (!attribute) {
    errors.push(`${relativeFile}: analytics beacon is missing data-cf-beacon`);
    continue;
  }

  try {
    const config = JSON.parse(decodeHtmlAttribute(attribute)) as {
      token?: string;
    };
    if (config.token !== expectedToken) {
      errors.push(`${relativeFile}: analytics beacon token does not match`);
    }
  } catch (error) {
    errors.push(
      `${relativeFile}: invalid analytics configuration: ${
        error instanceof Error ? error.message : String(error)
      }`,
    );
  }
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}

console.log(
  expectedToken
    ? `Analytics beacon verified on ${htmlFiles.length} HTML pages.`
    : `Analytics beacon correctly omitted from ${htmlFiles.length} HTML pages because no token was configured.`,
);
