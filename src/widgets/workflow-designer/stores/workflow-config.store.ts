import {create} from 'zustand';

import type {BootstrapResponse, WorkflowMeta} from '../models/bootstrap.model';
import type {WorkflowConfig} from '../models/workflow-config.model';

export type WorkflowStatus = 'loading' | 'ready' | 'missing' | 'error';

interface WorkflowConfigState {
  status: WorkflowStatus;
  error: string | null;
  warnings: string[];
  configSummary: string | null;
  configIssueId: string | null;
  configIssueProject: string | null;
  config: WorkflowConfig | null;
  meta: WorkflowMeta | null;
  revision: string | null;
  storedLength: number | null;
  roles: string[];
  dirty: boolean;
  applyBootstrap: (response: BootstrapResponse) => void;
  setRoles: (roles: string[]) => void;
  setError: (message: string) => void;
}

const resolveStatus = (response: BootstrapResponse): WorkflowStatus => {
  if (response.error) {
    return 'error';
  }
  return response.found ? 'ready' : 'missing';
};

const toConfigIssueRef = (response: BootstrapResponse) => ({
  configSummary: response.configSummary ?? null,
  configIssueId: response.configIssueId ?? null,
  configIssueProject: response.configIssueProject ?? null,
  revision: response.revision ?? null,
  storedLength: response.storedLength ?? null
});

const toLoadedState = (response: BootstrapResponse) => ({
  ...toConfigIssueRef(response),
  status: resolveStatus(response),
  error: response.error ?? null,
  warnings: response.warnings ?? [],
  config: response.config ?? null,
  meta: response.meta,
  roles: response.meta.rolesInUse,
  dirty: false
});

export const useWorkflowConfigStore = create<WorkflowConfigState>(set => ({
  status: 'loading',
  error: null,
  warnings: [],
  configSummary: null,
  configIssueId: null,
  configIssueProject: null,
  config: null,
  meta: null,
  revision: null,
  storedLength: null,
  roles: [],
  dirty: false,

  applyBootstrap: response => set(toLoadedState(response)),

  setRoles: roles => set({roles}),

  setError: message => set({status: 'error', error: message})
}));
