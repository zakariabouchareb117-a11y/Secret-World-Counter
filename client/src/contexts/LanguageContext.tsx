import { createContext, useContext, useState, useEffect } from "react";

type Lang = "ar" | "tr";

interface Translations {
  appName: string;
  tagline: string;
  login: string;
  email: string;
  password: string;
  enter: string;
  checking: string;
  wrongCredentials: string;
  chooseDisplayName: string;
  displayNamePlaceholder: string;
  saveAndEnter: string;
  home: string;
  notes: string;
  moments: string;
  wishes: string;
  chat: string;
  settings: string;
  logout: string;
  ourJourney: string;
  since: string;
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
  loveCounter: string;
  privateNotes: string;
  writeNote: string;
  addNote: string;
  noNotes: string;
  ourWishes: string;
  addWish: string;
  noWishes: string;
  wishPlaceholder: string;
  beautifulMoments: string;
  addMoment: string;
  momentTitle: string;
  momentDesc: string;
  saveMoment: string;
  noMoments: string;
  likes: string;
  comment: string;
  addComment: string;
  privateChat: string;
  typeMessage: string;
  noMessages: string;
  settingsTitle: string;
  displayName: string;
  language: string;
  arabic: string;
  turkish: string;
  saveSettings: string;
  saved: string;
  confirmLogout: string;
  by: string;
  delete: string;
  cancel: string;
  imageUrl: string;
}

const ar: Translations = {
  appName: "عالمنا السري",
  tagline: "فضاؤنا الخاص 💙💛",
  login: "تسجيل الدخول",
  email: "البريد الإلكتروني",
  password: "كلمة السر",
  enter: "دخول",
  checking: "جارٍ التحقق...",
  wrongCredentials: "❌ البريد أو كلمة السر غير صحيحة",
  chooseDisplayName: "ما اسمك؟ 💙",
  displayNamePlaceholder: "زكريا أو إخلاص...",
  saveAndEnter: "احفظ وادخل",
  home: "الرئيسية",
  notes: "مذكراتنا",
  moments: "لحظاتنا",
  wishes: "أمنياتنا",
  chat: "دردشتنا",
  settings: "الإعدادات",
  logout: "تسجيل الخروج",
  ourJourney: "رحلتنا 💙💛",
  since: "منذ 20 أكتوبر 2024",
  days: "يوم",
  hours: "ساعة",
  minutes: "دقيقة",
  seconds: "ثانية",
  loveCounter: "عدّاد الحب",
  privateNotes: "مذكراتنا الخاصة",
  writeNote: "اكتب مذكرتك هنا...",
  addNote: "إضافة مذكرة",
  noNotes: "لا توجد مذكرات بعد. اكتب شيئاً جميلاً!",
  ourWishes: "أمنياتنا",
  addWish: "أضف أمنية",
  noWishes: "لا توجد أمنيات بعد. تمنَّ شيئاً! ✨",
  wishPlaceholder: "أتمنى...",
  beautifulMoments: "لحظاتنا الجميلة",
  addMoment: "إضافة لحظة",
  momentTitle: "عنوان اللحظة",
  momentDesc: "الوصف...",
  saveMoment: "حفظ اللحظة",
  noMoments: "لا توجد لحظات بعد. أضف أول لحظة!",
  likes: "إعجاب",
  comment: "تعليق",
  addComment: "أضف تعليقاً...",
  privateChat: "دردشتنا الخاصة",
  typeMessage: "اكتب رسالتك...",
  noMessages: "ابدأ المحادثة... 💬",
  settingsTitle: "الإعدادات",
  displayName: "اسم العرض",
  language: "اللغة",
  arabic: "العربية",
  turkish: "التركية",
  saveSettings: "حفظ الإعدادات",
  saved: "تم الحفظ!",
  confirmLogout: "هل تريد تسجيل الخروج؟",
  by: "بقلم",
  delete: "حذف",
  cancel: "إلغاء",
  imageUrl: "رابط الصورة (اختياري)",
};

const tr: Translations = {
  appName: "Gizli Dünyamız",
  tagline: "Özel alanımız 💙💛",
  login: "Giriş Yap",
  email: "E-posta",
  password: "Şifre",
  enter: "Giriş",
  checking: "Kontrol ediliyor...",
  wrongCredentials: "❌ E-posta veya şifre hatalı",
  chooseDisplayName: "Adın ne? 💙",
  displayNamePlaceholder: "Zakaria veya İkhlas...",
  saveAndEnter: "Kaydet ve Gir",
  home: "Ana Sayfa",
  notes: "Notlarımız",
  moments: "Anlarımız",
  wishes: "Dileklerimiz",
  chat: "Sohbetimiz",
  settings: "Ayarlar",
  logout: "Çıkış Yap",
  ourJourney: "Yolculuğumuz 💙💛",
  since: "20 Ekim 2024'ten beri",
  days: "Gün",
  hours: "Saat",
  minutes: "Dakika",
  seconds: "Saniye",
  loveCounter: "Aşk Sayacı",
  privateNotes: "Özel Notlarımız",
  writeNote: "Notunu buraya yaz...",
  addNote: "Not Ekle",
  noNotes: "Henüz not yok. Güzel bir şeyler yaz!",
  ourWishes: "Dileklerimiz",
  addWish: "Dilek Ekle",
  noWishes: "Henüz dilek yok. Bir şeyler dile! ✨",
  wishPlaceholder: "Diliyorum ki...",
  beautifulMoments: "Güzel Anlarımız",
  addMoment: "An Ekle",
  momentTitle: "An Başlığı",
  momentDesc: "Açıklama...",
  saveMoment: "Anı Kaydet",
  noMoments: "Henüz an yok. İlk anı ekle!",
  likes: "Beğeni",
  comment: "Yorum",
  addComment: "Yorum ekle...",
  privateChat: "Özel Sohbetimiz",
  typeMessage: "Mesajını yaz...",
  noMessages: "Konuşmayı başlat... 💬",
  settingsTitle: "Ayarlar",
  displayName: "Görünen Ad",
  language: "Dil",
  arabic: "Arapça",
  turkish: "Türkçe",
  saveSettings: "Ayarları Kaydet",
  saved: "Kaydedildi!",
  confirmLogout: "Çıkış yapmak istiyor musun?",
  by: "Yazan:",
  delete: "Sil",
  cancel: "İptal",
  imageUrl: "Görsel URL (isteğe bağlı)",
};

interface LangContextType {
  lang: Lang;
  t: Translations;
  setLang: (l: Lang) => void;
  displayName: string;
  setDisplayName: (n: string) => void;
}

const LangContext = createContext<LangContextType>({
  lang: "ar",
  t: ar,
  setLang: () => {},
  displayName: "",
  setDisplayName: () => {},
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => (localStorage.getItem("lang") as Lang) || "ar");
  const [displayName, setDisplayNameState] = useState(() => localStorage.getItem("displayName") || "");

  const setLang = (l: Lang) => {
    setLangState(l);
    localStorage.setItem("lang", l);
    document.documentElement.lang = l;
    document.documentElement.dir = l === "ar" ? "rtl" : "ltr";
  };

  const setDisplayName = (n: string) => {
    setDisplayNameState(n);
    localStorage.setItem("displayName", n);
  };

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);

  return (
    <LangContext.Provider value={{ lang, t: lang === "ar" ? ar : tr, setLang, displayName, setDisplayName }}>
      {children}
    </LangContext.Provider>
  );
}

export function useLang() {
  return useContext(LangContext);
}
