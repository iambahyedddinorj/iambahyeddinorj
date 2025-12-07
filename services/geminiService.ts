
import { GoogleGenAI, Type } from "@google/genai";
import { DiagnosisResult, ApplianceCategory } from "../types";
import { APPLIANCE_LABELS } from "../data/appData";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// ============================================================================
// HİBRİT MOTOR - ÇEVRİMDIŞI YEDEKLEME SİSTEMİ
// ============================================================================
// Eğer API hata verirse, bu fonksiyon devreye girer ve metin tabanlı
// bilgi bankasını tarayarak manuel bir JSON sonuç üretir.
const generateOfflineDiagnosis = (knowledgeBase: string, errorCode: string, brand: string): DiagnosisResult => {
    // Basit bir parser: Hata kodunu satır satır arar
    const lines = knowledgeBase.split('\n');
    const searchCode = errorCode.trim().replace(/\s+/g, '').toUpperCase(); // Boşlukları sil, büyük harf yap (Örn: "F 04" -> "F04")
    
    let matchedLine = "";
    
    // 1. Tam eşleşme ara
    matchedLine = lines.find(line => {
        const cleanLine = line.trim().toUpperCase();
        return cleanLine.startsWith('-') && cleanLine.includes(searchCode);
    }) || "";

    // 2. Eğer bulunamadıysa ve kod kısaysa (Örn: E4), esnek ara
    if (!matchedLine && searchCode.length < 4) {
         matchedLine = lines.find(line => line.toUpperCase().includes(` ${searchCode} `) || line.toUpperCase().includes(`/${searchCode}:`)) || "";
    }

    if (matchedLine) {
        // Format: - F04 / F4: [ATEŞLEME HATASI] Detay...
        const parts = matchedLine.split(':');
        const titlePart = parts.length > 1 ? parts[1] : matchedLine;
        
        // Başlığı [] içinden çekmeye çalış
        const titleMatch = titlePart.match(/\[(.*?)\]/);
        const title = titleMatch ? titleMatch[1] : `${errorCode} Arızası Tespit Edildi`;
        
        // Açıklamayı temizle
        let description = titlePart.replace(/\[.*?\]/, '').trim();
        if (parts.length > 2) description += " " + parts.slice(2).join(' '); // Geri kalan kısmı ekle

        // Otomatik ciddiyet ve adımlar belirle
        const isCritical = description.toLowerCase().includes('gaz') || description.toLowerCase().includes('kart') || description.toLowerCase().includes('voltaj');
        
        return {
            title: `${brand} - ${title}`,
            description: description,
            severity: isCritical ? 'HIGH' : 'MEDIUM',
            possibleCauses: [
                'Sensör veya bileşen arızası',
                'Kablolama veya bağlantı sorunu',
                'Elektronik kart (PCB) hatası'
            ],
            repairSteps: [
                'Cihazı şalterden kapatıp 1 dakika bekleyin ve açın (Reset).',
                'Eğer gazlı cihaz ise gaz vanalarını kontrol edin.',
                'Su basıncını kontrol edin (Kombiler için 1.5 Bar).',
                'Sorun devam ederse parça değişimi gerekebilir.'
            ],
            safetyWarning: isCritical ? 'DİKKAT: Gaz veya yüksek voltaj riski olabilir. Müdahale etmeyin.' : 'Elektrik bağlantısını kesmeden işlem yapmayın.'
        };
    }

    // Hiçbir şey bulunamazsa
    return {
        title: `${brand} - Bilinmeyen Hata (${errorCode})`,
        description: "Bu hata kodu çevrimdışı veritabanımızda bulunamadı, ancak cihazda bir anormallik var. İnternet bağlantınızı kontrol edip tekrar deneyerek Yapay Zeka (AI) yorumunu alabilirsiniz.",
        severity: "LOW",
        possibleCauses: ["Bilinmeyen arıza kodu", "Sensör okuma hatası", "Geçici yazılım hatası"],
        repairSteps: ["Cihazı resetleyin.", "Kullanım kılavuzunu kontrol edin.", "Yetkili servise danışın."],
        safetyWarning: "Cihazı zorlamayın."
    };
};

// Yardımcı Fonksiyon: JSON Yanıtını Temizle
const cleanJsonString = (text: string): string => {
    if (!text) return "{}";
    let clean = text.replace(/```json/g, '').replace(/```/g, '');
    const firstBrace = clean.indexOf('{');
    const lastBrace = clean.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace !== -1) {
        clean = clean.substring(firstBrace, lastBrace + 1);
    }
    return clean.trim();
};

