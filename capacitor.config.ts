import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.santa.tracker',
  appName: 'Santa Tracker',
  webDir: 'www',
  server: {
    androidScheme: 'https'
  },
  plugins: {
    Camera: {
      allowEditing: false
    },
    Geolocation: {
      enableHighAccuracy: true
    }
  }
};

export default config;