import axios from 'axios';

// Using Google Translate API (you can replace with your preferred service)
export const translateText = async (text: string, targetLanguage: string, sourceLanguage: string = 'auto') => {
  try {
    // Detect source language if 'auto' is specified
    let detectedSource = sourceLanguage;
    if (sourceLanguage === 'auto' || sourceLanguage === '') {
      detectedSource = await detectLanguage(text);
    }

    // Note: For production, use official Google Translate API
    // This is a simple example using a free API alternative
    const response = await axios.get('https://api.mymemory.translated.net/get', {
      params: {
        q: text,
        langpair: `${detectedSource}|${targetLanguage}`
      }
    });

    return response.data.responseData.translatedText;
  } catch (error) {
    console.error('Translation error:', error);
    return text; // Return original text if translation fails
  }
};

export const detectLanguage = async (text: string) => {
  try {
    // Use the API's language detection by making a request with auto detection
    const response = await axios.get('https://api.mymemory.translated.net/get', {
      params: {
        q: text,
        langpair: 'en|en' // Use same language pair to trigger detection
      }
    });

    // The API returns detected language in the response
    const detectedLang = response.data?.responseData?.detectedLanguage;
    if (detectedLang && detectedLang !== 'und') { // 'und' means undetermined
      return detectedLang.split('-')[0]; // Take the main language code (e.g., 'en-US' -> 'en')
    }

    // Fallback: simple heuristic based on common characters
    if (/[а-яё]/i.test(text)) return 'ru';
    if (/[一-龯]/i.test(text)) return 'zh';
    if (/[ぁ-んァ-ン]/i.test(text)) return 'ja';
    if (/[가-힣]/i.test(text)) return 'ko';
    if (/[àáâãäåæçèéêëìíîïðñòóôõö÷øùúûüýþÿ]/i.test(text)) return 'fr';
    if (/[áéíóúüñ]/i.test(text)) return 'es';
    if (/[àèéìíîòóùú]/i.test(text)) return 'it';
    if (/[äöüß]/i.test(text)) return 'de';

    return 'en'; // Default to English
  } catch (error) {
    console.error('Language detection error:', error);
    return 'en';
  }
};
