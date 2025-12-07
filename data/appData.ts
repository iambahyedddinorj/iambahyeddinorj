
import { BrandData, ApplianceCategory } from "../types";

export const APPLIANCE_LABELS: Record<ApplianceCategory, string> = {
  'AC': 'Klima',
  'FRIDGE': 'Buzdolabı',
  'WASHING_MACHINE': 'Çamaşır Makinesi',
  'DISHWASHER': 'Bulaşık Makinesi',
  'BOILER': 'Kombi',
  'OVEN': 'Fırın',
  'TV': 'Televizyon'
};

export const APPLIANCE_TYPES: Record<ApplianceCategory, string[]> = {
  'AC': [
    // SPLIT GRUBU (AYRI)
    "Split Klima (İç Ünite)",
    "Split Klima (Dış Ünite)",
    
    // VRF GRUBU (AYRI)
    "VRF / VRV Sistem (İç Ünite)",
    "VRF / VRV Sistem (Dış Ünite)",
    
    // DİĞERLERİ (TEK)
    "Multi Split (Dış Ünite)",
    "Salon Tipi Klima (48.000 BTU)",
    "Kaset Tipi Klima (Ticari)",
    "Kanal / Gizli Tavan Tipi",
    "Yer / Tavan Tipi",
    "Chiller / Isı Pompası Grubu",
    "Mobil / Portatif Klima",
    "Pencere Tipi Klima",
    "Rooftop (Paket) Klima"
  ],
  'FRIDGE': [
    "No-Frost Kombi Tipi (Alttan Donduruculu)",
    "No-Frost Çift Kapılı (Üstten Donduruculu)",
    "Gardrop Tipi (Side by Side)",
    "Ankastre Buzdolabı",
    "Statik Buzdolabı (Low Frost)",
    "Büro Tipi (Mini)",
    "Derin Dondurucu (Sandık/Yatay)",
    "Derin Dondurucu (Çekmeceli/Dikey)",
    "Endüstriyel Dolap / Şarküteri"
  ],
  'WASHING_MACHINE': [
    "Solo Çamaşır Makinesi (5-12 kg)",
    "Ankastre Çamaşır Makinesi",
    "Kurutmalı Çamaşır Makinesi",
    "Üstten Yüklemeli Makine",
    "Sanayi Tipi Yıkama",
    "Kurutma Makinesi (Isı Pompalı)",
    "Kurutma Makinesi (Yoğuşmalı)"
  ],
  'DISHWASHER': [
    "Solo Bulaşık Makinesi (2-3-4-5 Programlı)",
    "Tam Ankastre Makine",
    "Yarı Ankastre Makine",
    "Tezgah Üstü Mini",
    "Sanayi Tipi (Giyotin/Set Altı)"
  ],
  'BOILER': [
    "Tam Yoğuşmalı Kombi",
    "Yarı Yoğuşmalı Kombi",
    "Konvansiyonel (Hermetik) Kombi",
    "Bacalı Kombi (Eski Tip)",
    "Elektrikli Kombi",
    "Merkezi Sistem Kazan (Duvar Tipi)",
    "Merkezi Sistem Kazan (Yer Tipi)"
  ],
  'OVEN': [
    "Ankastre Fırın",
    "Solo Fırın (Kuzine)",
    "Mikrodalga Fırın",
    "Ankastre Mikrodalga",
    "Mini/Midi Fırın",
    "Set Üstü Ocak (Gazlı)",
    "Set Üstü Ocak (İndüksiyon/Vitroseramik)",
    "Davavlumbaz / Aspiratör"
  ],
  'TV': [
    "LED TV / UHD 4K",
    "OLED / QLED TV",
    "Mini LED TV",
    "Smart TV (Android/WebOS/Tizen)",
    "LCD TV (Eski Nesil)",
    "Plazma TV",
    "Projeksiyon Cihazı"
  ]
};

