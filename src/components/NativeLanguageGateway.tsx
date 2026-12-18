import React, { useMemo, useState } from 'react';
import { FaArrowRight, FaGlobe } from 'react-icons/fa';

export interface NativeLanguageOption {
  code: string;
  nativeName: string;
  englishName: string;
  learnEnglishCta: string;
  detectedBanner: string;
  rtl?: boolean;
}

export const NATIVE_LANGUAGE_OPTIONS: ReadonlyArray<NativeLanguageOption> = [
  {
    code: 'es',
    nativeName: 'Español',
    englishName: 'Spanish',
    learnEnglishCta: 'Aprender inglés',
    detectedBanner: 'Aprende inglés en español — Curso completo con 450+ palabras, gramática y audio',
  },
  {
    code: 'fr',
    nativeName: 'Français',
    englishName: 'French',
    learnEnglishCta: "Apprendre l'anglais",
    detectedBanner: "Apprenez l'anglais en français — 450+ mots, grammaire et audio natif",
  },
  {
    code: 'de',
    nativeName: 'Deutsch',
    englishName: 'German',
    learnEnglishCta: 'Englisch lernen',
    detectedBanner: 'Englisch auf Deutsch lernen — 450+ Wörter, Grammatik & Studio-Audio',
  },
  {
    code: 'pt',
    nativeName: 'Português',
    englishName: 'Portuguese',
    learnEnglishCta: 'Aprender inglês',
    detectedBanner: 'Aprenda inglês em português — 450+ palavras, gramática e áudio nativo',
  },
  {
    code: 'ru',
    nativeName: 'Русский',
    englishName: 'Russian',
    learnEnglishCta: 'Учить английский',
    detectedBanner: 'Учите английский на русском — 450+ слов, грамматика и озвучка',
  },
  {
    code: 'zh',
    nativeName: '中文',
    englishName: 'Chinese',
    learnEnglishCta: '学英语',
    detectedBanner: '用中文学英语 — 450+ 核心词汇、语法闪卡与母语发音',
  },
  {
    code: 'ja',
    nativeName: '日本語',
    englishName: 'Japanese',
    learnEnglishCta: '英語を学ぶ',
    detectedBanner: '日本語で英語を学ぶ — 450語以上・文法カード・ネイティブ音声',
  },
  {
    code: 'ko',
    nativeName: '한국어',
    englishName: 'Korean',
    learnEnglishCta: '영어 배우기',
    detectedBanner: '한국어로 영어 배우기 — 450+ 필수 단어, 문법 카드 및 원어민 음성',
  },
  {
    code: 'ar',
    nativeName: 'العربية',
    englishName: 'Arabic',
    learnEnglishCta: 'تعلّم الإنجليزية',
    detectedBanner: 'تعلّم الإنجليزية بالعربية — أكثر من 450 كلمة وقواعد ونطق صوتي',
    rtl: true,
  },
  {
    code: 'hi',
    nativeName: 'हिन्दी',
    englishName: 'Hindi',
    learnEnglishCta: 'अंग्रेज़ी सीखें',
    detectedBanner: 'हिन्दी में अंग्रेज़ी सीखें — 450+ शब्द, व्याकरण और मूल ऑडियो',
  },
  {
    code: 'tr',
    nativeName: 'Türkçe',
    englishName: 'Turkish',
    learnEnglishCta: 'İngilizce öğren',
    detectedBanner: 'Türkçe ile İngilizce öğren — 450+ kelime, dilbilgisi ve sesli telaffuz',
  },
  {
    code: 'id',
    nativeName: 'Bahasa Indonesia',
    englishName: 'Indonesian',
    learnEnglishCta: 'Belajar bahasa Inggris',
    detectedBanner: 'Belajar bahasa Inggris dalam bahasa Indonesia — 450+ kata, tata bahasa & audio',
  },
  {
    code: 'bn',
    nativeName: 'বাংলা',
    englishName: 'Bengali',
    learnEnglishCta: 'ইংরেজি শিখুন',
    detectedBanner: 'বাংলায় ইংরেজি শিখুন — ৪৫০+ শব্দ, ব্যাকরণ ও স্বাভাবিক উচ্চারণ',
  },
  {
    code: 'ur',
    nativeName: 'اردو',
    englishName: 'Urdu',
    learnEnglishCta: 'انگریزی سیکھیں',
    detectedBanner: 'اردو میں انگریزی سیکھیں — 450+ الفاظ، گرامر اور مستند آڈیو',
    rtl: true,
  },
];

const SECTION_TO_HUB_SLUG: Record<string, string> = {
  alphabet: '',
  phrases: '/phrases',
  numbers: '/numbers',
  words: '/words',
  quiz: '/quiz',
};

export const buildHubEnglishUrl = (fromLangCode: string, activeSection: string = 'alphabet'): string => {
  const safeCode = NATIVE_LANGUAGE_OPTIONS.some((l) => l.code === fromLangCode) ? fromLangCode : 'es';
  const suffix = Object.prototype.hasOwnProperty.call(SECTION_TO_HUB_SLUG, activeSection)
    ? SECTION_TO_HUB_SLUG[activeSection]
    : '';
  return `https://basiclanguage.school/learn/en${suffix}?from=${safeCode}`;
};

