/**
 * Territories / dependencies whose residents use (some or all of) another
 * country's identity documents. At generation time the parent's documents are
 * appended after the territory's own documents (deduplicated by id).
 */
export const INHERITED_DOCUMENTS: Record<string, string> = {
  // Finland
  AX: "FI",
  // France (overseas departments, collectivities and territories)
  BL: "FR",
  GF: "FR",
  GP: "FR",
  MF: "FR",
  MQ: "FR",
  NC: "FR",
  PF: "FR",
  PM: "FR",
  RE: "FR",
  TF: "FR",
  WF: "FR",
  YT: "FR",
  // Norway
  BV: "NO",
  SJ: "NO",
  // Denmark
  FO: "DK",
  GL: "DK",
  // Netherlands (Caribbean Netherlands / BES islands)
  BQ: "NL",
  // Australia (external territories)
  CC: "AU",
  CX: "AU",
  HM: "AU",
  NF: "AU",
  // United States (territories)
  AS: "US",
  GU: "US",
  MP: "US",
  PR: "US",
  UM: "US",
  VI: "US",
  // United Kingdom (Crown dependency using the UK National Insurance system)
  IM: "GB",
  // Morocco (administers most of Western Sahara)
  EH: "MA",
};

/** Territories with no permanent population: only the universal passport applies. */
export const PASSPORT_ONLY: string[] = ["AQ", "GS"];

