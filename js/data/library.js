/*
 * Environmental aspect library (generic starting text, construction sites).
 * Adapted from an EAIR Register Template (aspects, impacts, compliance obligations); project-specific
 * items removed. Legal pointers only name instruments listed in that template. No L/S defaults.
 * Browser global: EAIR_LIBRARY. Node: module.exports.
 */
var EAIR_LIBRARY = (function () {
  "use strict";

  function t(en, ms) { return { en: en, ms: ms }; }
  function refs() {
    var p = Array.prototype.slice.call(arguments);
    return { en: p.map(function (x) { return x.en; }).join("; "), ms: p.map(function (x) { return x.ms; }).join("; ") };
  }

  var CAT = {
    earth: t("Earthworks, erosion & drainage", "Kerja tanah, hakisan & saliran"),
    water: t("Water, effluent & slurry", "Air, efluen & buburan"),
    air: t("Air, dust & smoke", "Udara, habuk & asap"),
    noise: t("Noise & vibration", "Bunyi & getaran"),
    waste: t("Waste", "Buangan"),
    spill: t("Oil, chemicals & spills", "Minyak, bahan kimia & tumpahan"),
    public: t("Traffic & public", "Trafik & awam"),
    eco: t("Land, ecology & resources", "Tanah, ekologi & sumber"),
    good: t("Beneficial aspects", "Aspek bermanfaat")
  };

  var EQA = t("Environmental Quality Act 1974 (Act 127)", "Akta Kualiti Alam Sekeliling 1974 (Akta 127)");
  var EARTH_BL = t("Earthwork By-Law 1996", "Undang-Undang Kecil Kerja Tanah 1996");
  var SDBA = t("Street, Drainage and Building Act 1974", "Akta Jalan, Parit dan Bangunan 1974");
  var LGA = t("Local Government Act 1976", "Akta Kerajaan Tempatan 1976");
  var CLEAN_AIR = t("EQ (Clean Air) Regulations 2014", "Peraturan-Peraturan Kualiti Alam Sekeliling (Udara Bersih) 2014");
  var DIESEL = t("EQ (Control of Emission from Diesel Engines) Regulations 1996",
                 "Peraturan-Peraturan Kualiti Alam Sekeliling (Kawalan Pelepasan daripada Enjin Diesel) 1996");
  var BURN = t("EQ (Declared Activities) (Open Burning) Order 2003",
               "Perintah Kualiti Alam Sekeliling (Aktiviti Yang Ditetapkan) (Pembakaran Terbuka) 2003");
  var EFFLUENT = t("EQ (Industrial Effluent) Regulations 2009", "Peraturan-Peraturan Kualiti Alam Sekeliling (Efluen Perindustrian) 2009");
  var SEWAGE = t("EQ (Sewage) Regulations 2009", "Peraturan-Peraturan Kualiti Alam Sekeliling (Kumbahan) 2009");
  var SW = t("EQ (Scheduled Wastes) Regulations 2005", "Peraturan-Peraturan Kualiti Alam Sekeliling (Buangan Terjadual) 2005");
  var EIA = t("EQ (Prescribed Activities) (Environmental Impact Assessment) Order 2015, if the project is a prescribed activity",
              "Perintah Kualiti Alam Sekeliling (Aktiviti Yang Ditetapkan) (Penilaian Kesan Kepada Alam Sekeliling) 2015, jika projek ialah aktiviti yang ditetapkan");
  var PEST = t("Pesticides (Highly Toxic Pesticides) Regulations 1996", "Peraturan-Peraturan Racun Makhluk Perosak (Racun Makhluk Perosak Sangat Toksik) 1996");
  var NONE = t("", "");

  function e(id, cat, condition, impactType, description, aspect, impact, obligation, controls) {
    return { id: id, category: cat, condition: condition, impactType: impactType, description: description,
      aspect: aspect, impact: impact, obligation: obligation, controls: controls };
  }

  return [
    /* ---- Earthworks, erosion & drainage ---- */
    e("earth-erosion", CAT.earth, "N", "adverse",
      t("Earthworks, excavation and land clearing", "Kerja tanah, pengorekan dan pembersihan tapak"),
      t("Soil erosion / slope instability", "Hakisan tanah / ketidakstabilan cerun"),
      t("Soil erosion and sedimentation; siltation in watercourse", "Hakisan tanah dan pemendapan; kelodak dalam alur air"),
      refs(EQA, EARTH_BL, SDBA),
      t("Erosion and Sediment Control Plan (ESCP) and BMPs in place before clearing\nSilt fence, silt trap / sediment basin and check dams maintained\nCover or turf exposed slopes and stockpiles\nInspect ESC measures after every heavy rain\nClear only the area needed for the current stage",
        "Pelan Kawalan Hakisan dan Kelodak (ESCP) dan BMP disediakan sebelum pembersihan\nPagar kelodak, perangkap kelodak / kolam endapan dan empang semak diselenggara\nTutup atau tanam rumput pada cerun dan longgokan yang terdedah\nPeriksa langkah ESC selepas setiap hujan lebat\nBersihkan kawasan yang diperlukan untuk peringkat semasa sahaja")),
    e("earth-silt-runoff", CAT.earth, "N", "adverse",
      t("Site runoff during rain", "Air larian tapak semasa hujan"),
      t("Generation of silt / suspended solids in runoff", "Penjanaan kelodak / pepejal terampai dalam air larian"),
      t("Water pollution; siltation in watercourse", "Pencemaran air; kelodak dalam alur air"),
      refs(EQA, SDBA),
      t("Direct all site runoff through silt traps before discharge\nDesilt traps and drains on a fixed schedule\nKeep perimeter drains and outlets clear\nCheck discharge clarity after rain and record it",
        "Salurkan semua air larian tapak melalui perangkap kelodak sebelum dilepaskan\nKeluarkan kelodak dari perangkap dan longkang mengikut jadual tetap\nPastikan longkang perimeter dan saluran keluar tidak tersumbat\nSemak kejernihan air yang dilepaskan selepas hujan dan rekodkan")),
    e("earth-silt-trap-failure", CAT.earth, "E", "adverse",
      t("Heavy rain or flash flood at site", "Hujan lebat atau banjir kilat di tapak"),
      t("Silt trap overflow or burst; uncontrolled discharge of silty water", "Perangkap kelodak melimpah atau pecah; pelepasan air berkelodak tanpa kawalan"),
      t("Water pollution; siltation in watercourse; flooding of nearby areas", "Pencemaran air; kelodak dalam alur air; banjir di kawasan berhampiran"),
      refs(EQA, SDBA),
      t("Size silt traps for heavy rain and keep spare capacity\nStandby pump, sandbags and geotextile on site\nEmergency response steps for silt trap failure, briefed to the team\nInspect and repair traps after every storm",
        "Saiz perangkap kelodak mengikut hujan lebat dan simpan kapasiti lebihan\nPam siap sedia, beg pasir dan geotekstil di tapak\nLangkah tindak balas kecemasan bagi kegagalan perangkap kelodak, dimaklumkan kepada pasukan\nPeriksa dan baiki perangkap selepas setiap ribut")),
    e("earth-dewatering", CAT.earth, "N", "adverse",
      t("Dewatering of excavations", "Penyahairan pengorekan"),
      t("Discharge of silty groundwater", "Pelepasan air bawah tanah berkelodak"),
      t("Siltation in watercourse; water pollution", "Kelodak dalam alur air; pencemaran air"),
      refs(EQA, SDBA),
      t("Pump to a silt trap or sediment tank, never straight to the drain\nPlace pump intake so it doesn't draw up mud\nCheck discharge clarity and record it",
        "Pam ke perangkap kelodak atau tangki endapan, jangan terus ke longkang\nLetak saluran masuk pam supaya tidak menyedut lumpur\nSemak kejernihan air yang dilepaskan dan rekodkan")),

    /* ---- Water, effluent & slurry ---- */
    e("water-concrete-washout", CAT.water, "N", "adverse",
      t("Concreting; washing of mixer trucks, pumps and tools", "Kerja konkrit; mencuci lori pengadun, pam dan peralatan"),
      t("Generation of concrete slurry / washout water", "Penjanaan buburan konkrit / air cucian"),
      t("Water pollution; land contamination", "Pencemaran air; pencemaran tanah"),
      refs(EQA, EFFLUENT),
      t("Designated, lined washout pit away from drains\nNo washing into drains or open ground\nLet solids settle; reuse or dispose of settled water and solids properly\nOrder concrete to the quantity needed",
        "Lubang cucian khas yang berlapik, jauh dari longkang\nJangan cuci ke dalam longkang atau tanah terbuka\nBiarkan pepejal mendap; guna semula atau lupuskan air dan pepejal dengan betul\nPesan konkrit mengikut kuantiti yang diperlukan")),
    e("water-slurry", CAT.water, "N", "adverse",
      t("Bored piling, drilling or diaphragm wall works using slurry", "Kerja cerucuk gerek, penggerudian atau dinding diafragma menggunakan buburan"),
      t("Generation of slurry (bentonite / drilling mud)", "Penjanaan buburan (bentonit / lumpur gerudi)"),
      t("Water pollution; siltation in watercourse", "Pencemaran air; kelodak dalam alur air"),
      refs(EQA, EFFLUENT),
      t("Contain slurry in lined pits or tanks with freeboard\nUse a desander and recycle slurry where possible\nDispose of spent slurry through a licensed contractor\nInspect pits daily for leaks and overflow",
        "Tampung buburan dalam lubang atau tangki berlapik dengan ruang bebas\nGuna penyahpasir dan kitar semula buburan jika boleh\nLupuskan buburan terpakai melalui kontraktor berlesen\nPeriksa lubang setiap hari untuk kebocoran dan limpahan")),
    e("water-sewage", CAT.water, "N", "adverse",
      t("Site toilets, site office and workers' quarters", "Tandas tapak, pejabat tapak dan kuarters pekerja"),
      t("Sewage discharge", "Pelepasan kumbahan"),
      t("Water pollution", "Pencemaran air"),
      refs(EQA, SEWAGE),
      t("Portable toilets or septic tank serviced by a licensed contractor\nRegular desludging, with records\nNo discharge of sewage to drains",
        "Tandas mudah alih atau tangki septik diselenggara oleh kontraktor berlesen\nPengosongan enap cemar berkala, dengan rekod\nTiada pelepasan kumbahan ke longkang")),

    /* ---- Air, dust & smoke ---- */
    e("air-dust", CAT.air, "N", "adverse",
      t("Earthworks, haul roads and material handling", "Kerja tanah, jalan angkut dan pengendalian bahan"),
      t("Generation of dust", "Penjanaan habuk"),
      t("Air pollution; public nuisance / complaint", "Pencemaran udara; kacau ganggu / aduan awam"),
      refs(EQA, CLEAN_AIR),
      t("Water spraying of haul roads and work areas\nSite speed limit\nCover stockpiles and lorry loads\nHoarding along sensitive boundaries\nStop dusty work in strong wind",
        "Semburan air di jalan angkut dan kawasan kerja\nHad laju di tapak\nTutup longgokan dan muatan lori\nPapan dinding di sepanjang sempadan sensitif\nHentikan kerja berhabuk semasa angin kencang")),
    e("air-cement-dust", CAT.air, "N", "adverse",
      t("Cement and grout mixing; cutting and grinding of concrete", "Membancuh simen dan grout; memotong dan mengisar konkrit"),
      t("Generation of cement dust", "Penjanaan habuk simen"),
      t("Air pollution", "Pencemaran udara"),
      refs(EQA, CLEAN_AIR),
      t("Wet cutting or tools with dust extraction\nMix cement in a sheltered area\nStore cement bags under cover and away from drains",
        "Pemotongan basah atau alat dengan pengekstrakan habuk\nBancuh simen di kawasan terlindung\nSimpan beg simen di bawah bumbung dan jauh dari longkang")),
    e("air-black-smoke", CAT.air, "N", "adverse",
      t("Operation of diesel machinery, generators and vehicles", "Operasi jentera diesel, penjana dan kenderaan"),
      t("Generation of black smoke emission", "Penjanaan pelepasan asap hitam"),
      t("Air pollution; public nuisance / complaint", "Pencemaran udara; kacau ganggu / aduan awam"),
      refs(EQA, DIESEL),
      t("Planned maintenance of engines, with records\nNo unnecessary idling\nDaily visual check for black smoke; stop and repair smoky units",
        "Penyelenggaraan enjin terancang, dengan rekod\nTiada enjin hidup tanpa keperluan\nSemakan visual harian untuk asap hitam; hentikan dan baiki unit berasap")),
    e("air-open-burning", CAT.air, "N", "adverse",
      t("Disposal of vegetation, packaging and site waste", "Pelupusan tumbuhan, pembungkusan dan buangan tapak"),
      t("Open burning", "Pembakaran terbuka"),
      t("Air pollution; risk of fire", "Pencemaran udara; risiko kebakaran"),
      refs(EQA, BURN),
      t("Open burning prohibited on site, stated in site rules and induction\nRemove vegetation and waste through licensed contractors",
        "Pembakaran terbuka dilarang di tapak, dinyatakan dalam peraturan tapak dan induksi\nKeluarkan tumbuhan dan buangan melalui kontraktor berlesen")),
    e("air-welding-fume", CAT.air, "N", "adverse",
      t("Welding and hot cutting", "Kimpalan dan pemotongan panas"),
      t("Generation of welding fume", "Penjanaan wasap kimpalan"),
      t("Air pollution", "Pencemaran udara"),
      refs(EQA),
      t("Local exhaust or fume extraction in enclosed areas\nPrefabricate off site where possible",
        "Ekzos setempat atau pengekstrak wasap di kawasan tertutup\nPasang siap di luar tapak jika boleh")),

    /* ---- Noise & vibration ---- */
    e("noise-machinery", CAT.noise, "N", "adverse",
      t("Piling, breaking and machinery operation", "Kerja cerucuk, pemecahan dan operasi jentera"),
      t("Generation of noise", "Penjanaan bunyi bising"),
      t("Noise pollution; public nuisance / complaint", "Pencemaran bunyi; kacau ganggu / aduan awam"),
      refs(EQA, LGA),
      t("Noisy work only within permitted working hours\nTemporary noise barriers near sensitive receptors\nLow-noise methods and well-maintained equipment\nNotify neighbours before noisy work\nNoise monitoring where required",
        "Kerja bising hanya dalam waktu kerja yang dibenarkan\nPenghadang bunyi sementara berhampiran penerima sensitif\nKaedah kurang bising dan peralatan yang diselenggara baik\nMaklumkan jiran sebelum kerja bising\nPemantauan bunyi jika diperlukan")),
    e("noise-vibration", CAT.noise, "N", "adverse",
      t("Piling, compaction and demolition", "Kerja cerucuk, pemadatan dan perobohan"),
      t("Generation of vibration", "Penjanaan getaran"),
      t("Vibration nuisance; possible damage to nearby structures", "Kacau ganggu getaran; kemungkinan kerosakan kepada struktur berhampiran"),
      refs(LGA),
      t("Pre-condition survey of nearby buildings\nVibration monitoring with set limits\nChoose low-vibration methods near sensitive structures",
        "Tinjauan keadaan awal bangunan berhampiran\nPemantauan getaran dengan had yang ditetapkan\nPilih kaedah kurang getaran berhampiran struktur sensitif")),

    /* ---- Waste ---- */
    e("waste-construction", CAT.waste, "N", "adverse",
      t("General construction activities", "Aktiviti pembinaan am"),
      t("Generation of construction waste", "Penjanaan buangan pembinaan"),
      t("Accumulation of waste at site; poor housekeeping", "Pengumpulan buangan di tapak; kekemasan yang lemah"),
      refs(LGA),
      t("Segregate waste at source (timber, metal, concrete, general)\nApply 3R: reduce, reuse, recycle\nDispose of residual waste at an approved site through a licensed contractor\nKeep disposal records",
        "Asingkan buangan di punca (kayu, logam, konkrit, am)\nAmalkan 3R: kurangkan, guna semula, kitar semula\nLupuskan baki buangan di tapak yang diluluskan melalui kontraktor berlesen\nSimpan rekod pelupusan")),
    e("waste-scheduled", CAT.waste, "N", "adverse",
      t("Machinery maintenance; used oil, oily rags, filters and chemical containers", "Penyelenggaraan jentera; minyak terpakai, kain berminyak, penapis dan bekas bahan kimia"),
      t("Generation / disposal of scheduled waste", "Penjanaan / pelupusan buangan terjadual"),
      t("Land contamination; water and groundwater pollution", "Pencemaran tanah; pencemaran air dan air bawah tanah"),
      refs(EQA, SW),
      t("Designated scheduled waste store: roofed, bunded, labelled, locked\nKeep within the storage time and quantity limits in the regulations\nDispose of through licensed contractors, with transport and disposal records\nTrain the person handling scheduled waste",
        "Stor buangan terjadual khas: berbumbung, berbenteng, berlabel, berkunci\nPatuhi had masa dan kuantiti penyimpanan dalam peraturan\nLupuskan melalui kontraktor berlesen, dengan rekod pengangkutan dan pelupusan\nLatih orang yang mengendalikan buangan terjadual")),
    e("waste-domestic", CAT.waste, "N", "adverse",
      t("Site office, canteen and workers' quarters", "Pejabat tapak, kantin dan kuarters pekerja"),
      t("Generation / disposal of solid waste (food waste)", "Penjanaan / pelupusan sisa pepejal (sisa makanan)"),
      t("Accumulation of domestic waste at site; pests", "Pengumpulan sisa domestik di tapak; serangga perosak"),
      refs(LGA),
      t("Covered bins at eating and rest areas\nRegular collection by a licensed collector\nDaily housekeeping and pest control",
        "Tong bertutup di kawasan makan dan rehat\nPengutipan berkala oleh pengutip berlesen\nKekemasan harian dan kawalan serangga perosak")),
    e("waste-soil", CAT.waste, "N", "adverse",
      t("Excavation, trenching and piling", "Pengorekan, kerja parit dan cerucuk"),
      t("Generation / disposal of unwanted soil materials", "Penjanaan / pelupusan bahan tanah yang tidak diperlukan"),
      t("Soil erosion and sedimentation; dirtying of public road", "Hakisan tanah dan pemendapan; pengotoran jalan awam"),
      refs(EQA, EARTH_BL),
      t("Reuse surplus soil on site where suitable\nCover temporary stockpiles; keep them away from drains\nDispose of at an approved dumping site",
        "Guna semula tanah lebihan di tapak jika sesuai\nTutup longgokan sementara; jauhkan dari longkang\nLupuskan di tapak pembuangan yang diluluskan")),

    /* ---- Oil, chemicals & spills ---- */
    e("spill-oil", CAT.spill, "E", "adverse",
      t("Refuelling, fuel storage and machinery operation", "Pengisian minyak, penyimpanan bahan api dan operasi jentera"),
      t("Oil spillage / leakage from machinery, vehicles or fuel tanks", "Tumpahan / kebocoran minyak daripada jentera, kenderaan atau tangki bahan api"),
      t("Land contamination; groundwater pollution", "Pencemaran tanah; pencemaran air bawah tanah"),
      refs(EQA, SW),
      t("Fuel and oil stored in a bunded area (at least 110% of the largest container)\nRefuel in a designated area with drip trays\nSpill kit at fuel and maintenance areas; workers trained to use it\nTreat contaminated soil and absorbents as scheduled waste\nCheck machinery for leaks daily",
        "Bahan api dan minyak disimpan di kawasan berbenteng (sekurang-kurangnya 110% bekas terbesar)\nIsi minyak di kawasan khas dengan dulang titisan\nKit tumpahan di kawasan bahan api dan penyelenggaraan; pekerja dilatih menggunakannya\nUruskan tanah tercemar dan bahan penyerap sebagai buangan terjadual\nPeriksa kebocoran jentera setiap hari")),
    e("spill-chemical", CAT.spill, "AB", "adverse",
      t("Storage and use of chemicals, paints, curing compound and admixtures", "Penyimpanan dan penggunaan bahan kimia, cat, sebatian pengawetan dan bahan tambah"),
      t("Improper storage / potential spillage of chemicals", "Penyimpanan tidak betul / potensi tumpahan bahan kimia"),
      t("Land contamination; water pollution", "Pencemaran tanah; pencemaran air"),
      refs(EQA, SW),
      t("Chemical store: roofed, bunded, ventilated, labelled\nSafety data sheets available at the store\nKeep containers closed; return empty containers or dispose of as scheduled waste",
        "Stor bahan kimia: berbumbung, berbenteng, berpengudaraan, berlabel\nRisalah data keselamatan tersedia di stor\nPastikan bekas tertutup; pulangkan bekas kosong atau lupuskan sebagai buangan terjadual")),
    e("spill-fire", CAT.spill, "E", "adverse",
      t("Hot work, fuel and combustible material storage", "Kerja panas, penyimpanan bahan api dan bahan mudah terbakar"),
      t("Potential for fire", "Potensi kebakaran"),
      t("Air pollution; contaminated fire-fighting water", "Pencemaran udara; air pemadam kebakaran yang tercemar"),
      refs(EQA),
      t("Hot work permit and fire watch\nFire extinguishers at hot work and storage areas\nGood housekeeping; keep combustibles away from hot work\nEmergency response plan covers fire and run-off of fire-fighting water",
        "Permit kerja panas dan pengawas kebakaran\nAlat pemadam api di kawasan kerja panas dan penyimpanan\nKekemasan yang baik; jauhkan bahan mudah terbakar dari kerja panas\nPelan tindak balas kecemasan merangkumi kebakaran dan air larian pemadam api")),
    e("spill-pesticide", CAT.spill, "N", "adverse",
      t("Pest, termite and weed control at site", "Kawalan serangga perosak, anai-anai dan rumpai di tapak"),
      t("Use of pesticides / herbicides", "Penggunaan racun perosak / racun rumpai"),
      t("Land contamination; water pollution", "Pencemaran tanah; pencemaran air"),
      refs(PEST, EQA),
      t("Use a licensed pest control operator\nNo spraying near drains or watercourses, or before rain\nStore and dispose of containers as scheduled waste",
        "Guna pengendali kawalan perosak berlesen\nJangan sembur berhampiran longkang atau alur air, atau sebelum hujan\nSimpan dan lupuskan bekas sebagai buangan terjadual")),

    /* ---- Traffic & public ---- */
    e("public-road-dirtying", CAT.public, "N", "adverse",
      t("Vehicles and machinery leaving site", "Kenderaan dan jentera keluar dari tapak"),
      t("Dirtying of public road (mud, soil, spilled loads)", "Pengotoran jalan awam (lumpur, tanah, muatan tertumpah)"),
      t("Public nuisance / complaint; siltation of roadside drains", "Kacau ganggu / aduan awam; kelodak dalam longkang tepi jalan"),
      refs(LGA, SDBA),
      t("Wash trough or wheel wash at site exit\nCover lorry loads\nSweep or clean the public road when dirtied\nRecord complaints and actions taken",
        "Palung basuh atau basuhan roda di pintu keluar tapak\nTutup muatan lori\nSapu atau bersihkan jalan awam apabila kotor\nRekod aduan dan tindakan yang diambil")),
    e("public-traffic", CAT.public, "N", "adverse",
      t("Deliveries, disposal trips and works near roads", "Penghantaran, perjalanan pelupusan dan kerja berhampiran jalan"),
      t("Potential for traffic congestion", "Potensi kesesakan lalu lintas"),
      t("Traffic congestion; public nuisance / complaint", "Kesesakan lalu lintas; kacau ganggu / aduan awam"),
      refs(LGA),
      t("Traffic management plan approved where needed\nSchedule deliveries outside peak hours\nFlagmen and signs at site access",
        "Pelan pengurusan trafik diluluskan jika perlu\nJadualkan penghantaran di luar waktu puncak\nPemberi isyarat dan papan tanda di laluan masuk tapak")),

    /* ---- Land, ecology & resources ---- */
    e("eco-flora-fauna", CAT.eco, "N", "adverse",
      t("Site clearing and tree felling", "Pembersihan tapak dan penebangan pokok"),
      t("Disturbance to flora and fauna; change of land use", "Gangguan kepada flora dan fauna; perubahan guna tanah"),
      t("Disturbance to ecosystem; loss of aesthetic value", "Gangguan kepada ekosistem; kehilangan nilai estetik"),
      refs(EQA, EIA),
      t("Clear only the approved area; mark boundaries before work\nKeep buffer vegetation along rivers and boundaries\nReport wildlife found on site to the relevant authority",
        "Bersihkan kawasan yang diluluskan sahaja; tandakan sempadan sebelum kerja\nKekalkan tumbuhan penampan di sepanjang sungai dan sempadan\nLaporkan hidupan liar yang ditemui di tapak kepada pihak berkuasa berkaitan")),
    e("eco-resources", CAT.eco, "N", "adverse",
      t("Use of water, electricity and fuel at site", "Penggunaan air, elektrik dan bahan api di tapak"),
      t("Consumption of resources", "Penggunaan sumber"),
      t("Depletion of resources", "Pengurangan sumber"),
      NONE,
      t("Monitor monthly water, electricity and fuel use\nRepair leaks promptly\nSwitch off idle machinery, lights and air-conditioning",
        "Pantau penggunaan air, elektrik dan bahan api bulanan\nBaiki kebocoran dengan segera\nMatikan jentera, lampu dan penghawa dingin yang tidak digunakan")),

    /* ---- Beneficial aspects ---- */
    e("good-recycle", CAT.good, "N", "beneficial",
      t("Reuse and recycling of timber, steel and concrete", "Guna semula dan kitar semula kayu, keluli dan konkrit"),
      t("Recycling of waste; use of recycled materials", "Kitar semula buangan; penggunaan bahan kitar semula"),
      t("Waste reduction; less landfill dependency; lower disposal cost", "Pengurangan buangan; kurang bergantung pada tapak pelupusan; kos pelupusan lebih rendah"),
      NONE,
      t("Segregation bins at work areas\nRecord quantities reused and recycled\nWork with licensed recyclers",
        "Tong pengasingan di kawasan kerja\nRekod kuantiti yang diguna semula dan dikitar semula\nBekerjasama dengan pengitar semula berlesen")),
    e("good-water", CAT.good, "N", "beneficial",
      t("Rainwater harvesting and water recycling (e.g. wash trough)", "Penuaian air hujan dan kitar semula air (cth. palung basuh)"),
      t("Optimised use of water", "Penggunaan air yang optimum"),
      t("Conservation of water resources; lower operating cost", "Pemuliharaan sumber air; kos operasi lebih rendah"),
      NONE,
      t("Rainwater tank for washing and dust suppression\nRecycle settled water from wash trough",
        "Tangki air hujan untuk mencuci dan mengawal habuk\nKitar semula air yang telah mendap dari palung basuh")),
    e("good-energy", CAT.good, "N", "beneficial",
      t("Use of energy-efficient equipment and renewable energy", "Penggunaan peralatan cekap tenaga dan tenaga boleh baharu"),
      t("Optimised consumption of energy (e.g. solar lighting, motion sensors)", "Penggunaan tenaga yang optimum (cth. lampu solar, penderia gerakan)"),
      t("Conservation of resources; reduced emissions", "Pemuliharaan sumber; pelepasan dikurangkan"),
      NONE,
      t("Solar or LED site lighting with timers or motion sensors\nFuel-efficient machinery and good transport planning",
        "Lampu tapak solar atau LED dengan pemasa atau penderia gerakan\nJentera jimat bahan api dan perancangan pengangkutan yang baik"))
  ];
}());

if (typeof module !== "undefined" && module.exports) { module.exports = EAIR_LIBRARY; }
