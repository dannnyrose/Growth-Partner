const fs = require("fs");
const path = require("path");

const required = [
  "index.html",
  "css/styles.css",
  "css/themes/cinematic.css",
  "css/themes/editorial.css",
  "css/themes/creator.css",
  "css/themes/minimal.css",
  "js/app.js",
  "js/theme.js",
  "variants/index.html",
  "data/content.js",
  "favicon.svg",
  "og.jpg",
];

const missing = required.filter((file) => !fs.existsSync(path.join(__dirname, "..", file)));

if (missing.length) {
  console.error("Missing required files:\n" + missing.map((file) => " - " + file).join("\n"));
  process.exit(1);
}

const content = fs.readFileSync(path.join(__dirname, "..", "data/content.js"), "utf8");
if (!content.includes("window.SITE_CONTENT")) {
  console.error("data/content.js must define window.SITE_CONTENT");
  process.exit(1);
}

if (!content.includes("featuredGroups")) {
  console.error("data/content.js must define featuredGroups");
  process.exit(1);
}

if (!content.includes("testimonials")) {
  console.error("data/content.js must define testimonials");
  process.exit(1);
}

if (!content.includes("heroReel")) {
  console.error("data/content.js must define heroReel");
  process.exit(1);
}

console.log("Static site check passed.");
