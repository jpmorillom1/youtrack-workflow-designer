import {create} from 'zustand';

import type {WorkflowBootstrapResponse} from '../models/workflow-bootstrap.model';

export type WorkflowBootstrapState = {status: 'loading'} | WorkflowBootstrapResponse;

interface WorkflowConfigStoreState {
  bootstrap: WorkflowBootstrapState;
  applyBootstrapResponse: (response: WorkflowBootstrapResponse) => void;
  setLoadError: (message: string) => void;
}

export const useWorkflowConfigStore = create<WorkflowConfigStoreState>(set => ({
  bootstrap: {status: 'loading'},

  applyBootstrapResponse: response => set({bootstrap: response}),

  setLoadError: message => set({bootstrap: {status: 'error', error: message}})
}));
