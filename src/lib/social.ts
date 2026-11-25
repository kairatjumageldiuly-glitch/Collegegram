import i18n from '@/locales';
import { ConvexError, type Infer } from 'convex/values';
import type { postView, profileView } from '../../convex/lib/views';
import { convexSiteUrl } from './config';
export { api } from '../../convex/_generated/api';
export type { Id } from '../../convex/_generated/dataModel';
export type SocialPost = Infer<typeof postView>;
export type SocialProfile = Infer<typeof profileView>;
export const siteUrl = convexSiteUrl.toString().replace(/\/$/, '');
export function errorMessage(error: unknown) {
  return error instanceof ConvexError && typeof error.data === 'string' ? error.data : i18n.t("common.error");
}
export const palette = { ink: '#0D1529', muted: '#7C879F', blue: '#087EFF', background: '#FCFDFE', border: '#EEF1F5' };