// ============================================================================
// DOĞRULANMIŞ TEKNİK SERVİS BİLGİ BANKASI (VER. 4.0 - FINAL STABLE)
// ============================================================================
const getBrandSpecificKnowledge = (brand: string, model: string, type: string) => {
    const b = brand.toLowerCase();
    const m = model.toLowerCase();
    
    // ------------------------------------------------------------------------
    // 1. KOMBİ GRUBU (BOILER)
    // ------------------------------------------------------------------------
    if (b.includes('demirdöküm') || b.includes('demirdokum')) {
        if (m.includes('nitromix') || m.includes('atromix') || m.includes('mix')) {
            return `
            [DEMİRDÖKÜM (NITROMIX / ATROMIX - YOĞUŞMALI)]:
            - F04 / F4: [ATEŞLEME HATASI] Gaz yok, Gaz Valfi arızalı veya İyonizasyon elektrodu kirli.
            - F10 / F22: [SU BASINCI DÜŞÜK] Tesisat basıncı 0.8 bar altında. Su basın (1.5 bar).
            - F05 / F5: [HAVA AKIŞI] Fan motoru devri tutmuyor veya Hall sensör hatası.
            - F75: [BASINÇ FARKI/POMPA] Pompa çalışmasına rağmen basınç değişimi yok. Pompa, Basınç Sensörü.
            `;
        } else if (m.includes('atron') || m.includes('nepto')) {
             return `
            [DEMİRDÖKÜM (ATRON / NEPTO - HERMETİK)]:
            - F01 / F1: [AŞIRI ISINMA] Limit termostat (105°C) attı. Resetleyin.
            - F04 / F4: [ATEŞLEME BAŞARISIZ] Gaz yok veya Gaz Valfi açmıyor. (Atron'da F4 Ateşlemedir).
            - F05 / F5: [PROSESTAT/FAN] Fan çalışıyor ama Prosestat kontak kapatmıyor.
            - F10: Su basıncı düşük (< 0.8 Bar).
             `;
        }
        return `
        [DEMİRDÖKÜM GENEL]:
        - F01: Aşırı Isınma.
        - F02: Kullanım suyu sensörü.
        - F04: Ateşleme Hatası.
        - F05: Hava akış hatası.
        - F06: Tesisat sensörü.
        - F10: Su basıncı düşük.
        `;
    }

    if (b.includes('baymak') || b.includes('lambert') || b.includes('baxi')) {
        return `
        [BAYMAK / LAMBERT / BAXI]:
        - E01 / E133: [GAZ/ATEŞLEME BLOKAJI] Gaz kesik. Fişi ters çevirin (Faz-Nötr).
        - E03 / E110: [EMNİYET TERMOSTATI] Limit termostat attı.
        - E10 / E119: [SU BASINCI DÜŞÜK] Basınç switch arızalı veya su yok.
        - E05: Kalorifer NTC Sensör.
        - E06: Kullanım Suyu NTC Sensör.
        - E25 / E26: [SİRKÜLASYON] Pompa sıkışık.
        `;
    }

    if (b.includes('vaillant')) {
        return `
        [VAILLANT]:
        - F.28: [ATEŞLEME] Gaz valfi veya elektrot.
        - F.29: [ALEV SÖNME] Baca gazı geri tepmesi veya topraklama.
        - F.75: [POMPA/SENSÖR] Basınç sensörü tıkalı veya pompa basmıyor.
        - F.22: [SU YOK] Kuru yanma koruması.
        `;
    }

    if (b.includes('eca') || b.includes('e.c.a')) {
        return `
        [E.C.A]:
        - 4 / 24 / E4: [HAVA AKIŞ/PROSESTAT] Fan çalışıyor prosestat çekmiyor. Kart rölesi yapışık olabilir.
        - 1 / 04 / E1: [ATEŞLEME] Gaz yok.
        - 12 / 2: [AŞIRI ISI] Limit termostat.
        `;
    }

    if (b.includes('bosch') || b.includes('buderus')) {
        return `
        [BOSCH / BUDERUS]:
        - EA / 6A: [ALEV YOK] Gaz yok veya iyonizasyon.
        - C6 / 3C: [FAN] Fan devri hatası.
        - CE / 2E: [SU BASINCI] Düşük basınç.
        - E9 / 4C: [AŞIRI ISI] Limit termostat.
        `;
    }

    // ------------------------------------------------------------------------
    // 2. KLİMA GRUBU (AC)
    // ------------------------------------------------------------------------
    if (b.includes('mitsubishi')) {
        return `
        [MITSUBISHI ELECTRIC]:
        - 2 BLINK: [SENSÖR HATASI] İç ünite sensörleri (10k).
        - 3 BLINK: [FAN MOTORU] İç ünite fanı dönmüyor.
        - 5 BLINK: [DIŞ ÜNİTE KART/VOLTAJ] Haberleşme veya voltaj hatası.
        - 6 BLINK: [SİNYAL] İç-Dış haberleşme.
        - U0: Gaz eksikliği.
        `;
    }

    if (b.includes('daikin')) {
        return `
        [DAIKIN]:
        - U4: [İLETİŞİM] İç-Dış ünite arası sinyal yok. Kart arızası.
        - U0: [GAZ EKSİK] Gaz yok veya EEV valfi kapalı.
        - L5: [INVERTER IPM] Kompresör kilitli veya kart yanık.
        - A6: İç fan motoru.
        - E7: Dış fan motoru.
        `;
    }

    if (b.includes('arçelik') || b.includes('beko') || b.includes('lg')) {
        return `
        [ARÇELİK / BEKO / LG]:
        - CH05 / CO5: [HABERLEŞME] Sinyal kablosu veya dış ünite kartı beslemesi.
        - CH10: [İÇ FAN] Fan motoru kilitli.
        - CH21 / 21: [IPM HATASI] Kompresör aşırı akım veya kart.
        - CH01: Oda sensörü.
        - CH02: Boru sensörü.
        `;
    }
    
    if (b.includes('vestel') || b.includes('regal') || b.includes('seg')) {
        return `
        [VESTEL / REGAL]:
        - E6: [İLETİŞİM] Sinyal hatası.
        - E7: [DIŞ SENSÖR] Dış ünite sensör arızası.
        - E4: [İÇ SENSÖR] İç ünite sensör arızası.
        - EC: Gaz kaçağı.
        `;
    }

    // ------------------------------------------------------------------------
    // 3. BEYAZ EŞYA GRUBU
    // ------------------------------------------------------------------------
    if (b.includes('bosch') || b.includes('siemens') || b.includes('profilo')) {
        return `
        [BOSCH / SIEMENS]:
        - E18 / F18: [POMPA] Su boşaltılamıyor. Filtre tıkalı.
        - E17 / F17: [SU GİRİŞ] Musluk kapalı.
        - F21 / E21: [MOTOR] Kömür bitik veya tako arızası.
        - E15: [SU KAÇAĞI] Tabanda su var.
        `;
    }

    if (b.includes('samsung')) {
        return `
        [SAMSUNG]:
        - 4C / 4E: Su gelmiyor.
        - 5C / 5E: Su boşaltılamıyor.
        - UE: Dengesiz yük.
        - 3C: Motor hatası.
        `;
    }

    return null; 
};

