import puppeteer from "puppeteer";
import chromium from "@sparticuz/chromium";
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

  const launchOptions = process.env.VERCEL
    ? {
        executablePath: await chromium.executablePath(),
        args: chromium.args,
        headless: "shell",
      }
    : {
        headless: true,
        args: [
          "--no-sandbox",
          "--disable-setuid-sandbox",
          "--disable-dev-shm-usage",
        ],
      };

  browser = await puppeteer.launch(launchOptions);

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 1000 });
  page.setDefaultNavigationTimeout(30000);
  page.setDefaultTimeout(30000);

  let completed = 0;
  await page.goto(origin + "/", { waitUntil: "domcontentloaded" });

  for (const route of routes) {
    const language = route.split("/").filter(Boolean)[0];
    const selectedLanguage = languages.includes(language) ? language : "en";
    const expectedLocale = localeCodes[selectedLanguage];
    const expectedCanonical = "https://afghanistan-hidyatullah.vercel.app" + route;

    if (route !== "/") {
      await page.evaluate((nextRoute, isEnglish) => {
        document.documentElement.dataset.translationStatus = isEnglish ? "complete" : "navigating";
        history.pushState({}, "", nextRoute);
        window.dispatchEvent(new PopStateEvent("popstate"));
      }, route, selectedLanguage === "en");
    }

    try {
      await page.waitForFunction(
        (locale, canonical) => {
          const main = document.querySelector("main");
          const canonicalLink = document.querySelector('link[rel="canonical"]');
          return Boolean(
            main &&
            main.innerText.trim().length > 0 &&
            document.documentElement.lang === locale &&
            canonicalLink &&
            canonicalLink.href === canonical &&
            document.title.trim().length > 0
          );
        },
        { timeout: 30000 },
        expectedLocale,
        expectedCanonical,
      );
    } catch (error) {
      const state = await page.evaluate(() => ({
        title: document.title,
        lang: document.documentElement.lang,
        canonical: document.querySelector('link[rel="canonical"]')?.href || null,
        mainTextLength: document.querySelector("main")?.innerText?.trim().length || 0,
        translationStatus: document.documentElement.dataset.translationStatus || "missing",
      }));
      throw new Error("Could not prepare " + route + ": " + JSON.stringify(state) + ". " + error.message);
    }

    // Give visible-text translation a short head start without making the build
    // depend on every third-party translation request completing successfully.
    await new Promise((resolveDelay) => setTimeout(resolveDelay, 500));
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
    const translationStatus = await page.evaluate(() => document.documentElement.dataset.translationStatus || "unknown");
    if (translationStatus === "partial") console.warn("Some text could not be translated for " + route + "; check the translation service.");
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
