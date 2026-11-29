import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.nexora.erp',
  appName: 'NEXORA',
  webDir: 'dist',
  android: {
    allowMixedContent: true,
    backgroundColor: '#0B0D14',
  },
  server: {
    androidScheme: 'https',
  },
};

export default config;
