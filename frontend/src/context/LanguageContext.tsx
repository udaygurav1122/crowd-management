import React, { createContext, useContext, useState } from 'react';

export type AppLanguage = 'en' | 'ar';

const TRANSLATIONS = {
  en: {
    crowdSolutions: 'Crowd Solutions',
    overview: 'Overview',
    crowdEntries: 'Crowd Entries',
    logout: 'Logout',
    today: 'Today',
    occupancy: 'Occupancy',
    liveOccupancy: 'Live Occupancy',
    todaysFootfall: "Today's Footfall",
    avgDwellTime: 'Avg Dwell Time',
    thanYesterday: 'than yesterday',
    more: 'More',
    less: 'Less',
    same: 'Same',
    noPriorComparison: 'No prior day comparison',
    overallOccupancy: 'Overall Occupancy',
    demographics: 'Demographics',
    chartOfDemographics: 'Chart of Demographics',
    demographicsAnalysis: 'Demographics Analysis',
    totalCrowd: 'Total Crowd',
    males: 'Males',
    females: 'Females',
    male: 'Male',
    female: 'Female',
    time: 'Time',
    count: 'Count',
    name: 'Name',
    sex: 'Sex',
    entry: 'Entry',
    exit: 'Exit',
    dwellTime: 'Dwell Time',
    alerts: 'Alerts',
    clear: 'Clear',
    noAlertsTitle: 'No live alerts yet',
    noAlertsDesc: 'Real-time entry and exit zone alerts from Socket.IO will appear here.',
    showingPage: 'Showing page',
    of: 'of',
    totalRecords: 'total records',
  },
  ar: {
    crowdSolutions: 'حلول الحشود',
    overview: 'نظرة عامة',
    crowdEntries: 'سجلات الدخول',
    logout: 'تسجيل الخروج',
    today: 'اليوم',
    occupancy: 'الإشغال',
    liveOccupancy: 'الإشغال المباشر',
    todaysFootfall: 'زوار اليوم',
    avgDwellTime: 'متوسط مدة البقاء',
    thanYesterday: 'مقارنة بالأمس',
    more: 'أكثر',
    less: 'أقل',
    same: 'نفس',
    noPriorComparison: 'لا توجد مقارنة لليوم السابق',
    overallOccupancy: 'الإشغال الإجمالي',
    demographics: 'التركيبة السكانية',
    chartOfDemographics: 'مخطط التركيبة السكانية',
    demographicsAnalysis: 'تحليل التركيبة السكانية',
    totalCrowd: 'إجمالي الحشد',
    males: 'ذكور',
    females: 'إناث',
    male: 'ذكر',
    female: 'أنثى',
    time: 'الوقت',
    count: 'العدد',
    name: 'الاسم',
    sex: 'الجنس',
    entry: 'الدخول',
    exit: 'الخروج',
    dwellTime: 'مدة البقاء',
    alerts: 'التنبيهات',
    clear: 'مسح',
    noAlertsTitle: 'لا توجد تنبيهات مباشرة بعد',
    noAlertsDesc: 'ستظهر تنبيهات الدخول والخروج الفورية من Socket.IO هنا.',
    showingPage: 'عرض الصفحة',
    of: 'من',
    totalRecords: 'إجمالي السجلات',
  },
} as const;

export type TranslationKey = keyof typeof TRANSLATIONS.en;

interface LanguageContextValue {
  language: AppLanguage;
  setLanguage: (lang: AppLanguage) => void;
  t: (key: TranslationKey) => string;
}

const STORAGE_KEY = 'kloudspot_language';

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [language, setLanguageState] = useState<AppLanguage>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === 'ar' ? 'ar' : 'en';
  });

  const setLanguage = (lang: AppLanguage) => {
    setLanguageState(lang);
    localStorage.setItem(STORAGE_KEY, lang);
  };

  const t = (key: TranslationKey): string => TRANSLATIONS[language][key];

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return ctx;
}
