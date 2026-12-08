import type { ChecksumType } from "../types.js";

/* -------------------------------------------------------------------------- */
/*                                   Helpers                                  */
/* -------------------------------------------------------------------------- */

const toDigits = (s: string): number[] => s.split("").map(Number);

const isDigits = (s: string, len?: number): boolean =>
  len === undefined ? /^[0-9]+$/.test(s) : new RegExp(`^[0-9]{${len}}$`).test(s);

/** Weighted sum of digits. `weights` is aligned to the start of `digits`. */
const weightedSum = (digits: number[], weights: number[]): number => {
  let sum = 0;
  for (let i = 0; i < weights.length; i++) {
    sum += (digits[i] ?? 0) * (weights[i] ?? 0);
  }
  return sum;
};

/** Modulo on big numeric strings (safe for any length). */
const modString = (numStr: string, mod: number): number => {
  let r = 0;
  for (const ch of numStr) r = (r * 10 + Number(ch)) % mod;
  return r;
};

/* -------------------------------------------------------------------------- */
/*                              Generic algorithms                            */
/* -------------------------------------------------------------------------- */

const D_TABLE = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 2, 3, 4, 0, 6, 7, 8, 9, 5],
  [2, 3, 4, 0, 1, 7, 8, 9, 5, 6],
  [3, 4, 0, 1, 2, 8, 9, 5, 6, 7],
  [4, 0, 1, 2, 3, 9, 5, 6, 7, 8],
  [5, 9, 8, 7, 6, 0, 4, 3, 2, 1],
  [6, 5, 9, 8, 7, 1, 0, 4, 3, 2],
  [7, 6, 5, 9, 8, 2, 1, 0, 4, 3],
  [8, 7, 6, 5, 9, 3, 2, 1, 0, 4],
  [9, 8, 7, 6, 5, 4, 3, 2, 1, 0],
];

const P_TABLE = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 5, 7, 6, 2, 8, 3, 0, 9, 4],
  [5, 8, 0, 3, 7, 9, 6, 1, 4, 2],
  [8, 9, 1, 6, 0, 4, 3, 5, 2, 7],
  [9, 4, 5, 3, 1, 2, 6, 8, 7, 0],
  [4, 2, 8, 6, 5, 7, 3, 9, 0, 1],
  [2, 7, 9, 3, 8, 0, 6, 4, 1, 5],
  [7, 0, 4, 6, 9, 1, 3, 2, 5, 8],
];

export function verifyVerhoeff(numStr: string): boolean {
  const digits = numStr.replace(/\D/g, "");
  if (!digits) return false;
  let c = 0;
  const reversed = digits.split("").reverse().map(Number);
  for (let i = 0; i < reversed.length; i++) {
    const row = D_TABLE[c];
    const pRow = P_TABLE[i % 8];
    const digit = reversed[i];
    if (!row || !pRow || digit === undefined) return false;
    const pVal = pRow[digit];
    if (pVal === undefined) return false;
    const nextC = row[pVal];
    if (nextC === undefined) return false;
    c = nextC;
  }
  return c === 0;
}

export function verifyLuhn(numStr: string): boolean {
  const digits = numStr.replace(/\D/g, "");
  if (digits.length < 2) return false;
  let sum = 0;
  let shouldDouble = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let d = Number(digits[i]);
    if (shouldDouble) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
    shouldDouble = !shouldDouble;
  }
  return sum % 10 === 0;
}

export function verifyBrazilianCpf(cpf: string): boolean {
  const digits = cpf.replace(/\D/g, "");
  if (digits.length !== 11 || /^(\d)\1{10}$/.test(digits)) return false;

  const calcDigit = (sliceLen: number) => {
    let sum = 0;
    for (let i = 0; i < sliceLen; i++) {
      sum += Number(digits[i]) * (sliceLen + 1 - i);
    }
    const rem = (sum * 10) % 11;
    return rem === 10 ? 0 : rem;
  };

  return calcDigit(9) === Number(digits[9]) && calcDigit(10) === Number(digits[10]);
}

/* -------------------------------------------------------------------------- */
/*                         Country-specific algorithms                        */
/* -------------------------------------------------------------------------- */

/** Argentina CUIT / CUIL (11 digits, mod 11). */
export function verifyArgentinaCuit(v: string): boolean {
  if (!isDigits(v, 11)) return false;
  const d = toDigits(v);
  const r = 11 - (weightedSum(d, [5, 4, 3, 2, 7, 6, 5, 4, 3, 2]) % 11);
  const check = r === 11 ? 0 : r === 10 ? 9 : r;
  return check === d[10];
}

