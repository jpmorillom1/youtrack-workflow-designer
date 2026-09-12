export type YouTrackHost = Awaited<ReturnType<typeof YTApp.register>>;

export interface AppRequestOptions {
  method?: string;
  query?: Record<string, string>;
  body?: unknown;
}
