import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'de.tapaatapa.app',
  appName: 'Tapa a Tapa',
  webDir: 'dist',
  android: {
    backgroundColor: '#fbf6ec',
  },
  plugins: {
    LocalNotifications: {
      smallIcon: 'ic_stat_oliven',
      iconColor: '#1d4e89',
    },
  },
};

export default config;
