import fs from "node:fs";
import path from "node:path";
import { buildDataset } from "./build-dataset.js";
import { verifyDataset } from "./verify-rules.js";

const dataset = buildDataset();

const problems = verifyDataset(dataset);
if (problems.length > 0) {
  console.error(`KYC rule verification failed with ${problems.length} problem(s):`);
  for (const p of problems) console.error(`  - ${p}`);
  process.exit(1);
}

const outPath = path.resolve("src/data/kyc-rules.json");
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, JSON.stringify(dataset, null, 2), "utf-8");
console.log(`Generated ${dataset.length} countries with KYC rules at ${outPath}`);

// Also generate COUNTRIES.md so all 250 countries and 1,057 document rules are
// browsable on GitHub and indexed by search engines & AI assistants.
let totalDocs = 0;
let checksumDocs = 0;
const lines: string[] = [
  "# Supported Countries & KYC Documents (All 250 ISO 3166-1 Countries)",
  "",
  "Complete directory of every country, territory, identity document, regex rule ID, category, and official checksum validator included in [`global-kyc-validator`](./README.md).",
  "",
  "- **Live Interactive Validator & Search:** https://avishikta-k.github.io/global-kyc-validator/",
  "- **npm Package:** https://www.npmjs.com/package/global-kyc-validator",
  "",
  "| Country | ISO Codes | Calling Codes | Region | Supported KYC Documents (`id` · category · checksum) |",
  "| --- | --- | --- | --- | --- |",
];

for (const c of dataset) {
  totalDocs += c.documents.length;
  const docSummary = c.documents
    .map((d) => {
      const hasCs = d.checksum && d.checksum !== "none" && d.id !== "passport";
      if (hasCs) checksumDocs++;
      const csBadge = d.checksum && d.checksum !== "none" ? ` · **${d.checksum}**` : "";
      return `${d.name} (\`${d.id}\` · ${d.category}${csBadge})`;
    })
    .join("<br/>");
  const isoDisplay = [
    `\`${c.iso2}\``,
    `\`${c.iso3}\``,
    ...(c.altCodes?.map((a) => `\`${a}\``) ?? []),
  ].join(" / ");
  const dialDisplay = c.dialCodes.join(", ");
  lines.push(
    `| ${c.flag} **${c.name}** | ${isoDisplay} | ${dialDisplay} | ${c.region} | ${docSummary} |`
  );
}

lines.splice(
  6,
  0,
  `Total coverage: **${dataset.length} ISO countries/territories**, **${totalDocs.toLocaleString()} document rules**, **${checksumDocs} country-specific checksum-verified rules** (+ 250 ICAO passport rules).`,
  ""
);

const countriesMdPath = path.resolve("COUNTRIES.md");
fs.writeFileSync(countriesMdPath, `${lines.join("\n")}\n`, "utf-8");
console.log(`Generated ${countriesMdPath}`);
