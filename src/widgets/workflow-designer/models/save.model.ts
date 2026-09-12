import type {BootstrapResponse} from './bootstrap.model';

export interface SaveResult {
  savedLength: number;
  transitionCount: number;
  warnings: string[];
}

export interface SaveErrorResponse {
  error?: string;
  errors?: string[];
  current?: BootstrapResponse;
}

export interface SaveSummary {
  issueId: string;
  storedLength: number;
  nextLength: number;
  flowCount: number;
  transitionCount: number;
}