/** Belgium National Register Number (11 digits, mod 97, handles post-2000 births). */
export function verifyBelgiumNationalNumber(v: string): boolean {
  if (!isDigits(v, 11)) return false;
  const base = v.slice(0, 9);
  const check = Number(v.slice(9));
  return 97 - modString(base, 97) === check || 97 - modString(`2${base}`, 97) === check;
}

/** Bulgaria EGN (10 digits). */
export function verifyBulgariaEgn(v: string): boolean {
  if (!isDigits(v, 10)) return false;
  const d = toDigits(v);
  const r = weightedSum(d, [2, 4, 8, 5, 10, 9, 7, 3, 6]) % 11;
  return (r === 10 ? 0 : r) === d[9];
}

/** Switzerland AHV / AVS number (13 digits, EAN-13, prefix 756). */
export function verifySwissAhv(v: string): boolean {
  if (!/^756[0-9]{10}$/.test(v)) return false;
  const d = toDigits(v);
  const sum = weightedSum(d, [1, 3, 1, 3, 1, 3, 1, 3, 1, 3, 1, 3]);
  return (10 - (sum % 10)) % 10 === d[12];
}

/** Chile RUT / RUN (body digits + check digit 0-9 or K). */
export function verifyChileRut(v: string): boolean {
  if (!/^[0-9]{7,8}[0-9K]$/.test(v)) return false;
  const body = v.slice(0, -1);
  const dv = v.slice(-1);
  let sum = 0;
  let mul = 2;
  for (let i = body.length - 1; i >= 0; i--) {
    sum += Number(body[i]) * mul;
    mul = mul === 7 ? 2 : mul + 1;
  }
  const r = 11 - (sum % 11);
  const expected = r === 11 ? "0" : r === 10 ? "K" : String(r);
  return expected === dv;
}

/** China Resident Identity Card (18 chars, ISO 7064 MOD 11-2). */
export function verifyChinaResidentId(v: string): boolean {
  if (!/^[0-9]{17}[0-9X]$/.test(v)) return false;
  const d = toDigits(v.slice(0, 17));
  const sum = weightedSum(d, [7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2]);
  return "10X98765432"[sum % 11] === v[17];
}

/** Czech / Slovak birth number (rodné číslo). 9-digit (pre-1954) numbers have no check digit. */
export function verifyCzechBirthNumber(v: string): boolean {
  if (isDigits(v, 9)) return true;
  if (!isDigits(v, 10)) return false;
  if (Number(v) % 11 === 0) return true;
  // Legacy exception: first 9 digits mod 11 == 10 and check digit is 0
  return Number(v.slice(0, 9)) % 11 === 10 && v[9] === "0";
}

/** Ecuador cédula (10 digits, mod 10). */
export function verifyEcuadorCedula(v: string): boolean {
  if (!isDigits(v, 10)) return false;
  const province = Number(v.slice(0, 2));
  if (!((province >= 1 && province <= 24) || province === 30)) return false;
  if (Number(v[2]) >= 6) return false;
  const d = toDigits(v);
  let sum = 0;
  for (let i = 0; i < 9; i++) {
    let p = (d[i] ?? 0) * (i % 2 === 0 ? 2 : 1);
    if (p > 9) p -= 9;
    sum += p;
  }
  return (10 - (sum % 10)) % 10 === d[9];
}

/** Estonia isikukood / Lithuania asmens kodas (11 digits, two-stage mod 11). */
export function verifyEstonianPersonalCode(v: string): boolean {
  if (!isDigits(v, 11)) return false;
  const d = toDigits(v);
  let r = weightedSum(d, [1, 2, 3, 4, 5, 6, 7, 8, 9, 1]) % 11;
  if (r === 10) {
    r = weightedSum(d, [3, 4, 5, 6, 7, 8, 9, 1, 2, 3]) % 11;
    if (r === 10) r = 0;
  }
  return r === d[10];
}

/** Spain DNI (8 digits + letter) and NIE (X/Y/Z + 7 digits + letter). */
export function verifySpainDni(v: string): boolean {
  const m = /^([XYZ]?)([0-9]{7,8})([A-Z])$/.exec(v);
  if (!m) return false;
  const [, prefix = "", num = "", letter] = m;
  if (prefix && num.length !== 7) return false;
  if (!prefix && num.length !== 8) return false;
  const full = (prefix ? String("XYZ".indexOf(prefix)) : "") + num;
  return "TRWAGMYFPDXBNJZSQVHLCKE"[Number(full) % 23] === letter;
}

