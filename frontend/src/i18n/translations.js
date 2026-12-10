import { useWellStore } from "../store/useWellStore";

export const translations = {
  en: {
    // Brand & Header
    brandTitle: "NWIS • Nearby Wells Intelligence",
    brandSubtitle: "Oil India Limited • Upper Assam Shelf",
    versionTag: "eRTMAC Duliajan",
    ertmacConnected: "Telemetry Online",
    portalModules: "Workspace",
    systemsCount: "10 Tools",
    ertmacStream: "eRTMAC Adapter",
    liveConnected: "Connected",
    assetLocation: "Duliajan Field Ops",
    expandSidebar: "Expand Sidebar",
    collapseSidebar: "Collapse Sidebar",
    expandMenu: "Menu",

    // Sidebar Groups
    group_operations: "Drilling Operations",
    group_intelligence: "Risk & Advisory",
    group_records: "Well Archives",

    // Navigation Items
    nav_dashboard: "Command Overview",
    nav_map: "Proximity Map",
    nav_curtain: "Offset Curtain",
    nav_simulator: "Drilling Simulator",
    nav_radar: "Look-Ahead Radar",
    nav_copilot: "Well Copilot",
    nav_brief: "Pre-Spud Brief",
    nav_events: "Historical Events",
    nav_review: "Document Review",
    nav_catalogue: "Well Catalogue",

    // Common Actions
    startStream: "Start Replay",
    pauseStream: "Pause Replay",
    step1m: "Step +1m",
    reset: "Reset",
    reviewMitigations: "Recommended Field Mitigation",
    applyMitigation: "Log & Apply Mitigation",
    inspectCurtain: "Open Offset Curtain",
    markUseful: "Mark Useful",
    extractEntities: "Extract Drilling Events",
    extracting: "Extracting Events...",
    quickPresets: "Sample Reports:",
    exportPdf: "Print / Export PDF",
    searchPlaceholder: "Search well, field, or formation...",
    lightMode: "Light Mode",
    darkMode: "Dark Mode",
    english: "EN",
    hindi: "हिंदी",
    themeToggle: "Switch Light / Dark Appearance",
    languageToggle: "Switch Portal Language",

    // Dashboard (Command Center)
    dash_title: "Drilling Command Overview",
    dash_subtitle: "Active rig surveillance, offset well correlation, and look-ahead hazard monitoring for Upper Assam.",
    dash_live_feed: "eRTMAC Feed Active",
    dash_kpi_wells: "Indexed Wells",
    dash_kpi_wells_val: "60 Wells",
    dash_kpi_wells_sub: "Dikom, Nahorkatiya, Moran",
    dash_kpi_npt: "Tracked NPT",
    dash_kpi_npt_sub: "Across 47 WCR & DDR logs",
    dash_kpi_npt_unit: "hrs",
    dash_kpi_cost: "Avoidable NPT Value",
    dash_kpi_cost_sub: "Per major hazard averted",
    dash_kpi_doc_ai: "Extraction Precision",
    dash_kpi_doc_ai_sub: "Verified on 47 field logs",
    dash_lookahead_badge: "Look-Ahead Warning • 32m Ahead",
    dash_lookahead_sub: "Bit @ 2,268m MD  |  Hazard Horizon: 2,300m – 2,345m",
    dash_hazard_title: "Lost Circulation Risk in Tipam Sandstone",
    dash_evidence_prefix: "Offset Evidence:",
    dash_evidence_text: "recorded total dynamic mud losses in fractured sand stringers (avg. 38 m³ lost). Live flow-out is running -32 LPM below pump-in with ECD at 1.33 sg.",
    dash_offset_count: "4 of {count} nearby wells within 10 km (DIK-04, DIK-02, DIK-07, DIK-11)",
    dash_rag_remedial_title: "Proven Field Action (WCR-DIK-04, Page 14)",
    dash_remedial_1: "Pre-treat active mud with 25–30 ppb coarse LCM pill (nut-plug + mica) before entering 2,300m.",
    dash_remedial_2: "Reduce pump rate by 10–15% to hold ECD strictly below 1.28 sg.",
    dash_btn_inspect_curtain: "Inspect Offset Curtain",
    dash_btn_launch_replay: "Run Drilling Simulator",
    dash_modules_header: "Quick Access Workflows",
    dash_mod_map_desc: "Locate nearby offset wells within 5–45 km using spatial similarity scoring and 3D wellbore paths.",
    dash_mod_curtain_desc: "Compare formation tops and align historical loss, kick, and stuck-pipe depths relative to the active bit.",
    dash_mod_copilot_desc: "Query 47 historical completion and daily drilling reports with verified page-level excerpts.",

    // Map Specific
    map_title: "Upper Assam Basin Proximity",
    map_active_label: "Target:",
    map_field_label: "Block:",
    map_search_radius: "km radius"
  },

  hi: {
    // Brand & Header
    brandTitle: "NWIS • समीपस्थ कूप सूचना प्रणाली",
    brandSubtitle: "ऑयल इंडिया लिमिटेड • ऊपरी असम बेसिन",
    versionTag: "ई-आरटीमैक दुलियाजान",
    ertmacConnected: "टेलीमेट्री सक्रिय",
    portalModules: "कार्यक्षेत्र",
    systemsCount: "10 मॉड्यूल",
    ertmacStream: "ई-आरटीमैक स्ट्रीम",
    liveConnected: "कनेक्टेड",
    assetLocation: "दुलियाजान परिसंपत्ति",
    expandSidebar: "साइडबार खोलें",
    collapseSidebar: "साइडबार समेटें",
    expandMenu: "मेनू",

    // Sidebar Groups
    group_operations: "ड्रिलिंग संचालन",
    group_intelligence: "जोखिम और सलाह",
    group_records: "कूप अभिलेख",

    // Navigation Items
    nav_dashboard: "कमांड अवलोकन",
    nav_map: "सामीप्य मानचित्र",
    nav_curtain: "ऑफ़सेट कर्टेन",
    nav_simulator: "ड्रिलिंग सिम्युलेटर",
    nav_radar: "लुक-अहेड रडार",
    nav_copilot: "कूप कोपायलट",
    nav_brief: "प्री-स्पड ब्रीफ",
    nav_events: "ऐतिहासिक घटनाएं",
    nav_review: "दस्तावेज़ समीक्षा",
    nav_catalogue: "कूप निर्देशिका",

    // Common Actions
    startStream: "रीप्ले शुरू करें",
    pauseStream: "रीप्ले रोकें",
    step1m: "+1 मीटर आगे",
    reset: "रीसेट करें",
    reviewMitigations: "अनुशंसित फील्ड उपाय",
    applyMitigation: "उपाय दर्ज करें और लागू करें",
    inspectCurtain: "ऑफ़सेट कर्टेन देखें",
    markUseful: "उपयोगी चिह्नित करें",
    extractEntities: "घटना विवरण निकालें",
    extracting: "विश्लेषण जारी...",
    quickPresets: "नमूना रिपोर्ट:",
    exportPdf: "प्रिंट / पीडीएफ निर्यात",
    searchPlaceholder: "कूप, क्षेत्र या संरचना खोजें...",
    lightMode: "लाइट थीम",
    darkMode: "डार्क थीम",
    english: "EN",
    hindi: "हिंदी",
    themeToggle: "लाइट/डार्क थीम बदलें",
    languageToggle: "भाषा बदलें",

    // Dashboard (Command Center)
    dash_title: "ड्रिलिंग कमांड अवलोकन",
    dash_subtitle: "ऊपरी असम क्षेत्र के लिए सक्रिय रिग निगरानी, ऑफ़सेट सहसंबंध और आगामी खतरा चेतावनी।",
    dash_live_feed: "ई-आरटीमैक फ़ीड सक्रिय",
    dash_kpi_wells: "इंडेक्स किए गए कूप",
    dash_kpi_wells_val: "60 कूप",
    dash_kpi_wells_sub: "डिकोम, नहरकटिया, मोरान",
    dash_kpi_npt: "दर्ज किया गया एनपीटी",
    dash_kpi_npt_sub: "47 डब्ल्यूसीआर और डीडीआर लॉग से",
    dash_kpi_npt_unit: "घंटे",
    dash_kpi_cost: "अनुमानित बचत मूल्य",
    dash_kpi_cost_sub: "प्रमुख ड्रिलिंग बाधा की रोकथाम",
    dash_kpi_doc_ai: "डेटा निष्कर्षण सटीकता",
    dash_kpi_doc_ai_sub: "47 फील्ड रिपोर्टों पर सत्यापित",
    dash_lookahead_badge: "लुक-अहेड चेतावनी • 32 मी. आगे",
    dash_lookahead_sub: "सक्रिय बिट @ 2,268 मी.  |  खतरा क्षेत्र: 2,300 मी. – 2,345 मी.",
    dash_hazard_title: "टिपम सैंडस्टोन में मड-लॉस (कीचड़ रिसाव) का गंभीर खतरा",
    dash_evidence_prefix: "ऑफ़सेट साक्ष्य:",
    dash_evidence_text: "में पूर्ण मड-लॉस हुआ था (औसतन 38 घन मीटर नुकसान)। सेंसर डेटा प्रवाह घाटा (-32 एलपीएम) और ईसीडी 1.33 एसजी दिखा रहा है।",
    dash_offset_count: "10 किमी दायरे में {count} में से 4 समीपस्थ कूपों (DIK-04, DIK-02, DIK-07, DIK-11)",
    dash_rag_remedial_title: "सत्यापित फील्ड उपाय (WCR-DIK-04, पृष्ठ 14)",
    dash_remedial_1: "2,300 मीटर से पहले सक्रिय मड में 25–30 पीपीबी मोटा एलसीएम पिल डालें।",
    dash_remedial_2: "ईसीडी को 1.28 एसजी से नीचे रखने के लिए पंप प्रवाह दर 10–15% कम करें।",
    dash_btn_inspect_curtain: "ऑफ़सेट कर्टेन देखें",
    dash_btn_launch_replay: "ड्रिलिंग सिम्युलेटर चलाएं",
    dash_modules_header: "त्वरित कार्यप्रणाली",
    dash_mod_map_desc: "स्थानिक समानता स्कोरिंग और 3D प्रक्षेपवक्र के साथ 5–45 किमी के भीतर समीपस्थ कूप खोजें।",
    dash_mod_curtain_desc: "फॉर्मेशन लॉग की तुलना करें और सक्रिय बिट के सापेक्ष ऐतिहासिक खतरे की गहराई देखें।",
    dash_mod_copilot_desc: "47 ऐतिहासिक रिपोर्टों से सटीक पृष्ठ संदर्भ के साथ ड्रिलिंग प्रश्नों के उत्तर प्राप्त करें।",

    // Map Specific
    map_title: "ऊपरी असम कूप सामीप्य मानचित्र",
    map_active_label: "सक्रिय:",
    map_field_label: "ब्लॉक:",
    map_search_radius: "किमी दायरा"
  }
};

export function useTranslation() {
  const language = useWellStore((state) => state.language) || "en";
  const t = (key) => {
    return translations[language]?.[key] || translations["en"]?.[key] || key;
  };
  return { t, language };
}
