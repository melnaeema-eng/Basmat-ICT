import { createContext, useContext, useLayoutEffect, useMemo, useState } from "react";
import translations from "./ictTranslations.json";
import "./language.css";

const LanguageContext = createContext(null);
const storageKey = "basmat-ict-language";
const arabicLabels = {
  "START A CONVERSATION": "ابدأ الحوار", "END-TO-END DELIVERY": "تنفيذ متكامل", "SELECTED PROJECTS": "مشاريع مختارة", "Enterprise Networks": "الشبكات المؤسسية", "ELV & Smart Systems": "أنظمة التيار الخفيف والأنظمة الذكية", "Telecom": "الاتصالات", "ELV & Security": "التيار الخفيف والأمن", "Telecom Infrastructure": "البنية التحتية للاتصالات", "Mission-Critical Data Centers": "مراكز البيانات الحرجة", "Engineering & ELV": "الهندسة والتيار الخفيف", "All Rights Reserved.": "جميع الحقوق محفوظة.",
  "REQUEST FOR QUOTATION": "طلب عرض سعر", "FREE CONSULTATION": "استشارة مجانية", "CONTACT US": "تواصل معنا", "ENGINEERING PROJECTS": "المشاريع الهندسية", "PROJECT EXPERIENCE": "خبرة المشاريع", "WHY CHOOSE US": "لماذا نحن", "ICT • DATA CENTER • TELECOM • ELV": "تقنية المعلومات • مراكز البيانات • الاتصالات • التيار الخفيف", "CORE CAPABILITIES": "القدرات الأساسية", "ABOUT BASMAT ICT": "عن بصمة النوابغ",
  "TECHNOLOGY ECOSYSTEM": "منظومة التقنيات", "OUR SERVICES": "خدماتنا",
  "OUR PROJECTS": "مشاريعنا", "WHY BASMAT ICT": "لماذا بصمة النوابغ",
  "CRM Dashboard": "لوحة علاقات العملاء", "Sales Pipeline": "مسار المبيعات",
  "Operations Dashboard": "لوحة العمليات", "Networking & Infrastructure": "الشبكات والبنية التحتية",
  "Cyber Security": "الأمن السيبراني", "Data Center & Compute": "مراكز البيانات والخوادم",
  "Structured Cabling & Fiber": "الكابلات المنظمة والألياف",
  "ICT Infrastructure": "البنية التحتية لتقنية المعلومات", "Information Technology": "تقنية المعلومات",
  "Cloud Solutions": "الحلول السحابية", "Data Centers": "مراكز البيانات",
  "Enterprise Networking": "الشبكات المؤسسية", "Engineering Consultancy": "الاستشارات الهندسية",
  "Smart Buildings & ELV": "المباني الذكية وأنظمة التيار الخفيف",
  "Shop Drawing": "مخططات تنفيذية", "Material Submittal": "اعتماد مواد",
  "Method Statement": "منهجية العمل", "Specification": "المواصفات",
  "As-Built Drawing": "مخططات حسب التنفيذ", "Site Photos": "صور الموقع", "Other": "أخرى",
  "Not accepted yet / لم تعتمد بعد": "لم تعتمد بعد",
  "Invoice No.": "رقم الفاتورة", "Verification Code": "رمز التحقق",
  "Customer": "العميل", "Company": "الشركة", "Issue Date": "تاريخ الإصدار",
  "Due Date": "تاريخ الاستحقاق", "Status": "الحالة", "Total": "الإجمالي",
  "Customer Acceptance": "اعتماد العميل", "Quotation No.": "رقم العرض",
  "Subject": "الموضوع", "Valid Until": "صالح حتى",
  "Total including VAT": "الإجمالي شامل الضريبة",
};
function initialLanguage() {
  try { return localStorage.getItem(storageKey) === "en" ? "en" : "ar"; }
  catch { return "ar"; }
}
const normalize = text => text.trim().replace(/\s+/g, " ");
export function translateText(value, language) {
  if (typeof value !== "string" || !value.trim()) return value;
  const key = normalize(value);
  const mapped = language === "en" ? translations[key] : arabicLabels[key];
  if (mapped !== undefined) return mapped;
  if (language === "ar" && key.includes(" / ") && translations[key]) {
    const parts = key.split(" / ");
    const arabic = parts.find(part => /[\u0600-\u06ff]/.test(part));
    if (arabic) return arabic;
  }
  return value;
}
export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(initialLanguage);
  const direction = language === "ar" ? "rtl" : "ltr";
  useLayoutEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = direction;
    document.title = language === "ar" ? "بصمة النوابغ | ICT" : "Basmat Alnawabigh | ICT";
    try { localStorage.setItem(storageKey, language); } catch {}
  }, [language, direction]);
  const context = useMemo(() => ({ language, direction, setLanguage, t: value => translateText(value, language) }), [language, direction]);
  return <LanguageContext.Provider value={context}>{children}</LanguageContext.Provider>;
}
export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("LanguageProvider is required");
  return context;
}
export function LanguageSwitch({ floating = false }) {
  const { language, setLanguage } = useLanguage();
  return <div className={floating ? "ict-language-switch ict-language-floating" : "ict-language-switch"} role="group" aria-label={language === "ar" ? "لغة العرض" : "Display language"} dir="ltr">
    <button type="button" lang="ar" aria-pressed={language === "ar"} onClick={() => setLanguage("ar")}>العربية</button>
    <button type="button" lang="en" aria-pressed={language === "en"} onClick={() => setLanguage("en")}>English</button>
  </div>;
}
