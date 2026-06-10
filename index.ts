import path from "path";
import fs from "fs";
import lighthouse, { type Flags, type Result } from "lighthouse";
import * as chromeLauncher from "chrome-launcher";
import type { Config, Scores } from "./types";
import config from "./config.json" with { type: "json" };

class LighthouseRunner {
  dateString: string;
  pages: Config["pages"];
  runs: number;
  chrome: chromeLauncher.LaunchedChrome | null;
  scores: Scores;

  constructor({ runs, baseUrl, pages }: typeof config) {
    this.dateString = new Date()
      .toISOString()
      .replace(/:/g, "-")
      .replace(/T/, "-")
      .replace(/\..+/, "");
    this.runs = runs;
    this.pages = Object.entries(pages).reduce(
      (prev, [key, value]) => {
        return { ...prev, [key]: `${baseUrl}${value}` };
      },
      {} as Config["pages"],
    );
    this.scores = Object.keys(this.pages).reduce((prev, key) => {
      return {
        ...prev,
        [key]: {
          performance: [],
          seo: [],
          lcp: [],
          cls: [],
          tbtMs: [],
          fcpMs: [],
          mainthreadWorkMs: [],
          bootupTimeMs: [],
          totalPageWeight: [],
          speedIndexMs: [],
        },
      };
    }, {} as Scores);
  }

  async startChrome() {
    this.chrome = await chromeLauncher.launch({
      // headless seems to affect results negatively
      // chromeFlags: ["--headless"],
      // contains a chrome user profile with consent pre-accepted
      userDataDir: path.resolve(".chrome-lighthouse-profile"),
    });
    // ensure chrome is running before proceeding
    await new Promise((resolve) => setTimeout(resolve, 1500));
  }

  stopChrome() {
    if (!this.chrome) return;
    this.chrome.kill();
    this.chrome = null;
  }

  createDirectory(directory: string) {
    if (!fs.existsSync(directory)) {
      fs.mkdirSync(directory, { recursive: true });
    }
  }

  async runLighthouse(url: string) {
    if (!this.chrome) throw new Error("Chrome is not running");

    const options = {
      logLevel: "info",
      output: "html",
      onlyCategories: ["performance", "seo"],
      port: this.chrome.port,
      disableStorageReset: true,
    } satisfies Flags;

    const result = await lighthouse(url, options);
    if (!result) throw new Error("Lighthouse did not return a result");

    return result;
  }

  async getReport(url: string) {
    await this.startChrome();
    const run = await this.runLighthouse(url);
    this.stopChrome();

    return run;
  }

  writeReport(report: string | string[], filename: string) {
    fs.writeFileSync(filename, typeof report === "string" ? report : report[0]);
  }

  updateScores(lhr: Result, pageType: keyof Config["pages"]) {
    this.scores[pageType].performance.push(
      lhr.categories.performance.score || 0,
    );
    this.scores[pageType].seo.push(lhr.categories.seo.score || 0);
    this.scores[pageType].lcp.push(
      lhr.audits["largest-contentful-paint"].numericValue || 0,
    );
    this.scores[pageType].cls.push(
      lhr.audits["cumulative-layout-shift"].numericValue || 0,
    );
    this.scores[pageType].tbtMs.push(
      lhr.audits["total-blocking-time"].numericValue || 0,
    );
    this.scores[pageType].fcpMs.push(
      lhr.audits["first-contentful-paint"].numericValue || 0,
    );
    this.scores[pageType].mainthreadWorkMs.push(
      lhr.audits["mainthread-work-breakdown"].numericValue || 0,
    );
    this.scores[pageType].bootupTimeMs.push(
      lhr.audits["bootup-time"].numericValue || 0,
    );
    this.scores[pageType].totalPageWeight.push(
      lhr.audits["total-byte-weight"].numericValue || 0,
    );
    this.scores[pageType].speedIndexMs.push(
      lhr.audits["speed-index"].numericValue || 0,
    );
  }

  writeScores(filename: string) {
    fs.writeFileSync(filename, JSON.stringify(this.scores));
  }

  async start() {
    const dir = `runs/${this.dateString}`;
    for (const [key, value] of Object.entries(this.pages)) {
      for (let i = 0; i < this.runs; i++) {
        const { report, lhr } = await this.getReport(value);

        this.createDirectory(`${dir}/${key}`);
        this.writeReport(report, `${dir}/${key}/run-${i + 1}.html`);

        this.updateScores(lhr, key as keyof Config["pages"]);
      }
    }

    this.writeScores(`${dir}/scores.json`);
  }
}

const runner = new LighthouseRunner(config);
await runner.start();
