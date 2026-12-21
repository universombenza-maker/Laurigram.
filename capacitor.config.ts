import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "ao.laurigram.app",
  appName: "Laurigram",
  webDir: "www",
  server: {
    url: "https://laurigram-git-main-universombenza-8236.vercel.app",
    cleartext: false,
    androidScheme: "https"
  }
};

export default config;
