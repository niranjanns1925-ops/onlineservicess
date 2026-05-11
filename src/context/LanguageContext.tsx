import React, { createContext, useContext, useState, useEffect } from 'react';
import { Language } from '../types';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const translations: Record<Language, Record<string, string>> = {
  en: {
    'nav.home': 'Home',
    'nav.services': 'Services',
    'nav.track': 'Track Status',
    'nav.login': 'Login',
    'nav.dashboard': 'Dashboard',
    'nav.admin': 'Admin Portal',
    'hero.title': 'Reliable Service Assistance for Tamil Nadu Residents',
    'hero.subtitle': 'Apply securely, upload documents, and track your service requests with ease.',
    'hero.cta.login': 'Login with Gmail',
    'hero.cta.services': 'View Services',
    'hero.cta.track': 'Track Application',
    'home.disclaimer': 'This is a private service assistance platform and not an official government website unless explicitly authorized.',
    'status.submitted': 'Submitted',
    'status.under_review': 'Under Review',
    'status.need_more_documents': 'Need More Documents',
    'status.accepted': 'Accepted',
    'status.rejected': 'Rejected',
    'status.completed': 'Completed',
    'footer.privacy': 'Privacy Policy',
    'footer.terms': 'Terms of Service',
    'footer.contact': 'Contact'
  },
  ta: {
    'nav.home': 'முகப்பு',
    'nav.services': 'சேவைகள்',
    'nav.track': 'நிலை கண்காணிப்பு',
    'nav.login': 'உள்நுழைய',
    'nav.dashboard': 'டாஷ்போர்டு',
    'nav.admin': 'நிர்வாக போர்டல்',
    'hero.title': 'தமிழ்நாடு குடியிருப்பாளர்களுக்கான நம்பகமான சேவை உதவி',
    'hero.subtitle': 'பாதுகாப்பாக விண்ணப்பிக்கவும், ஆவணங்களைப் பதிவேற்றவும் மற்றும் உங்கள் சேவை கோரிக்கைகளை எளிதாகக் கண்காணிக்கவும்.',
    'hero.cta.login': 'ஜிமெயில் மூலம் உள்நுழைக',
    'hero.cta.services': 'சேவைகளைப் பார்க்கவும்',
    'hero.cta.track': 'விண்ணப்பத்தைப் பின்தொடரவும்',
    'home.disclaimer': 'இது ஒரு தனியார் சேவை உதவி தளமாகும், மேலும் அதிகாரப்பூர்வமாக அங்கீகரிக்கப்படாவிட்டால் இது அதிகாரப்பூர்வ அரசு வலைத்தளம் அல்ல.',
    'status.submitted': 'சமர்ப்பிக்கப்பட்டது',
    'status.under_review': 'பரிசீலனையில் உள்ளது',
    'status.need_more_documents': 'கூடுதல் ஆவணங்கள் தேவை',
    'status.accepted': 'ஏற்கப்பட்டது',
    'status.rejected': 'நிராகரிக்கப்பட்டது',
    'status.completed': 'முடிக்கப்பட்டது',
    'footer.privacy': 'தனியுரிமைக் கொள்கை',
    'footer.terms': 'சேவை விதிமுறைகள்',
    'footer.contact': 'தொடர்பு'
  }
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>(() => {
      const saved = localStorage.getItem('app_lang');
      return (saved as Language) || 'en';
  });

  useEffect(() => {
    localStorage.setItem('app_lang', language);
  }, [language]);

  const t = (key: string) => {
    return translations[language][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used within LanguageProvider');
  return context;
};