/** Finland henkilötunnus (DDMMYY[sign]NNNC). Accepts values with the "-" sign stripped. */
export function verifyFinnishHetu(v: string): boolean {
  const m = /^([0-9]{6})[+A-FU-Y]?([0-9]{3})([0-9A-Y])$/.exec(v);
  if (!m) return false;
  const [, date = "", serial = "", check] = m;
  return "0123456789ABCDEFHJKLMNPRSTUVWXY"[Number(date + serial) % 31] === check;
}

/** France NIR / numéro de sécurité sociale (13 digits + 2-digit key; Corsica 2A/2B supported). */
export function verifyFrenchNir(v: string): boolean {
  if (!/^[12378][0-9]{4}(?:[0-9]{2}|2A|2B)[0-9]{6}[0-9]{2}$/.test(v)) return false;
  const body = v.slice(0, 13).replace("2A", "19").replace("2B", "18");
  const key = Number(v.slice(13));
  return 97 - modString(body, 97) === key;
}

/** Hong Kong Identity Card (1-2 letters + 6 digits + check digit 0-9/A). */
export function verifyHongKongId(v: string): boolean {
  const m = /^([A-Z]{1,2})([0-9]{6})([0-9A])$/.exec(v);
  if (!m) return false;
  const [, letters = "", digits = "", check] = m;
  const charVal = (c: string) => c.charCodeAt(0) - 55; // A=10 … Z=35
  const vals = [
    ...(letters.length === 1 ? [36] : []),
    ...letters.split("").map(charVal),
    ...toDigits(digits),
  ];
  const sum = weightedSum(vals, [9, 8, 7, 6, 5, 4, 3, 2]);
  const r = 11 - (sum % 11);
  const expected = r === 11 ? "0" : r === 10 ? "A" : String(r);
  return expected === check;
}

/** Croatia OIB (11 digits, ISO 7064 MOD 11,10). */
export function verifyCroatiaOib(v: string): boolean {
  if (!isDigits(v, 11)) return false;
  let a = 10;
  for (let i = 0; i < 10; i++) {
    a = (a + Number(v[i])) % 10;
    if (a === 0) a = 10;
    a = (a * 2) % 11;
  }
  const check = 11 - a === 10 ? 0 : 11 - a;
  return check === Number(v[10]);
}

/** Ireland PPS number (7 digits + check letter + optional second letter). */
export function verifyIrelandPps(v: string): boolean {
  const m = /^([0-9]{7})([A-W])([A-IW]?)$/.exec(v);
  if (!m) return false;
  const [, digits = "", check, extra = ""] = m;
  let sum = weightedSum(toDigits(digits), [8, 7, 6, 5, 4, 3, 2]);
  if (extra) sum += (extra === "W" ? 0 : extra.charCodeAt(0) - 64) * 9;
  return "WABCDEFGHIJKLMNOPQRSTUV"[sum % 23] === check;
}

/** Iceland kennitala (10 digits). */
export function verifyIcelandKennitala(v: string): boolean {
  if (!isDigits(v, 10)) return false;
  const d = toDigits(v);
  const r = 11 - (weightedSum(d, [3, 2, 7, 6, 5, 4, 3, 2]) % 11);
  const check = r === 11 ? 0 : r;
  if (check === 10) return false;
  return check === d[8];
}

const CF_ODD: Record<string, number> = {
  "0": 1, "1": 0, "2": 5, "3": 7, "4": 9, "5": 13, "6": 15, "7": 17, "8": 19, "9": 21,
  A: 1, B: 0, C: 5, D: 7, E: 9, F: 13, G: 15, H: 17, I: 19, J: 21, K: 2, L: 4, M: 18,
  N: 20, O: 11, P: 3, Q: 6, R: 8, S: 12, T: 14, U: 16, V: 10, W: 22, X: 25, Y: 24, Z: 23,
};

/** Italy Codice Fiscale (16 chars, supports omocodia substitutions). */
export function verifyItalianCodiceFiscale(v: string): boolean {
  if (!/^[A-Z]{6}[0-9LMNPQRSTUV]{2}[A-EHLMPR-T][0-9LMNPQRSTUV]{2}[A-Z][0-9LMNPQRSTUV]{3}[A-Z]$/.test(v)) {
    return false;
  }
  let sum = 0;
  for (let i = 0; i < 15; i++) {
    const c = v[i] ?? "";
    if (i % 2 === 0) {
      sum += CF_ODD[c] ?? 0;
    } else {
      sum += /[0-9]/.test(c) ? Number(c) : c.charCodeAt(0) - 65;
    }
  }
  return String.fromCharCode(65 + (sum % 26)) === v[15];
}

