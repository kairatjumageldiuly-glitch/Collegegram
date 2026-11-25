import i18n from '@/locales';
import { isClerkAPIResponseError } from '@clerk/expo';

export function authErrorMessage(error: unknown): string | null {
  if (typeof error === 'object' && error !== null && 'code' in error &&
      ['ERR_REQUEST_CANCELED', 'ERR_CANCELED', 'SIGN_IN_CANCELLED'].includes(String(error.code))) {
    return null;
  }
  if (isClerkAPIResponseError(error)) {
    return error.errors[0]?.longMessage ?? error.errors[0]?.message ?? i18n.t("extra.signInCouldNotBeCompletedPlease");
  }
  return i18n.t("extra.weCouldnTConnectToSignIn");
}