export const diagnoseError = async (
  category: ApplianceCategory,
  brand: string,
  model: string,
  type: string,
  errorCode: string
): Promise<DiagnosisResult> => {
  const modelName = 'gemini-2.5-flash';
  const applianceName = APPLIANCE_LABELS[category];
  
  // 1. Bilgi Bankasından Veri Çek
  const knowledgeBase = getBrandSpecificKnowledge(brand, model, type);

  // Prompt Hazırlığı
  const prompt = `
    ROL: Sen uzman bir teknik servis ustasısın.
    GÖREV: Aşağıdaki cihaz arızası için çözüm adımları üret.
    
    CİHAZ: ${brand} ${model} (${applianceName})
    HATA KODU: "${errorCode}"

    [BİLGİ BANKASI - KESİN VERİ]:
    ${knowledgeBase ? knowledgeBase : "Genel arıza kodlarına göre yorumla."}

    KURALLAR:
    1. Bilgi bankasında bu kod varsa MUTLAKA onu kullan.
    2. JSON formatında yanıt ver.
    3. Güvenlik uyarısı ekle.

    ÇIKTI (JSON):
    {
      "title": "Arıza Başlığı",
      "description": "Açıklama",
      "severity": "LOW" | "MEDIUM" | "HIGH" | "CRITICAL",
      "possibleCauses": ["Sebep 1", "Sebep 2"],
      "repairSteps": ["Adım 1", "Adım 2"],
      "safetyWarning": "Uyarı"
    }
  `;

  try {
      // API ÇAĞRISI
      const response = await ai.models.generateContent({
        model: modelName,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              description: { type: Type.STRING },
              severity: { type: Type.STRING, enum: ["LOW", "MEDIUM", "HIGH", "CRITICAL"] },
              possibleCauses: { type: Type.ARRAY, items: { type: Type.STRING } },
              repairSteps: { type: Type.ARRAY, items: { type: Type.STRING } },
              safetyWarning: { type: Type.STRING }
            },
            required: ["title", "description", "severity", "possibleCauses", "repairSteps", "safetyWarning"]
          }
        }
      });

      const text = response.text;
      if (!text) throw new Error("API boş yanıt döndü.");

      const cleanedText = cleanJsonString(text);
      return JSON.parse(cleanedText) as DiagnosisResult;

  } catch (error) {
      console.warn("API Hatası oluştu, Çevrimdışı Mod devreye giriyor:", error);
      
      // FALLBACK: EĞER API HATA VERİRSE, BİLGİ BANKASINDAN MANUEL ÇÖZÜM ÜRET
      if (knowledgeBase) {
          return generateOfflineDiagnosis(knowledgeBase, errorCode, brand);
      }

      // HİÇBİR VERİ YOKSA GENEL HATA DÖN
      return {
          title: "Bağlantı Hatası",
          description: "Sunucuya ulaşılamadı ve cihaz için çevrimdışı veri bulunamadı.",
          severity: "LOW",
          possibleCauses: ["İnternet bağlantısı", "API Limit Aşımı"],
          repairSteps: ["İnternetinizi kontrol edin", "Kullanım kılavuzuna bakın"],
          safetyWarning: "Acil durumda yetkili servisi arayın."
      };
  }
};
