import type { PublicUrlSource } from '../../public-url/interfaces/public-url.interfaces';

export interface InstanceView {
  version: string;
  appUrl: string;
  appUrlSource: PublicUrlSource;
  updateChecks: boolean;
  retention: {
    eventDays: number;
    performanceDays: number;
    rollupDays: number;
    replayDays: number;
  };
  signIn: {
    google: boolean;
    github: boolean;
  };
}