export const BRAND_DATA: Record<ApplianceCategory, BrandData[]> = {
  'AC': [
    { 
      name: "Sigma", 
      models: [
        "Comfort Serisi (SGM-INVDHD - En Yaygın)",
        "Plus Serisi (SGM-INVDME)",
        "Exclusive Serisi (SGM-INVDMS)",
        "Pro X Serisi (SGM-INVDPROX)",
        "SGM HP PROX VRF Dış Ünite (26 HP / 160-260 HP)",
        "SGM Mini VRF Dış Ünite (100/120/140/160 - Yandan Atışlı)",
        "Salon Tipi (SGM48 - Sütun)"
      ] 
    },
    { 
      name: "Daikin", 
      models: [
        "VRV 5 S-Series (R32 - Mini VRV)",
        "VRV IV S-Series (Kompakt Mini VRV)",
        "VRV A-Series (Standart Dış Ünite)",
        "VRV X-Series (Yüksek Verimli)",
        "Sensira (FTXF Serisi - En Çok Satılan)", 
        "Shira Plus (FTXM Serisi)", 
        "Perfera (CTXM / FTXM)",
        "Comfora (FTXP)", 
        "Ururu Sarara (FTXZ)",
        "Emura (Tasarım)",
        "Sky Air Ticari (RZAG / RZASG)"
      ] 
    },
    { 
      name: "Mitsubishi Electric", 
      models: [
        "City Multi Y Serisi (PUMY - Mini VRF)",
        "City Multi S Serisi (Standart VRF)",
        "Hare (MSZ-HR Serisi - Giriş Seviyesi)", 
        "Enviro (MSZ-AP Serisi - Standart)", 
        "Legendera (MSZ-LN - Premium)", 
        "Kirigamine Zen (MSZ-EF - Tasarım)", 
        "Mr. Slim Ticari Seri"
      ] 
    },
    { 
      name: "Mitsubishi Heavy", 
      models: [
        "KXZ2 VRF Dış Ünite (Standart)",
        "KXZ Lite / Micro KXZ (Mini VRF 4-5-6 HP)",
        "Premium Serisi (SRK-ZS)", 
        "Diamond Serisi (SRK-ZSX)", 
        "Trend Serisi (SRK-ZSP)"
      ] 
    },
    { 
      name: "Arçelik", 
      models: [
        "MRS 5 VRF Sistemleri (Siyah Kasa / Yüksek Verim)",
        "MRS 4 VRF Sistemleri (Standart)",
        "Multi Ace Mini VRF (4/5/6/8/10/12 HP)",
        "Ekolojik 12325 (R32 Inverter)", 
        "Ekolojik 18325 / 24325", 
        "Ultra H Serisi (Hijyen)", 
        "Mirror Prosmart (Siyah Cam / Wifi)", 
        "Prosmart Inverter (Beyaz)",
        "Salon Tipi 48.000 (7400 Serisi)"
      ] 
    },
    { 
      name: "Vestel", 
      models: [
        "V5 / V6 VRF Sistemleri",
        "Flora Doğa Inverter (En Çok Satılan)", 
        "Vega Plus Inverter", 
        "Nova Inverter (Gri Renk)", 
        "Bio Plus / Nature Plus (Eski Seri)", 
        "V-Plasma Serisi",
        "Salon Tipi (ST 48000)"
      ] 
    },
    { 
      name: "Eco Therma",
      models: [
        "Split Inverter Duvar Tipi",
        "Salon Tipi 48000",
        "VRF Sistemleri",
        "Kaset Tipi",
        "Eco Panel"
      ]
    },
    { 
      name: "Fuji Therma",
      models: [
        "FTX Inverter Serisi",
        "Salon Tipi",
        "VRF Dış Ünite",
        "Multi Split",
        "Kanal Tipi"
      ]
    },
    { 
      name: "Gree", 
      models: [
        "GMV6 VRF Sistemleri (Yapay Zeka)",
        "GMV5 Mini VRF (Side Discharge)",
        "U-Match Ticari Seri",
        "Fairy Inverter (En Popüler)", 
        "Aphro Inverter", 
        "Pular Inverter", 
        "U-Crown / Amber (Premium)"
      ] 
    },
    { 
      name: "Samsung", 
      models: [
        "DVM S2 (Yapay Zeka Destekli VRF)",
        "DVM S Eco (Mini VRF)",
        "WindFree Premium (Rüzgarsız)", 
        "WindFree Avant / Comfort", 
        "AR35 (Giriş Seviyesi)", 
        "360 Kaset (Yuvarlak)"
      ] 
    },
    { 
      name: "LG", 
      models: [
        "Multi V 5 (VRF - Dual Sensing)",
        "Multi V S (Mini VRF)",
        "Dualcool (S3-W12JA)", 
        "Dualcool S (Wifi)",
        "Artcool (Siyah/Ayna)", 
        "Titan (Büyük Kapasite)"
      ] 
    },
    { 
      name: "Beko", 
      models: [
        "VRF Sistemleri (Arçelik MRS Altyapısı)",
        "Ekolojik 31225 (R32)", 
        "Ekolojik 41205", 
        "ProSmart Inverter", 
        "Salon Tipi"
      ] 
    },
    { 
      name: "Baymak", 
      models: [
        "Midea Üretimi VRF Sistemleri",
        "Elegant Prime (En Popüler)", 
        "Elegant Plus", 
        "Versa Inverter", 
        "Luna Inverter",
        "Salon Tipi 48 FS"
      ] 
    },
    { 
      name: "Demirdöküm", 
      models: [
        "Kion Inverter (R32 - En Çok Satılan)", 
        "A5 / A5 Performans", 
        "A410 / A460 (Eski Gazlı)", 
        "A450 Salon Tipi"
      ] 
    },
    { 
      name: "Bosch", 
      models: [
        "Climate 5000 VRF (Midea Altyapısı)",
        "Climate 3000i (En Yaygın)", 
        "Climate 5000i", 
        "Climate 2000"
      ] 
    },
    { 
      name: "Airfel", 
      models: [
        "Airfel VRF (Daikin Altyapısı)",
        "LTXN Serisi (R32 Inverter)", 
        "LTXM Serisi", 
        "Dayrelax Inverter", 
        "Green / Silver Serisi (Eski)"
      ] 
    },
    { 
      name: "Toshiba", 
      models: [
        "SMMS-u VRF (Triple Rotary)",
        "MiNi-SMMS (Kompakt VRF)",
        "Seiya (Sessiz Seri)", 
        "Shorai Edge", 
        "Haori (Kumaş Kaplı)", 
        "Daiseikai 9"
      ] 
    },
    { 
      name: "Midea", 
      models: [
        "V8 VRF Sistemleri (HyperLink)",
        "V6 Mini VRF",
        "Xtreme Save (En Yaygın)", 
        "Prime Serisi", 
        "All Easy Pro", 
        "Breezeless"
      ] 
    },
    { 
      name: "Viessmann", 
      models: [
        "Vitoclima 333-S VRF",
        "Vitoclima 200-S (En Yaygın)", 
        "Vitoclima 100-S", 
        "Vitoclima 300-S"
      ] 
    },
    { 
      name: "E.C.A", 
      models: [
        "Spylos (En Yaygın)", 
        "Syplos Inverter", 
        "Niobe Blue", 
        "Ecotech"
      ] 
    },
    { 
      name: "Fujitsu / General", 
      models: [
        "Airstage V-IV VRF",
        "Airstage J-IV (Mini VRF)",
        "ASYG Serisi (Duvar Tipi)",
        "Ashg Serisi"
      ] 
    },
    { 
      name: "Panasonic", 
      models: [
        "ECOi EX VRF (ME2 Serisi)",
        "Mini ECOi (LE Serisi)",
        "Etherea (Nanoe-X)", 
        "TZ Compact"
      ] 
    },
    { 
      name: "Hitachi", 
      models: [
        "Set Free Sigma VRF",
        "Set Free Mini VRF",
        "Air Exchanger",
        "Dodai 2 (Giriş Seviyesi)",
        "Shirokuma (Premium)"
      ] 
    },
    { 
      name: "Haier", 
      models: [
        "MRV 5 VRF Sistemi",
        "MRV S (Mini VRF)",
        "Tundra Plus",
        "Flexis Inverter",
        "Pearl Serisi"
      ] 
    },
    { 
      name: "Trane", 
      models: [
        "TVR LX Gen 3 (VRF)",
        "AquaStream Chiller",
        "Rooftop Paket Klima",
        "Ticari Split Sistemler"
      ] 
    },
    { 
      name: "York", 
      models: [
        "YDC VRF Sistemleri", 
        "Sierra", 
        "Tibet",
        "YCAE Chiller"
      ] 
    },
    { 
      name: "Carrier", 
      models: [
        "XPower Gold", 
        "XPower Fresh", 
        "Toshiba Altyapılı VRF",
        "AquaSnap Chiller"
      ] 
    },
    { 
      name: "Alarko", 
      models: ["Flair Inverter", "Carrier X-Power Serisi"] 
    },
    {
      name: "Altus",
      models: ["ALK 1240 (R32 Inverter)", "ALK 1840", "ALK 1210 / 1220 (Eski)"]
    },
    {
      name: "Regal",
      models: ["R32 Inverter Serisi", "RAC Serisi"]
    },
    {
      name: "Daylux",
      models: ["DTXN Inverter", "Salon Tipi"]
    },
    {
      name: "Rubenis",
      models: ["RBA Serisi", "RBS Eski Seri", "Salon Tipi"]
    },
    {
      name: "Diamond Electric",
      models: ["Inverter Serisi", "On/Off Eski Seri"]
    },
    {
      name: "Sharp",
      models: ["AY-X Serisi", "AH Serisi (Eski R22)"]
    },
    {
      name: "Sanyo",
      models: ["SAP Serisi", "Eco-i VRF (Eski)"]
    },
    {
      name: "General Electric",
      models: ["GES Serisi", "Pencere Tipi"]
    },
    {
      name: "Lennox",
      models: ["Baltic Rooftop", "Landmark", "Split Sistemler"]
    }
  ],
  'BOILER': [
    { 
      name: "Demirdöküm", 
      models: [
        "Atromix (Tam Yoğuşmalı)", 
        "Nitromix P24 / P28 (Premix Yoğuşmalı)", 
        "Ademix (Kompakt Yoğuşmalı)", 
        "Vintomix (Retro Tasarım)",
        "Atron / Atron Condens",
        "Nepto (Hermetik - Eski)", 
        "Nitron / Nitron Plus",
        "Aden (Efsane Kasa)", 
        "Tayros / Kalisto / Millennium (Eski Seri)",
        "Maxicondense Duvar Tipi Kazan"
      ] 
    },
    { 
      name: "Vaillant", 
      models: [
        "EcoTEC Plus VUW (Premium Yoğuşmalı)", 
        "EcoTEC Pro (Standart Yoğuşmalı)", 
        "EcoTEC Intro / Pure (Kompakt)", 
        "EcoTEC Exclusive (Green iQ)",
        "AtmoTEC / TurboTEC Pro/Plus (Konvansiyonel)",
        "EcoVIT (Yer Tipi Kazan)"
      ] 
    },
    { 
      name: "Baymak", 
      models: [
        "Lunatec (Hidrojen Uyumlu)", 
        "Duotec Compact / Duotec", 
        "Lambert LPY / Attivo (Fiyat/Perf)", 
        "Dolce Vita Felice",
        "Luna 3 Avant / Luna 5 (Eski)", 
        "Eco 4 / Star Bridge",
        "Baxi Luna / Main 24fi / Falke (Eski Seri)",
        "Lectus Duvar Tipi Kazan"
      ] 
    },
    { 
      name: "E.C.A", 
      models: [
        "Proteus Premix (Tam Yoğuşmalı)", 
        "Confeo Premix / Calora Premix", 
        "Citius Premix",
        "Proteus Plus Blue (Hermetik)", 
        "Confeo Plus / Fortius (Eski)", 
        "Scot / Whiteplus (Eski)",
        "Felis Duvar Tipi Kazan"
      ] 
    },
    { 
      name: "Viessmann", 
      models: [
        "Vitodens 050-W (Kompakt)", 
        "Vitodens 100-W (Dokunmatik)", 
        "Vitodens 111-W (Boylerli)", 
        "Vitodens 200-W (Kaskad)",
        "Vitopend 100-W / 111 (Hermetik - Eski)",
        "Vitocrossal (Yer Tipi)"
      ] 
    },
    { 
      name: "Bosch", 
      models: [
        "Condens 1200 W", 
        "Condens 2200i W / 2300i W", 
        "Condens 2500 W / 7000i W",
        "Class 6000 W (Konvansiyonel)", 
        "Classic / Comfort / Eurosmart (Eski)"
      ] 
    },
    { 
      name: "Buderus", 
      models: [
        "Logamax Plus GB012 / GB022 / GB062",
        "Logamax Plus GB072 / GB122i / GB172i",
        "Logamax U072 / U042 / U052",
        "Logano (Yer Tipi Kazan)"
      ] 
    },
    { 
      name: "Immergas", 
      models: ["Victrix Tera", "Victrix Maior", "Victrix Exa", "Eolo Star (Hermetik)", "Nike Star"] 
    },
    { 
      name: "Termodinamik", 
      models: ["Ecos Termo", "Taurus", "Pegasus", "JSQ Şofben", "Elektrikli Kombi"] 
    },
    { 
      name: "Sanica", 
      models: ["Java", "Kral", "Atmosferik (Eski)"] 
    },
    { 
      name: "Protherm", 
      models: [
        "Leopar (Eski Tip)", 
        "Lynx (Yoğuşmalı)", 
        "Gepard / Panther (Hermetik)", 
        "Puma (Kompakt)",
        "Sercel (Bacalı)", 
        "Ray (Elektrikli Kombi)"
      ] 
    },
    { 
      name: "Ariston", 
      models: [
        "Alteas One Net (Siyah Cam)", 
        "Genus One / Clas One", 
        "Cares Premium / Cares S",
        "Egis / Matis / Uno (Eski Seri)",
        "Microgenus"
      ] 
    },
    { 
      name: "Warmhaus", 
      models: ["Minerwa (Dünyanın En Küçüğü)", "Enerwa / Enerwa Plus", "Ewa", "Priwa", "Law"] 
    },
    { 
      name: "Airfel", 
      models: ["Digifel Premix", "Digifel Duo", "Maestro", "Family (Eski)", "Integrity"] 
    },
    { 
      name: "Daikin", 
      models: ["Daikin Condense (Tam Yoğuşmalı)", "Daikin Premix (NDJ)", "D2C / D2CND"] 
    },
    { 
      name: "Alarko", 
      models: [
        "Seradens Super / Super Plus (Çift Yoğuşmalı)", 
        "Seradens Smart Fit",
        "Serena / Trendy / Harmony (Eski Seri)",
        "Carrier Serisi"
      ] 
    },
    { 
      name: "Ferroli", 
      models: [
        "Divatech D / Bluehelix Tech / Prima", 
        "Divacondens (Yarı Yoğuşmalı)",
        "Domiproject / Domicompact / Domina (Eski)"
      ] 
    },
    { 
      name: "Copa", 
      models: ["Eomix Plus", "Eomix", "Harmony"] 
    },
    { 
      name: "Maktek", 
      models: ["Omega", "Ruby", "Katia"] 
    },
    { 
      name: "Termoteknik", 
      models: ["Logic", "Evomix"] 
    },
    { 
      name: "Wolf", 
      models: ["CGB-2", "FGB", "CGW"] 
    },
    { 
      name: "Dizayn", 
      models: ["Tech", "Eco Tech"] 
    },
    { 
      name: "As Royal", 
      models: ["Royal Mix", "Royal Hermetik"] 
    },
    { 
      name: "Beretta", 
      models: ["Mynute", "Ciao", "Super Exclusive"] 
    },
    { 
      name: "Chaffoteaux", 
      models: ["Pigma", "Alixia", "Talia"] 
    },
    { 
      name: "Fellini", 
      models: ["S Serisi", "L Serisi"] 
    }
  ],
  'FRIDGE': [
    { 
      name: "Arçelik", 
      models: ["570 Serisi", "584 Serisi", "Joker", "Orbital (Eski)", "Diamond"] 
    },
    { 
      name: "Beko", 
      models: ["Crystal", "Everfresh+", "NeoFrost Serisi", "D1 Serisi"] 
    },
    { 
      name: "Bosch", 
      models: ["KGN Serisi (XL/XXL)", "KDN Serisi", "Glass Edition", "Serie 4 / 6"] 
    },
    { 
      name: "Samsung", 
      models: ["Twin Cooling Plus", "SpaceMax", "Bespoke", "Family Hub", "RT Serisi (Üstten Dondurucu)"] 
    },
    { 
      name: "LG", 
      models: ["InstaView Door-in-Door", "NatureFRESH", "Linear Compressor", "GBB Serisi"] 
    },
    { 
      name: "Vestel", 
      models: ["Puzzle Serisi (Gardrop)", "Maya", "Eko Serisi", "Retro Serisi"] 
    },
    { 
      name: "Profilo", 
      models: ["LowFrost Serisi", "NoFrost XL", "BD Serisi"] 
    },
    { 
      name: "Siemens", 
      models: ["iQ300", "iQ500", "iQ700", "HyperFresh"] 
    },
    { 
      name: "Altus", 
      models: ["ALK 470", "ALK 484", "Statik Serisi"] 
    },
    { 
      name: "Uğur", 
      models: ["UE Serisi Derin Dondurucu", "UIS Serisi Buzdolabı", "Şişe Soğutucu"] 
    },
    { 
      name: "Liebherr", 
      models: ["Premium", "Comfort", "BioFresh"] 
    }
  ],
  'WASHING_MACHINE': [
    { 
      name: "Arçelik", 
      models: ["10120 M / 9100 M", "Aquatouch", "Prosmart Inverter", "8103 Serisi"] 
    },
    { 
      name: "Beko", 
      models: ["CM 10120", "CM 9100", "IronFast (Buharlı)", "D3 Serisi"] 
    },
    { 
      name: "Bosch", 
      models: ["Serie 4 VarioPerfect", "Serie 6 i-DOS", "Serie 8 HomeProfessional", "WGA Serisi"] 
    },
    { 
      name: "Samsung", 
      models: ["EcoBubble", "AddWash", "QuickDrive", "WW90 Serisi"] 
    },
    { 
      name: "LG", 
      models: ["AI DD (Yapay Zeka)", "Steam (Buhar)", "ThinQ", "F4 Serisi"] 
    },
    { 
      name: "Vestel", 
      models: ["CMI 9700", "CMI 10812", "Hızlı Yıkama Serisi", "Buhar Serisi"] 
    },
    { 
      name: "Profilo", 
      models: ["CMA Serisi", "CMG Serisi", "Leke Uzmanı"] 
    },
    { 
      name: "Altus", 
      models: ["AL 9100", "AL 7100", "Kompakt Seri"] 
    },
    { 
      name: "Hoover", 
      models: ["H-WASH 300", "H-WASH 500 (Wifi)", "One Touch"] 
    },
    { 
      name: "Candy", 
      models: ["RapidÓ", "Smart Pro"] 
    }
  ],
  'DISHWASHER': [
    { 
      name: "Arçelik", 
      models: ["6144", "6343", "6555", "HijyenMax", "3 Programlı", "4 Programlı"] 
    },
    { 
      name: "Beko", 
      models: ["BM 4044", "BM 5045", "BM 6046", "AutoDose", "ProSmart"] 
    },
    { 
      name: "Bosch", 
      models: ["Serie 2", "Serie 4", "Serie 6 (Zeolith)", "SilencePlus"] 
    },
    { 
      name: "Vestel", 
      models: ["BM 301", "BM 401", "BM 502 Wifi", "Eko Serisi"] 
    },
    { 
      name: "Siemens", 
      models: ["iQ300", "iQ500", "iQ700", "SN Serisi"] 
    },
    { 
      name: "Profilo", 
      models: ["BM4320", "BM5220", "PowerClean"] 
    },
    { 
      name: "Altus", 
      models: ["AL 434", "AL 445", "Eko Seri"] 
    },
    { 
      name: "Regal", 
      models: ["BM 310", "BM 410"] 
    }
  ],
  'OVEN': [
    { 
      name: "Arçelik", 
      models: ["Ankastre (9620 Serisi)", "Fibona Serisi", "Kuzine Fırın", "Set Üstü"] 
    },
    { 
      name: "Beko", 
      models: ["Ankastre (BFC Serisi)", "Kuzine (FM Serisi)", "Multifonksiyon"] 
    },
    { 
      name: "Bosch", 
      models: ["Serie 4", "Serie 6", "Serie 8 (HBG)", "Ankastre Set"] 
    },
    { 
      name: "Kumtel", 
      models: ["Harr", "Rustik", "Siyah Cam Ankastre", "Mini Fırın"] 
    },
    { 
      name: "Luxell", 
      models: ["Börekçi", "Ankastre Set", "LX Serisi"] 
    },
    { 
      name: "Simfer", 
      models: ["Albeni", "Rustik", "Midi Fırın", "8600 Serisi"] 
    },
    { 
      name: "Silverline", 
      models: ["Ankastre Fırın", "Retro Serisi", "Advance"] 
    },
    { 
      name: "Franke", 
      models: ["Smart", "Maris", "Country (Rustik)", "Mythos"] 
    },
    { 
      name: "Teka", 
      models: ["SteakMaster", "AirFry Fırın", "HLB Serisi"] 
    },
    { 
      name: "Esty", 
      models: ["Ankastre Serisi", "Klasik"] 
    }
  ],
  'TV': [
    { 
      name: "Samsung", 
      models: ["Crystal UHD (CU7000/8000)", "QLED (Q60/Q70/Q80)", "Neo QLED (QN90)", "The Frame"] 
    },
    { 
      name: "LG", 
      models: ["OLED (C3/G3)", "QNED", "NanoCell", "UHD (UR Serisi)"] 
    },
    { 
      name: "Philips", 
      models: ["Ambilight The One", "OLED+908", "PUS Serisi (Android TV)"] 
    },
    { 
      name: "Vestel", 
      models: ["UA9600 (Android)", "U9500 (Smart)", "Q9900 (QLED)", "Satellite Serisi"] 
    },
    { 
      name: "Beko", 
      models: ["Crystal Pro", "Android TV", "B55 Serisi"] 
    },
    { 
      name: "Arçelik", 
      models: ["Imperium", "A55 Serisi", "Android 4K"] 
    },
    { 
      name: "Sony", 
      models: ["Bravia XR", "OLED A80", "Full Array LED X90"] 
    },
    { 
      name: "TCL", 
      models: ["C645 (QLED)", "P635 (4K)", "P735"] 
    },
    { 
      name: "Toshiba", 
      models: ["UA Serisi (Android)", "QL Serisi (QLED)"] 
    },
    { 
      name: "Sunny", 
      models: ["Woon", "Prime", "Tizen TV"] 
    },
    { 
      name: "Onvo", 
      models: ["OV Serisi", "WebOS TV", "Google TV"] 
    },
    { 
      name: "Axen", 
      models: ["Smart TV", "Led TV", "WebOS"] 
    },
    { 
      name: "Dijitsu", 
      models: ["DJTV Serisi", "Pro Serisi"] 
    }
  ]
};
