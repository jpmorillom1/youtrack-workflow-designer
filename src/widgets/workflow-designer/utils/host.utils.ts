const HANDLER = 'workflow-config';

const host = await YTApp.register();

export interface FetchAppOptions {
  method?: string;
  query?: Record<string, string>;
  body?: unknown;
}

export const fetchApp = <T>(endpoint: string, options: FetchAppOptions = {}): Promise<T> =>
  host.fetchApp<T>(`${HANDLER}/${endpoint}`, {...options, scope: true});

export const fetchYouTrack = <T>(relativeUrl: string): Promise<T> => host.fetchYouTrack<T>(relativeUrl);
