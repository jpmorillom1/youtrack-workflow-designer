import type {WorkflowConfig} from './workflow-config.model';

export interface WorkflowMeta {
  states: string[];
  issueTypes: string[];
  rolesInUse: string[];
  stateFieldName: string | null;
  typeFieldName: string | null;
  projectKey: string;
}

export interface BootstrapResponse {
  found: boolean;
  configSummary?: string;
  configIssueId?: string;
  configIssueProject?: string | null;
  config?: WorkflowConfig;
  meta: WorkflowMeta;
  revision?: string;
  storedLength?: number;
  warnings?: string[];
  error?: string;
}