export const detectNativeLanguageOption = (): NativeLanguageOption | null => {
  if (typeof navigator === 'undefined') return null;
  const candidates: string[] = [];
  if (Array.isArray(navigator.languages)) candidates.push(...navigator.languages);
  if (navigator.language) candidates.push(navigator.language);

  for (const raw of candidates) {
    if (!raw || typeof raw !== 'string') continue;
    const primary = raw.toLowerCase().trim().replace(/_/g, '-').split('-')[0];
    const normalized = primary === 'in' ? 'id' : primary;
    if (normalized === 'en') return null;
    const match = NATIVE_LANGUAGE_OPTIONS.find((opt) => opt.code === normalized);
    if (match) return match;
  }
  return null;
};

interface NativeLanguageGatewayProps {
  activeSection: string;
}

const NativeLanguageGateway: React.FC<NativeLanguageGatewayProps> = ({ activeSection }) => {
  const detectedLang = useMemo(() => detectNativeLanguageOption(), []);
  const [selectedLang, setSelectedLang] = useState<string>(detectedLang?.code || 'es');

  if (activeSection === 'privacy' || activeSection === 'terms') {
    return null;
  }

  const isCompact = activeSection !== 'alphabet';

  if (isCompact) {
    const selectedMeta =
      NATIVE_LANGUAGE_OPTIONS.find((l) => l.code === selectedLang) || NATIVE_LANGUAGE_OPTIONS[0];
    return (
      <section className="esl-gateway-compact" aria-label="Learn English with native-language translations">
        <div className="esl-compact-text">
          <FaGlobe className="esl-compact-icon" aria-hidden="true" />
          <span>
            Want translations &amp; grammar in your native language?
          </span>
        </div>
        <div className="esl-compact-controls">
          <label htmlFor="esl-compact-lang-select" className="visually-hidden">
            Choose your native language
          </label>
          <select
            id="esl-compact-lang-select"
            className="esl-compact-select"
            value={selectedLang}
            onChange={(e) => setSelectedLang(e.target.value)}
          >
            {NATIVE_LANGUAGE_OPTIONS.map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.nativeName} ({lang.englishName})
              </option>
            ))}
          </select>
          <a
            href={buildHubEnglishUrl(selectedMeta.code, activeSection)}
            rel="noopener noreferrer"
            className="esl-compact-go-btn"
          >
            <span>Open on Basic Language School</span>
            <FaArrowRight aria-hidden="true" className="esl-arrow-icon" />
          </a>
        </div>
      </section>
    );
  }

  return (
    <section
      className="esl-gateway"
      aria-labelledby="esl-gateway-title"
      data-testid="esl-native-gateway"
    >
      <div className="esl-gateway-header">
        <div className="esl-gateway-badge">
          <FaGlobe aria-hidden="true" />
          <span>Full English Course · 450+ Words · Grammar · 14 Native Languages</span>
        </div>
        <h2 id="esl-gateway-title" className="esl-gateway-title">
          What language do you speak?
        </h2>
        <p className="esl-gateway-subtitle">
          Pick your native language to learn English with translations, interactive grammar flashcards,
          multiple-choice quizzes, and studio audio on <strong>Basic Language School</strong>.
        </p>
      </div>

      {detectedLang && (
        <a
          href={buildHubEnglishUrl(detectedLang.code, 'alphabet')}
          rel="noopener noreferrer"
          className="esl-gateway-detected"
          lang={detectedLang.code}
          dir={detectedLang.rtl ? 'rtl' : 'ltr'}
          data-testid="esl-detected-cta"
        >
          <span className="esl-detected-text">{detectedLang.detectedBanner}</span>
          <span className="esl-detected-action">
            <span>{detectedLang.learnEnglishCta}</span>
            <FaArrowRight aria-hidden="true" className="esl-arrow-icon" />
          </span>
        </a>
      )}

      <ul className="esl-gateway-grid" aria-label="Choose your native language to learn English">
        {NATIVE_LANGUAGE_OPTIONS.map((lang) => {
          const isDetected = detectedLang?.code === lang.code;
          return (
            <li key={lang.code} className="esl-lang-item">
              <a
                href={buildHubEnglishUrl(lang.code, 'alphabet')}
                rel="noopener noreferrer"
                className={`esl-lang-card ${isDetected ? 'is-detected' : ''}`}
                lang={lang.code}
                dir={lang.rtl ? 'rtl' : 'ltr'}
              >
                <span className="esl-lang-card-main">
                  <span className="esl-lang-native">{lang.nativeName}</span>
                  <span className="esl-lang-cta">{lang.learnEnglishCta}</span>
                </span>
                <FaArrowRight aria-hidden="true" className="esl-lang-arrow" />
              </a>
            </li>
          );
        })}
      </ul>

      <div className="esl-gateway-footer">
        <span className="esl-immersion-bridge">
          Already read basic English? Continue below for <strong>English-only immersion &amp; dialogue practice</strong>.
        </span>
      </div>
    </section>
  );
};

export default NativeLanguageGateway;
