import puppeteer from "puppeteer";
import { preview } from "vite";
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { destinations, tours } from "../src/data.js";

const origin = "http://127.0.0.1:4173";
const outputRoot = resolve(process.cwd(), "dist");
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
const routes = [
  ...new Set([
    ...fixedRoutes,
    ...tours.map((tour) => "/tours/" + tour.id),
    ...destinations.map((destination) => "/destinations/" + destination.slug),
  ]),
];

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
    const response = await page.goto(origin + route, {
      waitUntil: "domcontentloaded",
    });

    if (response && response.status() >= 400) {
      throw new Error("Could not prerender " + route + " (HTTP " + response.status() + ")");
    }

    await page.waitForFunction(
      () => {
        const main = document.querySelector("main");
        const canonical = document.querySelector('link[rel="canonical"]');
        return Boolean(
          main &&
          main.innerText.trim().length > 80 &&
          canonical &&
          document.title.includes("Afghanistan")
        );
      },
      { timeout: 20000 },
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

  console.log("Successfully prerendered " + completed + " public routes.");
} catch (error) {
  console.error("Prerendering failed:", error);
  process.exitCode = 1;
} finally {
  if (browser) await browser.close();
  if (server) await new Promise((resolveClose, rejectClose) => {
    server.httpServer.close((error) => error ? rejectClose(error) : resolveClose());
  });
}
