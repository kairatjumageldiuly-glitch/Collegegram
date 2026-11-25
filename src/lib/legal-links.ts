import { Alert } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import { legalUrl } from './config';

const legalUrls = {
  'Privacy Policy': legalUrl('EXPO_PUBLIC_PRIVACY_POLICY_URL', process.env.EXPO_PUBLIC_PRIVACY_POLICY_URL),
  'Terms of Service': legalUrl('EXPO_PUBLIC_TERMS_OF_SERVICE_URL', process.env.EXPO_PUBLIC_TERMS_OF_SERVICE_URL),
} as const;

export async function openLegalDocument(document: keyof typeof legalUrls) {
  const url = legalUrls[document];
  if (!url) { Alert.alert(`${document} unavailable`, 'Collegegram has not configured this document yet.'); return; }
  try {
    await WebBrowser.openBrowserAsync(url, {
      presentationStyle: WebBrowser.WebBrowserPresentationStyle.PAGE_SHEET,
      dismissButtonStyle: 'done',
      controlsColor: '#007AFF',
      toolbarColor: '#FCFDFE',
    });
  } catch {
    Alert.alert(`Unable to open ${document}`, 'Please try again or open this address in your browser:\n' + url);
  }
}
