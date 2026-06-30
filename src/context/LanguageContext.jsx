import { createContext, useContext, useState, useCallback } from "react";

const TRANSLATIONS = {
  en: {
    // Nav
    home: "Home",
    compare: "Compare",
    pricing: "Pricing",
    about: "About",
    faq: "FAQ",
    contact: "Contact",
    login: "Login",
    signup: "Get Started",
    logout: "Sign Out",
    dashboard: "Dashboard",
    profile: "Profile",
    history: "History",
    blog: "Blog",
    forum: "Forum",
    // Hero
    hero_title: "AI Powered Fabric Analysis",
    hero_subtitle: "Upload fabric images and get instant AI analysis — thread density, weave pattern, quality score and detailed reports.",
    hero_cta: "Start Analyzing Free",
    hero_cta2: "View Demo",
    hero_badge: "Powered by Gemini Vision AI",
    // Upload
    upload_title: "Upload Fabric Image",
    upload_subtitle: "Upload a fabric image and let Gemini AI analyze its properties — thread density, weave pattern, quality score, and more.",
    upload_drag: "Drag & Drop Fabric Image",
    upload_or: "or click to browse your files",
    upload_max: "Maximum file size: 10MB · Auto-compressed before analysis",
    analyze_btn: "Analyze with Gemini AI",
    analyzing: "Analyzing with AI…",
    // Common
    loading: "Loading…",
    error: "Error",
    success: "Success",
    cancel: "Cancel",
    save: "Save",
    delete: "Delete",
    view: "View",
    download: "Download",
    share: "Share",
    search: "Search",
    filter: "Filter",
    back: "Back",
    next: "Next",
    prev: "Previous",
    no_data: "No data found",
    // Dashboard
    total_uploads: "Total Uploads",
    avg_quality: "Avg Quality",
    storage_used: "Storage Used",
    reports: "Reports",
    welcome_back: "Welcome back",
    // Misc
    ocr_extract: "Extract Label Text (OCR)",
    ocr_processing: "Extracting text from label…",
    language: "Language",
    install_app: "Install App",
    update_available: "Update Available",
    update_now: "Update Now",
    offline: "You are offline",
  },
  hi: {
    // Nav
    home: "होम",
    compare: "तुलना",
    pricing: "मूल्य निर्धारण",
    about: "हमारे बारे में",
    faq: "सवाल-जवाब",
    contact: "संपर्क",
    login: "लॉग इन",
    signup: "शुरू करें",
    logout: "साइन आउट",
    dashboard: "डैशबोर्ड",
    profile: "प्रोफ़ाइल",
    history: "इतिहास",
    blog: "ब्लॉग",
    forum: "फ़ोरम",
    // Hero
    hero_title: "AI संचालित कपड़ा विश्लेषण",
    hero_subtitle: "कपड़े की तस्वीरें अपलोड करें और AI से तुरंत विश्लेषण पाएं — धागा घनत्व, बुनाई पैटर्न, गुणवत्ता स्कोर और विस्तृत रिपोर्ट।",
    hero_cta: "मुफ्त में शुरू करें",
    hero_cta2: "डेमो देखें",
    hero_badge: "Gemini Vision AI द्वारा संचालित",
    // Upload
    upload_title: "कपड़े की तस्वीर अपलोड करें",
    upload_subtitle: "कपड़े की तस्वीर अपलोड करें और Gemini AI को उसके गुणों का विश्लेषण करने दें।",
    upload_drag: "कपड़े की तस्वीर खींचें और छोड़ें",
    upload_or: "या फ़ाइलें खोजने के लिए क्लिक करें",
    upload_max: "अधिकतम फ़ाइल आकार: 10MB · विश्लेषण से पहले स्वत: संकुचित",
    analyze_btn: "Gemini AI से विश्लेषण करें",
    analyzing: "AI से विश्लेषण हो रहा है…",
    // Common
    loading: "लोड हो रहा है…",
    error: "त्रुटि",
    success: "सफलता",
    cancel: "रद्द करें",
    save: "सहेजें",
    delete: "हटाएं",
    view: "देखें",
    download: "डाउनलोड",
    share: "साझा करें",
    search: "खोजें",
    filter: "फ़िल्टर",
    back: "वापस",
    next: "अगला",
    prev: "पिछला",
    no_data: "कोई डेटा नहीं मिला",
    // Dashboard
    total_uploads: "कुल अपलोड",
    avg_quality: "औसत गुणवत्ता",
    storage_used: "उपयोग किया गया स्टोरेज",
    reports: "रिपोर्ट",
    welcome_back: "वापस स्वागत है",
    // Misc
    ocr_extract: "लेबल टेक्स्ट निकालें (OCR)",
    ocr_processing: "लेबल से टेक्स्ट निकाला जा रहा है…",
    language: "भाषा",
    install_app: "ऐप इंस्टॉल करें",
    update_available: "अपडेट उपलब्ध है",
    update_now: "अभी अपडेट करें",
    offline: "आप ऑफलाइन हैं",
  },
  mr: {
    // Nav
    home: "मुखपृष्ठ",
    compare: "तुलना",
    pricing: "किंमत",
    about: "आमच्याबद्दल",
    faq: "वारंवार विचारले प्रश्न",
    contact: "संपर्क",
    login: "लॉग इन",
    signup: "सुरुवात करा",
    logout: "साइन आउट",
    dashboard: "डॅशबोर्ड",
    profile: "प्रोफाइल",
    history: "इतिहास",
    blog: "ब्लॉग",
    forum: "फोरम",
    // Hero
    hero_title: "AI संचालित कापड विश्लेषण",
    hero_subtitle: "कापडाच्या प्रतिमा अपलोड करा आणि AI द्वारे त्वरित विश्लेषण मिळवा — धागा घनता, विणकाम पद्धती, गुणवत्ता स्कोर आणि तपशीलवार अहवाल.",
    hero_cta: "विनामूल्य सुरू करा",
    hero_cta2: "डेमो पहा",
    hero_badge: "Gemini Vision AI द्वारे संचालित",
    // Upload
    upload_title: "कापडाची प्रतिमा अपलोड करा",
    upload_subtitle: "कापडाची प्रतिमा अपलोड करा आणि Gemini AI ला त्याच्या गुणधर्मांचे विश्लेषण करू द्या.",
    upload_drag: "कापडाची प्रतिमा ड्रॅग आणि ड्रॉप करा",
    upload_or: "किंवा फाइल्स शोधण्यासाठी क्लिक करा",
    upload_max: "कमाल फाइल आकार: 10MB · विश्लेषणापूर्वी स्वयं-संकुचित",
    analyze_btn: "Gemini AI सह विश्लेषण करा",
    analyzing: "AI सह विश्लेषण होत आहे…",
    // Common
    loading: "लोड होत आहे…",
    error: "त्रुटी",
    success: "यश",
    cancel: "रद्द करा",
    save: "जतन करा",
    delete: "हटवा",
    view: "पहा",
    download: "डाउनलोड",
    share: "शेअर करा",
    search: "शोधा",
    filter: "फिल्टर",
    back: "मागे",
    next: "पुढील",
    prev: "मागील",
    no_data: "कोणताही डेटा आढळला नाही",
    // Dashboard
    total_uploads: "एकूण अपलोड",
    avg_quality: "सरासरी गुणवत्ता",
    storage_used: "वापरलेले स्टोरेज",
    reports: "अहवाल",
    welcome_back: "परत स्वागत आहे",
    // Misc
    ocr_extract: "लेबल मजकूर काढा (OCR)",
    ocr_processing: "लेबलमधून मजकूर काढला जात आहे…",
    language: "भाषा",
    install_app: "अॅप इन्स्टॉल करा",
    update_available: "अपडेट उपलब्ध आहे",
    update_now: "आता अपडेट करा",
    offline: "तुम्ही ऑफलाइन आहात",
  },
};

const LanguageContext = createContext(null);

export function useLanguage() {
  return useContext(LanguageContext);
}

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem("tc_lang") || "en");

  const t = useCallback(
    (key) => TRANSLATIONS[lang]?.[key] || TRANSLATIONS.en[key] || key,
    [lang]
  );

  const setLanguage = useCallback((l) => {
    setLang(l);
    localStorage.setItem("tc_lang", l);
  }, []);

  return (
    <LanguageContext.Provider value={{ lang, setLanguage, t, languages: ["en", "hi", "mr"], TRANSLATIONS }}>
      {children}
    </LanguageContext.Provider>
  );
}
