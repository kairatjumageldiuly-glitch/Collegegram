import i18n from '@/locales';
export type ProfileDraft = {
  username: string;
  name: string;
  bio: string;
  website: string;
  location: string;
  college?: string;
  photoUri?: string;
};

export function validateProfile(draft: ProfileDraft): string | null {
  if (!/^[a-zA-Z0-9_.]{3,30}$/.test(draft.username.trim())) return i18n.t("extra.use330LettersNumbersDotsOr");
  if (!draft.name.trim()) return i18n.t("extra.pleaseEnterADisplayName");
  if (draft.name.trim().length > 60) return i18n.t("extra.keepYourDisplayNameUnder60Characters");
  if ((draft.college?.trim().length ?? 0) > 100) return i18n.t('profile.collegeTooLong');
  if (draft.bio.length > 150) return i18n.t("extra.keepYourBioWithin150Characters");
  if (draft.website.trim()) {
    try {
      const url = new URL(draft.website.trim());
      if (!['https:', 'http:'].includes(url.protocol) || !url.hostname.includes('.')) return i18n.t("extra.enterAFullWebsiteUrlSuchAs");
    } catch { return i18n.t("extra.enterAFullWebsiteUrlSuchAs"); }
  }
  return null;
}
