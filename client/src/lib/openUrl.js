import { Capacitor } from '@capacitor/core';
import { Browser } from '@capacitor/browser';

/**
 * Opens a store search URL:
 * - On Android (Capacitor): opens a native Chrome Custom Tab right inside the app
 *   so logins, pincode, and session cookies work seamlessly.
 * - On Web: opens in a new browser tab.
 */
export async function openStoreUrl(url, toolbarColor = '#0f172a') {
  if (Capacitor.isNativePlatform()) {
    await Browser.open({ url, toolbarColor });
    return;
  }
  window.open(url, '_blank', 'noopener,noreferrer');
}
