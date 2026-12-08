/*
 * EAIR evaluation data: Likelihood A-E x Severity 1-5, recorded as a code such as "C3".
 * The category of each of the 25 cells is a literal lookup copied from the template's Evaluation Guide
 * (it is not a score threshold: E1 is Medium while D1 is Low, A5 is Medium, B5 is High).
 * Colours follow the template: Low 92D050, Medium FFFF00, High FFC000, Very High FF0000.
 * Browser global: EAIR_MATRIX. Node: module.exports.
 */
var EAIR_MATRIX = (function () {
  "use strict";

  function t(en, ms) { return { en: en, ms: ms }; }

  var likelihood = [
    { value: "E", label: t("Almost certain", "Hampir pasti"),
      description: t("Expected to happen on this project, or has happened 3 times or more in a year",
                     "Dijangka berlaku dalam projek ini, atau telah berlaku 3 kali atau lebih dalam setahun") },
    { value: "D", label: t("Likely", "Mungkin berlaku"),
      description: t("Has happened a few times on this or similar projects",
                     "Telah berlaku beberapa kali dalam projek ini atau projek yang serupa") },
    { value: "C", label: t("Possible", "Boleh berlaku"),
      description: t("Has happened once before within the company", "Pernah berlaku sekali dalam syarikat") },
    { value: "B", label: t("Unlikely", "Tidak mungkin"),
      description: t("Has happened elsewhere in the construction industry", "Pernah berlaku di tempat lain dalam industri pembinaan") },
    { value: "A", label: t("Rare", "Jarang"),
      description: t("Only in exceptional circumstances; not known in the industry",
                     "Hanya dalam keadaan luar biasa; tidak diketahui berlaku dalam industri") }
  ];

  var severity = [
    { value: 5, label: t("Severe", "Teruk"),
      description: t("Widespread or long-term damage; prosecution / stop-work order by authority; major public complaint",
                     "Kerosakan meluas atau jangka panjang; pendakwaan / arahan henti kerja oleh pihak berkuasa; aduan awam yang besar") },
    { value: 4, label: t("Major", "Besar"),
      description: t("Damage beyond site boundary needing major clean-up; notice from authority; repeated complaints",
                     "Kerosakan di luar sempadan tapak yang memerlukan pembersihan besar; notis daripada pihak berkuasa; aduan berulang") },
    { value: 3, label: t("Moderate", "Sederhana"),
      description: t("Release beyond work area but contained on site; single public complaint",
                     "Pelepasan di luar kawasan kerja tetapi terkawal dalam tapak; satu aduan awam") },
    { value: 2, label: t("Minor", "Kecil"),
      description: t("Small release within work area, cleaned up immediately", "Pelepasan kecil dalam kawasan kerja, dibersihkan serta-merta") },
    { value: 1, label: t("Insignificant", "Tidak ketara"),
      description: t("No measurable effect on the environment", "Tiada kesan yang boleh diukur terhadap alam sekitar") }
  ];

  // Rows E..A, columns 1..5, exactly as in the template's risk matrix.
  var grid = {
    E: ["medium", "high", "high", "veryHigh", "veryHigh"],
    D: ["low", "medium", "high", "high", "veryHigh"],
    C: ["low", "low", "medium", "high", "high"],
    B: ["low", "low", "low", "medium", "high"],
    A: ["low", "low", "low", "low", "medium"]
  };

  var categories = [
    { key: "low", label: t("Low", "Rendah"), fill: "92D050" },
    { key: "medium", label: t("Medium", "Sederhana"), fill: "FFFF00" },
    { key: "high", label: t("High", "Tinggi"), fill: "FFC000" },
    { key: "veryHigh", label: t("Very High", "Sangat Tinggi"), fill: "FF0000" }
  ];

  var conditions = [
    { value: "N", label: t("Normal", "Normal") },
    { value: "AB", label: t("Abnormal (start-up, shutdown, maintenance)", "Tidak normal (mula, henti, penyelenggaraan)") },
    { value: "E", label: t("Emergency (spill, fire, flood, silt trap failure)", "Kecemasan (tumpahan, kebakaran, banjir, kegagalan perangkap kelodak)") }
  ];

  var significance = [
    t("Risk category is Medium, High or Very High.", "Kategori risiko Sederhana, Tinggi atau Sangat Tinggi."),
    t("The aspect is governed by a compliance obligation (law, permit, authority approval, client requirement), whatever the risk category.",
      "Aspek tertakluk kepada obligasi pematuhan (undang-undang, permit, kelulusan pihak berkuasa, keperluan klien), walau apa pun kategori risikonya."),
    t("There is a valid complaint or concern from neighbours, the public or the authority.",
      "Terdapat aduan atau kebimbangan yang sah daripada jiran, orang awam atau pihak berkuasa.")
  ];

  var source = t(
    "Evaluation method from the EAIR Register Template (REV 00). Legal basis: Environmental Quality Act 1974 (Act 127) as amended by Act A1712 (in force 7 July 2024) and its regulations.",
    "Kaedah penilaian daripada Templat Daftar EAIR (REV 00). Asas undang-undang: Akta Kualiti Alam Sekeliling 1974 (Akta 127) sebagaimana dipinda oleh Akta A1712 (berkuat kuasa 7 Julai 2024) dan peraturan-peraturannya.");

  return { likelihood: likelihood, severity: severity, grid: grid, categories: categories,
    conditions: conditions, significance: significance, source: source };
}());

if (typeof module !== "undefined" && module.exports) { module.exports = EAIR_MATRIX; }
