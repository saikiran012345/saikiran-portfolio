// Prints the /resume page to PDF with the installed Chrome or Edge.
// The dev server must be running (npm run dev). Run with: npm run resume:pdf
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import path from "node:path";
import { root } from "./env.mjs";

const browsers = [
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
];
const browser = browsers.find((b) => existsSync(b));
if (!browser) {
  console.error("No Chrome or Edge found. Open http://localhost:3000/resume and use Print > Save as PDF instead.");
  process.exit(1);
}

const url = process.env.RESUME_URL || "http://localhost:3000/resume";
const out = path.join(root, "public", "resume.pdf");
mkdirSync(path.dirname(out), { recursive: true });

execFileSync(browser, [
  "--headless=new",
  "--disable-gpu",
  "--no-pdf-header-footer",
  `--print-to-pdf=${out}`,
  url,
], { stdio: "inherit" });

console.log(`Saved ${out}`);

const copyTo = process.argv[2];
if (copyTo) {
  copyFileSync(out, copyTo);
  console.log(`Copied to ${copyTo}`);
}
