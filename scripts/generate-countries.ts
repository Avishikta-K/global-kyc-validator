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
