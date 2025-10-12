/**
 * Centralized translation system for easier management of multilingual text
 */

export interface TranslationDictionary {
  [key: string]: string;
}

// Define types for our translations
export interface Translations {
  [language: string]: TranslationDictionary;
}

// Define translations for both English and Arabic
export const translations: Translations = {
  English: {
    // Common UI elements
    select_language: "SELECT YOUR LANGUAGE",
    recommended: "Recommended",
    confirm: "Confirm",
    cancel: "Cancel",
    save: "Save",
    continue: "Continue",
    back: "Back",
    
    // Language names
    language_english: "English",
    language_arabic: "Arabic",
    
    // Application-specific texts
    welcome: "Welcome to DAR Platform",
    welcome_message: "Design your perfect space with our easy-to-use platform.",
    
    // Error messages
    error_generic: "An error occurred. Please try again.",
    error_loading: "Error loading data. Please refresh the page.",
    
    // Success messages
    success_saved: "Successfully saved!",
    success_updated: "Successfully updated!",
  },
  
  Arabic: {
    // Common UI elements
    select_language: "اختر لغتك",
    recommended: "موصى به",
    confirm: "تأكيد",
    cancel: "إلغاء",
    save: "حفظ",
    continue: "متابعة",
    back: "رجوع",
    
    // Language names
    language_english: "الإنجليزية",
    language_arabic: "العربية",
    
    // Application-specific texts
    welcome: "مرحبًا بك في منصة دار",
    welcome_message: "صمم مساحتك المثالية باستخدام منصتنا سهلة الاستخدام.",
    
    // Error messages
    error_generic: "حدث خطأ. يرجى المحاولة مرة أخرى.",
    error_loading: "خطأ في تحميل البيانات. يرجى تحديث الصفحة.",
    
    // Success messages
    success_saved: "تم الحفظ بنجاح!",
    success_updated: "تم التحديث بنجاح!",
  }
};

/**
 * Get a translation for a given key in the specified language
 * @param key The translation key
 * @param language The language to use
 * @param fallback Optional fallback text if translation is not found
 * @returns Translated text or fallback or key
 */
export function getTranslation(key: string, language: string = 'English', fallback?: string): string {
  try {
    // Get the dictionary for the specified language or fall back to English
    const dictionary = translations[language] || translations['English'];
    
    // Return the translation if it exists
    if (dictionary[key]) {
      return dictionary[key];
    }
    
    // Return fallback text if provided
    if (fallback) {
      return fallback;
    }
    
    // Return the key itself as a last resort
    return key;
  } catch (error) {
    console.error(`Translation error for key "${key}"`, error);
    return fallback || key;
  }
}

/**
 * A hook to get translations based on the current language in the store
 * @param currentLanguage Current language from the store
 * @returns A function to get translations
 */
export function createTranslator(currentLanguage: string) {
  return (key: string, fallback?: string): string => {
    return getTranslation(key, currentLanguage, fallback);
  };
}
