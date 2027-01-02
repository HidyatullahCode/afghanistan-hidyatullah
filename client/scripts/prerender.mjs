import puppeteer from "puppeteer";
import { preview } from "vite";
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { destinations, tours } from "../src/data.js";

const origin = "http://127.0.0.1:4173";
const outputRoot = resolve(process.cwd(), "dist");
const languages = ["en", "ps", "fa", "ru", "de", "nl", "ar", "fr", "zh", "ur"];
const localeCodes = {
  en: "en",
  ps: "ps-AF",
  fa: "fa-AF",
  ru: "ru",
  de: "de",
  nl: "nl",
  ar: "ar",
  fr: "fr",
  zh: "zh-CN",
  ur: "ur-PK",
};
const fixedRoutes = [
  "/",
  "/tours",
  "/destinations",
  "/guides",
  "/tourism",
  "/afghanistan-travel-guide",
  "/historical-places",
  "/gallery",
  "/blog",
  "/team",
  "/faq",
  "/about",
  "/contact",
  "/book",
  "/terms",
  "/privacy",
  "/sitemap",
];
const baseRoutes = [
  ...new Set([
    ...fixedRoutes,
    ...tours.map((tour) => "/tours/" + tour.id),
    ...destinations.map((destination) => "/destinations/" + destination.slug),
  ]),
];
const routes = languages.flatMap((language) =>
  baseRoutes.map((route) =>
    language === "en"
      ? route
      : "/" + language + (route === "/" ? "/" : route),
  ),
);

let server;
let browser;

try {
  server = await preview({
    preview: {
      host: "127.0.0.1",
      port: 4173,
      strictPort: true,
    },
  });

  browser = await puppeteer.launch({
    headless: true,
    args: [
      "--no-sandbox",
      "--disable-setuid-sandbox",
      "--disable-dev-shm-usage",
    ],
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 1000 });
  page.setDefaultNavigationTimeout(30000);

  let completed = 0;

  for (const route of routes) {
    const language = route.split("/").filter(Boolean)[0];
    const selectedLanguage = languages.includes(language) ? language : "en";
    const expectedLocale = localeCodes[selectedLanguage];
    const expectedCanonical = "https://afghanistan-hidyatullah.vercel.app" + route;

    const response = await page.goto(origin + route, {
      waitUntil: "domcontentloaded",
    });

    if (response && response.status() >= 400) {
      throw new Error("Could not prerender " + route + " (HTTP " + response.status() + ")");
    }

    await page.waitForFunction(
      (locale, canonical) => {
        const main = document.querySelector("main");
        const canonicalLink = document.querySelector('link[rel="canonical"]');
        return Boolean(
          main &&
          main.innerText.trim().length > 80 &&
          document.documentElement.lang === locale &&
          canonicalLink &&
          canonicalLink.href === canonical &&
          document.title.trim().length > 8
        );
      },
      { timeout: 30000 },
      expectedLocale,
      expectedCanonical,
    );

    await page.evaluate(
      () => new Promise((resolveFrame) => requestAnimationFrame(() => requestAnimationFrame(resolveFrame))),
    );

    const html = await page.content();
    const outputPath =
      route === "/"
        ? resolve(outputRoot, "index.html")
        : resolve(outputRoot, route.slice(1), "index.html");

    await mkdir(dirname(outputPath), { recursive: true });
    await writeFile(outputPath, html, "utf8");

    completed += 1;
    console.log("Prerendered " + route + " (" + completed + "/" + routes.length + ")");
  }

  console.log("Successfully prerendered " + completed + " localized public routes.");
} catch (error) {
  console.error("Prerendering failed:", error);
  process.exitCode = 1;
} finally {
  if (browser) await browser.close();
  if (server) await new Promise((resolveClose, rejectClose) => {
    server.httpServer.close((error) => error ? rejectClose(error) : resolveClose());
  });
}
