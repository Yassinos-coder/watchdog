/** `pinned`: a custom APP_URL. `detected`: learned from a browser. `default`: from the host's environment. */
export type PublicUrlSource = 'pinned' | 'detected' | 'default';

export interface PublicUrl {
  url: string;
  source: PublicUrlSource;
}