/** Former-Yugoslavia JMBG / EMŠO (13 digits) — RS, BA, ME, MK, SI, (HR legacy), XK. */
export function verifyJmbg(v: string): boolean {
  if (!isDigits(v, 13)) return false;
  const d = toDigits(v);
  let m = 11 - (weightedSum(d, [7, 6, 5, 4, 3, 2, 7, 6, 5, 4, 3, 2]) % 11);
  if (m > 9) m = 0;
  return m === d[12];
}

/** Japan Individual Number / My Number (12 digits). */
export function verifyJapanMyNumber(v: string): boolean {
  if (!isDigits(v, 12)) return false;
  const d = toDigits(v);
  let sum = 0;
  for (let n = 1; n <= 11; n++) {
    const p = d[11 - n] ?? 0;
    const q = n <= 6 ? n + 1 : n - 5;
    sum += p * q;
  }
  const r = sum % 11;
  return (r <= 1 ? 0 : 11 - r) === d[11];
}

/** Mexico CURP (18 chars). */
export function verifyMexicoCurp(v: string): boolean {
  if (!/^[A-Z][AEIOUX][A-Z]{2}[0-9]{6}[HMX][A-Z]{5}[0-9A-Z][0-9]$/.test(v)) return false;
  const dict = "0123456789ABCDEFGHIJKLMNÑOPQRSTUVWXYZ";
  let sum = 0;
  for (let i = 0; i < 17; i++) sum += dict.indexOf(v[i] ?? "") * (18 - i);
  return (10 - (sum % 10)) % 10 === Number(v[17]);
}

/** Netherlands BSN (9 digits, "11-proef"). */
export function verifyNetherlandsBsn(v: string): boolean {
  if (!/^[0-9]{8,9}$/.test(v)) return false;
  const d = toDigits(v.padStart(9, "0"));
  const sum = weightedSum(d, [9, 8, 7, 6, 5, 4, 3, 2, -1]);
  return sum !== 0 && sum % 11 === 0;
}

/** Norway fødselsnummer / D-nummer (11 digits, two mod 11 check digits). */
export function verifyNorwayFnr(v: string): boolean {
  if (!isDigits(v, 11)) return false;
  const d = toDigits(v);
  const calc = (weights: number[]) => {
    const r = 11 - (weightedSum(d, weights) % 11);
    return r === 11 ? 0 : r;
  };
  const k1 = calc([3, 7, 6, 1, 8, 9, 4, 5, 2]);
  if (k1 === 10 || k1 !== d[9]) return false;
  const k2 = calc([5, 4, 3, 2, 7, 6, 5, 4, 3, 2]);
  return k2 !== 10 && k2 === d[10];
}

/** Poland PESEL (11 digits). */
export function verifyPolandPesel(v: string): boolean {
  if (!isDigits(v, 11)) return false;
  const d = toDigits(v);
  const sum = weightedSum(d, [1, 3, 7, 9, 1, 3, 7, 9, 1, 3]);
  return (10 - (sum % 10)) % 10 === d[10];
}

/** Portugal NIF (9 digits, mod 11). */
export function verifyPortugalNif(v: string): boolean {
  if (!isDigits(v, 9)) return false;
  const d = toDigits(v);
  const r = weightedSum(d, [9, 8, 7, 6, 5, 4, 3, 2]) % 11;
  return (r < 2 ? 0 : 11 - r) === d[8];
}

/** Romania CNP (13 digits). */
export function verifyRomaniaCnp(v: string): boolean {
  if (!isDigits(v, 13)) return false;
  const d = toDigits(v);
  const r = weightedSum(d, [2, 7, 9, 1, 4, 6, 3, 5, 8, 2, 7, 9]) % 11;
  return (r === 10 ? 1 : r) === d[12];
}

/** Singapore NRIC / FIN. S/T/F/G prefixes are fully verified; M-series FINs are format-checked only. */
export function verifySingaporeNric(v: string): boolean {
  const m = /^([STFGM])([0-9]{7})([A-Z])$/.exec(v);
  if (!m) return false;
  const [, prefix = "", digits = "", check] = m;
  if (prefix === "M") return true;
  let sum = weightedSum(toDigits(digits), [2, 7, 6, 5, 4, 3, 2]);
  if (prefix === "T" || prefix === "G") sum += 4;
  const table = prefix === "S" || prefix === "T" ? "JZIHGFEDCBA" : "XWUTRQPNMLK";
  return table[sum % 11] === check;
}

