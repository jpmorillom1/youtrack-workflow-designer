import type {WorkflowBootstrapResponse} from './workflow-bootstrap.model';

export interface SaveConfigResult {
  savedLength: number;
  transitionCount: number;
}

export interface SaveConfigErrorPayload {
  error?: string;
  message?: string;
  errors?: string[];
  current?: WorkflowBootstrapResponse;
}

export interface PendingSaveSummary {
  configIssueId: string;
  storedConfigLength: number;
  projectedConfigLength: number;
  flowCount: number;
  transitionCount: number;
}
