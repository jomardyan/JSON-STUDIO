import { describe, expect, it } from 'vitest';
import { getTranslation } from '../i18n';

describe('privacy notice', () => {
  it.each(['en', 'pl', 'de', 'es', 'fr'] as const)('explains page measurement in %s', (lang) => {
    const { privacyText, faq1A } = getTranslation(lang);
    expect(privacyText).toContain('Google Analytics 4');
    expect(privacyText).toMatch(/cookie/i);
    expect(faq1A).toContain('Google Analytics');
  });
});