/** Thailand national ID (13 digits, mod 11). */
export function verifyThaiNationalId(v: string): boolean {
  if (!isDigits(v, 13)) return false;
  const d = toDigits(v);
  const sum = weightedSum(d, [13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2]);
  return (11 - (sum % 11)) % 10 === d[12];
}

/** Türkiye T.C. Kimlik No (11 digits). */
export function verifyTurkeyTckn(v: string): boolean {
  if (!/^[1-9][0-9]{10}$/.test(v)) return false;
  const d = toDigits(v);
  const odd = (d[0] ?? 0) + (d[2] ?? 0) + (d[4] ?? 0) + (d[6] ?? 0) + (d[8] ?? 0);
  const even = (d[1] ?? 0) + (d[3] ?? 0) + (d[5] ?? 0) + (d[7] ?? 0);
  const d10 = (((odd * 7 - even) % 10) + 10) % 10;
  if (d10 !== d[9]) return false;
  const d11 = d.slice(0, 10).reduce((a, b) => a + b, 0) % 10;
  return d11 === d[10];
}

const TW_LETTERS: Record<string, number> = {
  A: 10, B: 11, C: 12, D: 13, E: 14, F: 15, G: 16, H: 17, I: 34, J: 18, K: 19, L: 20, M: 21,
  N: 22, O: 35, P: 23, Q: 24, R: 25, S: 26, T: 27, U: 28, V: 29, W: 32, X: 30, Y: 31, Z: 33,
};

/** Taiwan National ID / new-format ARC (letter + 9 digits). */
export function verifyTaiwanNationalId(v: string): boolean {
  if (!/^[A-Z][12890][0-9]{8}$/.test(v)) return false;
  const lv = TW_LETTERS[v[0] ?? ""];
  if (lv === undefined) return false;
  const d = toDigits(v.slice(1));
  const sum =
    Math.floor(lv / 10) + (lv % 10) * 9 + weightedSum(d, [8, 7, 6, 5, 4, 3, 2, 1, 1]);
  return sum % 10 === 0;
}

/** Uruguay Cédula de Identidad (6-7 digits + check digit). */
export function verifyUruguayCi(v: string): boolean {
  if (!/^[0-9]{7,8}$/.test(v)) return false;
  const padded = v.padStart(8, "0");
  const d = toDigits(padded);
  const sum = weightedSum(d, [2, 9, 8, 7, 6, 3, 4]);
  return (10 - (sum % 10)) % 10 === d[7];
}

/* -------------------------------------------------------------------------- */
/*                                 Dispatcher                                 */
/* -------------------------------------------------------------------------- */

const CHECKSUMS: Record<Exclude<ChecksumType, "none">, (v: string) => boolean> = {
  verhoeff: verifyVerhoeff,
  luhn: verifyLuhn,
  mod11_cpf: verifyBrazilianCpf,
  icao_mrz: (v) => /^[A-Z0-9]{6,9}$/.test(v.replace(/[\s-]/g, "").toUpperCase()),
  ar_cuit: verifyArgentinaCuit,
  be_national_number: verifyBelgiumNationalNumber,
  bg_egn: verifyBulgariaEgn,
  ch_ahv: verifySwissAhv,
  cl_rut: verifyChileRut,
  cn_resident_id: verifyChinaResidentId,
  cz_birth_number: verifyCzechBirthNumber,
  ec_cedula: verifyEcuadorCedula,
  ee_personal_code: verifyEstonianPersonalCode,
  es_dni: verifySpainDni,
  fi_hetu: verifyFinnishHetu,
  fr_nir: verifyFrenchNir,
  hk_hkid: verifyHongKongId,
  hr_oib: verifyCroatiaOib,
  ie_pps: verifyIrelandPps,
  is_kennitala: verifyIcelandKennitala,
  it_codice_fiscale: verifyItalianCodiceFiscale,
  jmbg: verifyJmbg,
  jp_my_number: verifyJapanMyNumber,
  mx_curp: verifyMexicoCurp,
  nl_bsn: verifyNetherlandsBsn,
  no_fnr: verifyNorwayFnr,
  pl_pesel: verifyPolandPesel,
  pt_nif: verifyPortugalNif,
  ro_cnp: verifyRomaniaCnp,
  sg_nric: verifySingaporeNric,
  th_national_id: verifyThaiNationalId,
  tr_tckn: verifyTurkeyTckn,
  tw_national_id: verifyTaiwanNationalId,
  uy_ci: verifyUruguayCi,
};

export function runChecksum(type: ChecksumType | undefined, value: string): boolean {
  if (!type || type === "none") return true;
  const fn = CHECKSUMS[type];
  return fn ? fn(value) : true;
}
