import type {WorkflowConfig} from './workflow-config.model';

export interface MissingConfigIssueResponse {
  status: 'missing';
  configSummary: string;
}

export interface ConfigLoadErrorResponse {
  status: 'error';
  error: string;
  configIssueId?: string;
}

export interface LoadedConfigResponse {
  status: 'ready';
  configIssueId: string;
  revision: string;
  config: WorkflowConfig;
  storedConfigLength: number;
  storedRawLength: number;
  warnings: string[];
}

export type WorkflowBootstrapResponse = MissingConfigIssueResponse | ConfigLoadErrorResponse | LoadedConfigResponse;
