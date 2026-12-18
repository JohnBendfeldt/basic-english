import React from 'react';
import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import axe from 'axe-core';
import NativeLanguageGateway, {
  NATIVE_LANGUAGE_OPTIONS,
  buildHubEnglishUrl,
  detectNativeLanguageOption,
} from '../components/NativeLanguageGateway';

const originalLanguage = navigator.language;
const originalLanguages = navigator.languages;

const mockNavigatorLanguages = (language: string, languages: string[]) => {
  Object.defineProperty(navigator, 'language', { value: language, configurable: true });
  Object.defineProperty(navigator, 'languages', { value: languages, configurable: true });
};

describe('NativeLanguageGateway - Option A ESL Forwarder to basiclanguage.school', () => {
  afterEach(() => {
    Object.defineProperty(navigator, 'language', { value: originalLanguage, configurable: true });
    Object.defineProperty(navigator, 'languages', { value: originalLanguages, configurable: true });
  });

  it('builds exact section-preserving URLs pointing to basiclanguage.school/learn/en?from=<lang>', () => {
    expect(buildHubEnglishUrl('es', 'alphabet')).toBe('https://basiclanguage.school/learn/en?from=es');
    expect(buildHubEnglishUrl('ru', 'phrases')).toBe('https://basiclanguage.school/learn/en/phrases?from=ru');
    expect(buildHubEnglishUrl('ja', 'words')).toBe('https://basiclanguage.school/learn/en/words?from=ja');
    expect(buildHubEnglishUrl('ar', 'numbers')).toBe('https://basiclanguage.school/learn/en/numbers?from=ar');
    expect(buildHubEnglishUrl('ko', 'quiz')).toBe('https://basiclanguage.school/learn/en/quiz?from=ko');
    expect(buildHubEnglishUrl('unknown-code', 'quiz')).toBe('https://basiclanguage.school/learn/en/quiz?from=es');
  });

  it('detects non-English browser locales (including legacy Indonesia code "in") and skips English', () => {
    mockNavigatorLanguages('es-MX', ['es-MX', 'en-US']);
    expect(detectNativeLanguageOption()?.code).toBe('es');

    mockNavigatorLanguages('in-ID', ['in-ID']);
    expect(detectNativeLanguageOption()?.code).toBe('id');

    mockNavigatorLanguages('ar-SA', ['ar-SA']);
    expect(detectNativeLanguageOption()).toMatchObject({ code: 'ar', rtl: true });

    mockNavigatorLanguages('en-US', ['en-US', 'es-ES']);
    expect(detectNativeLanguageOption()).toBeNull();
  });

  it('renders all 14 native-script language cards on the landing page and passes axe WCAG 2.1/2.2 AA', async () => {
    mockNavigatorLanguages('en-US', ['en-US']);
    const { container } = render(<NativeLanguageGateway activeSection="alphabet" />);

    expect(screen.getByTestId('esl-native-gateway')).toBeInTheDocument();
    expect(screen.queryByTestId('esl-detected-cta')).not.toBeInTheDocument();

    const links = screen.getAllByRole('link');
    expect(links).toHaveLength(14);

    for (const opt of NATIVE_LANGUAGE_OPTIONS) {
      const link = links.find(
        (el) => el.getAttribute('href') === `https://basiclanguage.school/learn/en?from=${opt.code}`
      );
      expect(link).toBeTruthy();
      expect(link?.getAttribute('rel')).toBe('noopener noreferrer');
      expect(link?.getAttribute('lang')).toBe(opt.code);
      expect(link?.getAttribute('dir')).toBe(opt.rtl ? 'rtl' : 'ltr');
    }

    const axeResults = await axe.run(container, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
      rules: { 'color-contrast': { enabled: false } },
    });
    expect(axeResults.violations).toEqual([]);
  });

  it('shows a localized RTL detected-language banner when browser locale is Arabic', () => {
    mockNavigatorLanguages('ar-EG', ['ar-EG']);
    render(<NativeLanguageGateway activeSection="alphabet" />);

    const banner = screen.getByTestId('esl-detected-cta');
    expect(banner).toHaveAttribute('href', 'https://basiclanguage.school/learn/en?from=ar');
    expect(banner).toHaveAttribute('dir', 'rtl');
    expect(banner).toHaveAttribute('lang', 'ar');
  });

  it('renders a compact section-preserving forwarder bar on inner tabs and updates href on select', async () => {
    mockNavigatorLanguages('fr-FR', ['fr-FR']);
    const { container } = render(<NativeLanguageGateway activeSection="quiz" />);

    const select = screen.getByLabelText(/Choose your native language/i) as HTMLSelectElement;
    expect(select.value).toBe('fr');

    const goLink = screen.getByRole('link', { name: /Open on Basic Language School/i });
    expect(goLink).toHaveAttribute('href', 'https://basiclanguage.school/learn/en/quiz?from=fr');

    fireEvent.change(select, { target: { value: 'ja' } });
    expect(goLink).toHaveAttribute('href', 'https://basiclanguage.school/learn/en/quiz?from=ja');

    const axeResults = await axe.run(container, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
      rules: { 'color-contrast': { enabled: false } },
    });
    expect(axeResults.violations).toEqual([]);
  });

  it('renders nothing on legal sections (privacy and terms)', () => {
    const { container: c1 } = render(<NativeLanguageGateway activeSection="privacy" />);
    expect(c1.firstChild).toBeNull();

    const { container: c2 } = render(<NativeLanguageGateway activeSection="terms" />);
    expect(c2.firstChild).toBeNull();
  });
});
