/**
 * Self-test for all 46 checksum algorithms using official / published test vectors.
 * Run: npx tsx scripts/test-checksums.ts
 */
import type { ChecksumType } from "../src/types.js";
import { runChecksum } from "../src/validators/checksums.js";

const VALID: Array<[ChecksumType, string]> = [
  ["verhoeff", "234123412346"],
  ["verhoeff", "2345678901234565"],
  ["luhn", "79927398713"],
  ["mod11_cpf", "52998224725"],
  ["ar_cuit", "20123456786"],
  ["au_medicare", "2123456701"],
  ["au_tfn", "123456782"],
  ["be_national_number", "85073003328"],
  ["bg_egn", "7523169263"],
  ["br_cnh", "12345678900"],
  ["ch_ahv", "7569217076985"],
  ["cl_rut", "123456785"],
  ["cn_resident_id", "11010519491231002X"],
  ["cz_birth_number", "7103192745"],
  ["de_steuer_id", "11234567890"],
  ["ec_cedula", "1710034065"],
  ["ee_personal_code", "37605030299"],
  ["es_dni", "12345678Z"],
  ["es_dni", "X1234567L"],
  ["fi_hetu", "131052308T"],
  ["fi_hetu", "131052A308T"],
  ["fr_nir", "255081416802538"],
  ["gr_afm", "090000045"],
  ["hk_hkid", "A1234563"],
  ["hr_oib", "69435151530"],
  ["hu_tax_id", "8123456786"],
  ["ie_pps", "1234567T"],
  ["is_kennitala", "1201743399"],
  ["it_codice_fiscale", "RSSMRA85T10A562S"],
  ["jmbg", "0101006500006"],
  ["jp_my_number", "123456789018"],
  ["kz_iin", "900101300126"],
  ["mx_curp", "BADD110313HCMLNS06"],
  ["nl_bsn", "111222333"],
  ["no_fnr", "15076500565"],
  ["nz_ird", "49091850"],
  ["pl_dowod", "ABA300000"],
  ["pl_nip", "1234563218"],
  ["pl_pesel", "44051401359"],
  ["pt_nif", "123456789"],
  ["ro_cnp", "1800101221144"],
  ["ru_inn", "500100732259"],
  ["ru_snils", "11223344595"],
  ["sg_nric", "S1234567D"],
  ["sg_nric", "M1234567K"],
  ["th_national_id", "1101700230708"],
  ["tr_tckn", "10000000146"],
  ["tw_national_id", "A123456789"],
  ["ua_rnokpp", "1234567899"],
  ["uy_ci", "12345672"],
];

const INVALID: Array<[ChecksumType, string]> = [
  ["au_medicare", "2123456711"],
  ["au_tfn", "123456789"],
  ["br_cnh", "12345678901"],
  ["de_steuer_id", "12345678903"], // no repeated digit in first 10
  ["es_dni", "12345678A"],
  ["gr_afm", "090000044"],
  ["hu_tax_id", "8123456789"],
  ["kz_iin", "900101300123"],
  ["nl_bsn", "111222334"],
  ["nz_ird", "49091851"],
  ["pl_dowod", "ABA400000"],
  ["pl_nip", "1234563219"],
  ["pl_pesel", "44051401358"],
  ["cn_resident_id", "110105194912310021"],
  ["ru_inn", "500100732250"],
  ["ru_snils", "11223344590"],
  ["tr_tckn", "10000000147"],
  ["sg_nric", "S1234567A"],
  ["sg_nric", "M1234567A"],
  ["it_codice_fiscale", "RSSMRA85T10A562T"],
  ["cl_rut", "123456789"],
  ["hr_oib", "69435151531"],
  ["ua_rnokpp", "1234567890"],
];

let failed = 0;
for (const [type, value] of VALID) {
  if (!runChecksum(type, value)) {
    failed++;
    console.error(`FAIL (should be valid)   ${type}: ${value}`);
  }
}
for (const [type, value] of INVALID) {
  if (runChecksum(type, value)) {
    failed++;
    console.error(`FAIL (should be invalid) ${type}: ${value}`);
  }
}
console.log(`${VALID.length + INVALID.length - failed}/${VALID.length + INVALID.length} checksum tests passed`);
process.exit(failed ? 1 : 0);
