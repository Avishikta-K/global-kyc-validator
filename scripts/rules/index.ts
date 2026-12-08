import type { KycDocumentRule } from "../../src/types.js";
import { AFRICA_RULES } from "./africa.js";
import { AMERICAS_RULES } from "./americas.js";
import { ASIA_RULES } from "./asia.js";
import { EUROPE_RULES } from "./europe.js";
import { OCEANIA_RULES } from "./oceania.js";

export { INHERITED_DOCUMENTS, PASSPORT_ONLY } from "./inherit.js";

const SOURCES = { AFRICA_RULES, AMERICAS_RULES, ASIA_RULES, EUROPE_RULES, OCEANIA_RULES };

export const COUNTRY_SPECIFIC_RULES: Record<string, KycDocumentRule[]> = {};

for (const [source, rules] of Object.entries(SOURCES)) {
  for (const [iso2, docs] of Object.entries(rules)) {
    if (COUNTRY_SPECIFIC_RULES[iso2]) {
      throw new Error(`Duplicate rules for ${iso2} (found again in ${source})`);
    }
    COUNTRY_SPECIFIC_RULES[iso2] = docs;
  }
}

