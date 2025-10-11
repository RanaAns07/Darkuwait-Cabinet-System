// capacitor.config.ts
import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.dar-kuwait.app',
  appName: 'DAR',
  webDir: 'dist', 
  server: {
    url: 'https://platform.dar-kuwait.com'
  },
  ios: {
    limitsNavigationsToAppBoundDomains: true
  },
  plugins: {
    ScreenOrientation: {
      orientation: 'landscape'
    }
  }
};

export default config;