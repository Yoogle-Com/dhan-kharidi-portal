/**
 * जिला सहकारी केंद्रीय बैंक मर्यादित रायपुर छ.ग.
 * अब तक धान खरीदी रिपोर्ट पोर्टल (2026-27)
 * जिला रायपुर - सभी 14 शाखाएँ एवं 149 समितियाँ (PACS)
 * Yoogle.com
 */

const PORTAL_CONFIG = {
  brandName: "Yoogle.com",
  bankTitle: "जिला सहकारी केंद्रीय बैंक मर्यादित रायपुर छ.ग.",
  portalSubtitle: "अब तक धान खरीदी रिपोर्ट पोर्टल समिति वार",
  season: "2026-27",
  defaultDistrict: "रायपुर",

  // Google Apps Script Web App URL (Google Sheet + Drive PDF सेव करने के लिए)
  googleScriptUrl: "https://script.google.com/macros/s/AKfycbybXcwpHN5pN2vpKRaCaHQARc_TTsvQH6CxWxnz7o_ga75tvfSKYGcTT7lIKoRMvIU/exec",

  // मास्टर एडमिन पिन (इससे PACS, ब्रांच और HO तीनों लॉगिन खुलेंगे)
  masterPin: "yoogle#2026",

  // HO रायपुर डैशबोर्ड पासवर्ड
  hoPassword: "ho@raipur2026",

  // जिला रायपुर की सभी 14 शाखाएँ एवं उनके अंतर्गत आने वाली 149 समितियाँ
  branches: [
    {
      id: "bhainsa",
      name: "भैसा",
      branchPassword: "branch@2026",
      managerName: "शाखा प्रबंधक (भैसा)",
      managerMobile: "",
      pacsList: [
        { id: "bhaisa", name: "भैसा", password: "bhaisa@101" },
        { id: "khorsi", name: "खोरसी", password: "khorsi@102" },
        { id: "kosrangi", name: "कोसरंगी", password: "kosrangi@103" },
        { id: "dewartilda", name: "देवरतिल्दा", password: "dewar@104" },
        { id: "sakri", name: "संकरी", password: "sakri@105" },
        { id: "korasi", name: "कोरासी", password: "korasi@106" },
        { id: "amsena", name: "अमसेना", password: "amsena@107" },
        { id: "amodi", name: "अमोदी", password: "amodi@108" },
        { id: "semariya", name: "सेमरिया", password: "semariya@109" },
        { id: "chikhli", name: "चिखली", password: "chikhli@110" },
        { id: "bhandar", name: "भंडार", password: "bhandar@111" },
        { id: "seja", name: "सेजा", password: "seja@112" }
      ]
    },
    {
      id: "dharsiwa",
      name: "धरसींवा",
      branchPassword: "dharsiwa@2026",
      managerName: "शाखा प्रबंधक (धरसींवा)",
      managerMobile: "",
      pacsList: [
        { id: "dharsiwa_1", name: "सोण्ड्रा", password: "pacs@1" },
        { id: "dharsiwa_2", name: "गिरौद", password: "pacs@2" },
        { id: "dharsiwa_3", name: "देवरी", password: "pacs@3" },
        { id: "dharsiwa_4", name: "पंडरभट्ठा", password: "pacs@4" },
        { id: "dharsiwa_5", name: "कुम्हारी", password: "pacs@5" },
        { id: "dharsiwa_6", name: "धरसींवा", password: "pacs@6" },
        { id: "dharsiwa_7", name: "परसतराई", password: "pacs@7" },
        { id: "dharsiwa_8", name: "कुंरा", password: "pacs@8" },
        { id: "dharsiwa_9", name: "मोहदी", password: "pacs@9" }
      ]
    },
    {
      id: "ganj_raipur",
      name: "गंज रायपुर",
      branchPassword: "ganj@2026",
      managerName: "शाखा प्रबंधक (गंज रायपुर)",
      managerMobile: "",
      pacsList: [
        { id: "ganj_10", name: "धरमपुरा", password: "pacs@10" },
        { id: "ganj_11", name: "टेकारी", password: "pacs@11" },
        { id: "ganj_12", name: "तुलसी", password: "pacs@12" },
        { id: "ganj_13", name: "दोंदेकला", password: "pacs@13" },
        { id: "ganj_14", name: "कचना", password: "pacs@14" },
        { id: "ganj_15", name: "गुमा", password: "pacs@15" },
        { id: "ganj_16", name: "उरला", password: "pacs@16" }
      ]
    },
    {
      id: "bhathagaon",
      name: "भाठागांव",
      branchPassword: "bhathagaon@2026",
      managerName: "शाखा प्रबंधक (भाठागांव)",
      managerMobile: "",
      pacsList: [
        { id: "bhatha_17", name: "भाठागांव", password: "pacs@17" },
        { id: "bhatha_18", name: "माना", password: "pacs@18" },
        { id: "bhatha_19", name: "टाटीबंध", password: "pacs@19" },
        { id: "bhatha_20", name: "दतरेंगा", password: "pacs@20" },
        { id: "bhatha_21", name: "सेजबहार", password: "pacs@21" }
      ]
    },
    {
      id: "silyari",
      name: "सिलयारी",
      branchPassword: "silyari@2026",
      managerName: "शाखा प्रबंधक (सिलयारी)",
      managerMobile: "",
      pacsList: [
        { id: "silyari_22", name: "मलोद", password: "pacs@22" },
        { id: "silyari_23", name: "कुकेरा", password: "pacs@23" },
        { id: "silyari_24", name: "सिलयारी", password: "pacs@24" },
        { id: "silyari_25", name: "पथरी", password: "pacs@25" },
        { id: "silyari_26", name: "नगरगांव", password: "pacs@26" },
        { id: "silyari_27", name: "माढर", password: "pacs@27" },
        { id: "silyari_28", name: "सारागांव", password: "pacs@28" },
        { id: "silyari_29", name: "पवनी", password: "pacs@29" },
        { id: "silyari_30", name: "मढ़ी", password: "pacs@30" },
        { id: "silyari_31", name: "बरतोरी", password: "pacs@31" },
        { id: "silyari_32", name: "खौना", password: "pacs@32" },
        { id: "silyari_33", name: "रायखेडा", password: "pacs@33" },
        { id: "silyari_34", name: "किरना", password: "pacs@34" }
      ]
    },
    {
      id: "arang",
      name: "आरंग",
      branchPassword: "arang@2026",
      managerName: "शाखा प्रबंधक (आरंग)",
      managerMobile: "",
      pacsList: [
        { id: "arang_35", name: "भानसोज", password: "pacs@35" },
        { id: "arang_36", name: "मालीडीह", password: "pacs@36" },
        { id: "arang_37", name: "फरफौद", password: "pacs@37" },
        { id: "arang_38", name: "बोहारडीह", password: "pacs@38" },
        { id: "arang_39", name: "मोखला", password: "pacs@39" },
        { id: "arang_40", name: "चरौदा", password: "pacs@40" },
        { id: "arang_41", name: "लखौली", password: "pacs@41" },
        { id: "arang_42", name: "गौरभाठ", password: "pacs@42" },
        { id: "arang_43", name: "भलेरा", password: "pacs@43" },
        { id: "arang_44", name: "भिलाई", password: "pacs@44" },
        { id: "arang_45", name: "गोईंदा", password: "pacs@45" },
        { id: "arang_46", name: "देवरी", password: "pacs@46" },
        { id: "arang_47", name: "अकोलीकला", password: "pacs@47" },
        { id: "arang_48", name: "बाना", password: "pacs@48" },
        { id: "arang_49", name: "बनरसी", password: "pacs@49" },
        { id: "arang_50", name: "गुल्लू", password: "pacs@50" },
        { id: "arang_51", name: "चपरीद", password: "pacs@51" },
        { id: "arang_52", name: "समोदा", password: "pacs@52" },
        { id: "arang_53", name: "रीवा", password: "pacs@53" },
        { id: "arang_54", name: "जरौद", password: "pacs@54" },
        { id: "arang_55", name: "खमतराई", password: "pacs@55" },
        { id: "arang_56", name: "आरंग", password: "pacs@56" },
        { id: "arang_57", name: "अमेठी", password: "pacs@57" },
        { id: "arang_58", name: "पंधी", password: "pacs@58" }
      ]
    },
    {
      id: "mandirhasaud",
      name: "मंदिरहसौद",
      branchPassword: "mandirhasaud@2026",
      managerName: "शाखा प्रबंधक (मंदिरहसौद)",
      managerMobile: "",
      pacsList: [
        { id: "mandir_59", name: "गोढी", password: "pacs@59" },
        { id: "mandir_60", name: "तोडगांव", password: "pacs@60" },
        { id: "mandir_61", name: "टेकारी", password: "pacs@61" },
        { id: "mandir_62", name: "खुटेरी", password: "pacs@62" },
        { id: "mandir_63", name: "मंदिरहसौद", password: "pacs@63" },
        { id: "mandir_64", name: "बरौदा", password: "pacs@64" },
        { id: "mandir_65", name: "पलौद", password: "pacs@65" },
        { id: "mandir_66", name: "गनौद", password: "pacs@66" }
      ]
    },
    {
      id: "chandkhuri",
      name: "चंदखुरी",
      branchPassword: "chandkhuri@2026",
      managerName: "शाखा प्रबंधक (चंदखुरी)",
      managerMobile: "",
      pacsList: [
        { id: "chand_67", name: "पचेडा", password: "pacs@67" },
        { id: "chand_68", name: "नरदहा", password: "pacs@68" },
        { id: "chand_69", name: "नारा", password: "pacs@69" },
        { id: "chand_70", name: "खौली", password: "pacs@70" },
        { id: "chand_71", name: "नगपुरा", password: "pacs@71" },
        { id: "chand_72", name: "मुनगी", password: "pacs@72" },
        { id: "chand_73", name: "मुनरेठी", password: "pacs@73" }
      ]
    },
    {
      id: "abhanpur",
      name: "अभनपुर",
      branchPassword: "abhanpur@2026",
      managerName: "शाखा प्रबंधक (अभनपुर)",
      managerMobile: "",
      pacsList: [
        { id: "abhan_86", name: "सिवनी", password: "pacs@86" },
        { id: "abhan_87", name: "पचेडा", password: "pacs@87" },
        { id: "abhan_88", name: "केन्द्री", password: "pacs@88" },
        { id: "abhan_89", name: "बकतरा", password: "pacs@89" },
        { id: "abhan_90", name: "बेन्द्री", password: "pacs@90" },
        { id: "abhan_91", name: "अभनपुर", password: "pacs@91" },
        { id: "abhan_92", name: "नाहना चण्डी", password: "pacs@92" },
        { id: "abhan_93", name: "संकरी", password: "pacs@93" }
      ]
    },
    {
      id: "khorpa",
      name: "खोरपा",
      branchPassword: "khorpa@2026",
      managerName: "शाखा प्रबंधक (खोरपा)",
      managerMobile: "",
      pacsList: [
        { id: "khorpa_94", name: "खिलौरा", password: "pacs@94" },
        { id: "khorpa_95", name: "रवेली", password: "pacs@95" },
        { id: "khorpa_96", name: "परसदा", password: "pacs@96" },
        { id: "khorpa_97", name: "टिकारी", password: "pacs@97" },
        { id: "khorpa_98", name: "खोरपा", password: "pacs@98" },
        { id: "khorpa_99", name: "भरेगा", password: "pacs@99" },
        { id: "khorpa_100", name: "सारखी", password: "pacs@100" },
        { id: "khorpa_101", name: "ढोढ़रा", password: "pacs@101" }
      ]
    },
    {
      id: "nawapara",
      name: "नवापारा",
      branchPassword: "nawapara@2026",
      managerName: "शाखा प्रबंधक (नवापारा)",
      managerMobile: "",
      pacsList: [
        { id: "nawa_102", name: "पोड़", password: "pacs@102" },
        { id: "nawa_103", name: "सुन्दरकेरा", password: "pacs@103" },
        { id: "nawa_104", name: "कठिया", password: "pacs@104" },
        { id: "nawa_105", name: "बंजारी", password: "pacs@105" },
        { id: "nawa_106", name: "तामासिवनी", password: "pacs@106" },
        { id: "nawa_107", name: "तोरला", password: "pacs@107" },
        { id: "nawa_108", name: "चापाझर", password: "pacs@108" },
        { id: "nawa_109", name: "टीला", password: "pacs@109" },
        { id: "nawa_110", name: "नवापारा", password: "pacs@110" },
        { id: "nawa_111", name: "पटेवा", password: "pacs@111" },
        { id: "nawa_112", name: "मानिकचौरी", password: "pacs@112" },
        { id: "nawa_113", name: "हसदा", password: "pacs@113" },
        { id: "nawa_114", name: "जामगांव", password: "pacs@114" },
        { id: "nawa_115", name: "उमरपोटी", password: "pacs@115" },
        { id: "nawa_116", name: "पिपरौद", password: "pacs@116" }
      ]
    },
    {
      id: "tilda",
      name: "तिल्दा",
      branchPassword: "tilda@2026",
      managerName: "शाखा प्रबंधक (तिल्दा)",
      managerMobile: "",
      pacsList: [
        { id: "tilda_117", name: "तिल्दा", password: "pacs@117" },
        { id: "tilda_118", name: "तुलसी", password: "pacs@118" },
        { id: "tilda_119", name: "कठिया", password: "pacs@119" },
        { id: "tilda_120", name: "टण्डवा", password: "pacs@120" },
        { id: "tilda_121", name: "छतौद", password: "pacs@121" },
        { id: "tilda_122", name: "तोहड़ा", password: "pacs@122" },
        { id: "tilda_123", name: "सरफोंगा", password: "pacs@123" },
        { id: "tilda_124", name: "मोहरेंगा", password: "pacs@124" },
        { id: "tilda_125", name: "चांपा", password: "pacs@125" },
        { id: "tilda_126", name: "देवरी", password: "pacs@126" },
        { id: "tilda_127", name: "भिभौरी", password: "pacs@127" },
        { id: "tilda_128", name: "बिलाडी", password: "pacs@128" },
        { id: "tilda_129", name: "मोहगांव", password: "pacs@129" }
      ]
    },
    {
      id: "tarpongi",
      name: "तरपोंगी",
      branchPassword: "tarpongi@2026",
      managerName: "शाखा प्रबंधक (तरपोंगी)",
      managerMobile: "",
      pacsList: [
        { id: "tarp_130", name: "मोहदा", password: "pacs@130" },
        { id: "tarp_131", name: "खैरखुट", password: "pacs@131" },
        { id: "tarp_132", name: "सरोरा", password: "pacs@132" },
        { id: "tarp_133", name: "भुरसुदा", password: "pacs@133" },
        { id: "tarp_134", name: "सांकरा", password: "pacs@134" },
        { id: "tarp_135", name: "भूमिया", password: "pacs@135" }
      ]
    },
    {
      id: "kharora",
      name: "खरोरा",
      branchPassword: "kharora@2026",
      managerName: "शाखा प्रबंधक (खरोरा)",
      managerMobile: "",
      pacsList: [
        { id: "kharora_136", name: "बेल्दारसिवनी", password: "pacs@136" },
        { id: "kharora_137", name: "बुडेरा", password: "pacs@137" },
        { id: "kharora_138", name: "कुम्हारी", password: "pacs@138" },
        { id: "kharora_139", name: "बंगोली", password: "pacs@139" },
        { id: "kharora_140", name: "पंचरी", password: "pacs@140" },
        { id: "kharora_141", name: "छडिया", password: "pacs@141" },
        { id: "kharora_142", name: "बुड़ेनी", password: "pacs@142" },
        { id: "kharora_143", name: "कनकी", password: "pacs@143" },
        { id: "kharora_144", name: "फरहदा", password: "pacs@144" },
        { id: "kharora_145", name: "खरोरा", password: "pacs@145" },
        { id: "kharora_146", name: "मांठ", password: "pacs@146" },
        { id: "kharora_147", name: "अडसेना", password: "pacs@147" },
        { id: "kharora_148", name: "गनियारी", password: "pacs@148" },
        { id: "kharora_149", name: "असौदा", password: "pacs@149" },
        { id: "kharora_150", name: "खपरीडीह खुर्द", password: "pacs@150" },
        { id: "kharora_151", name: "भड़हा", password: "pacs@151" },
        { id: "kharora_152", name: "नवागांव", password: "pacs@152" },
        { id: "kharora_153", name: "पाड़ाभाट", password: "pacs@153" }
      ]
    }
  ]
};
