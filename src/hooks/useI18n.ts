import { useState, useEffect } from 'react';

const translations = {
  en: {
    title: "AgroSmart",
    subtitle: "AI-Powered Crop Recommendation",
    login: "Login",
    register: "Register",
    logout: "Logout",
    location: "Location (State/District)",
    soilType: "Soil Type",
    soilMoisture: "Soil Moisture (%)",
    temperature: "Temperature (°C)",
    rainfall: "Rainfall (mm)",
    humidity: "Humidity (%)",
    waterResources: "Water Resources",
    budget: "Budget Level",
    riskTolerance: "Risk Tolerance",
    getRecommendation: "Get Recommendation",
    history: "History",
    dashboard: "Dashboard",
    recommendedCrop: "Recommended Crop",
    confidence: "Confidence",
    yield: "Expected Yield",
    risk: "Risk Level",
    accuracyComparison: "Model Accuracy Comparison",
    downloadPDF: "Download Report",
    language: "Language",
    low: "Low",
    medium: "Medium",
    high: "High",
    loamy: "Loamy",
    clay: "Clay",
    sandy: "Sandy",
    silt: "Silt",
    peaty: "Peaty",
    chalky: "Chalky"
  },
  hi: {
    title: "एग्रोस्मार्ट",
    subtitle: "एआई-आधारित फसल अनुशंसा",
    login: "लॉगिन",
    register: "पंजीकरण",
    logout: "लॉगआउट",
    location: "स्थान (राज्य/जिला)",
    soilType: "मिट्टी का प्रकार",
    soilMoisture: "मिट्टी की नमी (%)",
    temperature: "तापमान (°C)",
    rainfall: "वर्षा (मिमी)",
    humidity: "आर्द्रता (%)",
    waterResources: "जल संसाधन",
    budget: "बजट स्तर",
    riskTolerance: "जोखिम सहनशीलता",
    getRecommendation: "अनुशंसा प्राप्त करें",
    history: "इतिहास",
    dashboard: "डैशबोर्ड",
    recommendedCrop: "अनुशंसित फसल",
    confidence: "आत्मविश्वास",
    yield: "अपेक्षित उपज",
    risk: "जोखिम स्तर",
    accuracyComparison: "मॉडल सटीकता तुलना",
    downloadPDF: "रिपोर्ट डाउनलोड करें",
    language: "भाषा",
    low: "कम",
    medium: "मध्यम",
    high: "उच्च",
    loamy: "दोमट",
    clay: "मिट्टी",
    sandy: "रेतीली",
    silt: "गाद",
    peaty: "पीट",
    chalky: "चाक"
  }
};

export type Language = 'en' | 'hi';

export function useI18n() {
  const [lang, setLang] = useState<Language>(() => {
    const saved = localStorage.getItem('lang');
    return (saved as Language) || 'en';
  });

  useEffect(() => {
    localStorage.setItem('lang', lang);
  }, [lang]);

  const t = (key: keyof typeof translations['en']) => {
    return translations[lang][key] || translations['en'][key];
  };

  return { t, lang, setLang };
}
