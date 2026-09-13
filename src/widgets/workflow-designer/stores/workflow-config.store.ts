import {create} from 'zustand';

import type {StatePositions} from '../models/flow-graph.model';
import type {WorkflowBootstrapResponse} from '../models/workflow-bootstrap.model';
import type {WorkflowConfig} from '../models/workflow-config.model';

export type WorkflowBootstrapState = {status: 'loading'} | WorkflowBootstrapResponse;

interface WorkflowConfigStoreState {
  bootstrap: WorkflowBootstrapState;
  draftConfig: WorkflowConfig | null;
  hasUnsavedChanges: boolean;
  applyBootstrapResponse: (response: WorkflowBootstrapResponse) => void;
  setLoadError: (message: string) => void;
  updateStatePositions: (flowName: string, statePositions: StatePositions) => void;
}

export const useWorkflowConfigStore = create<WorkflowConfigStoreState>(set => ({
  bootstrap: {status: 'loading'},
  draftConfig: null,
  hasUnsavedChanges: false,

  applyBootstrapResponse: response =>
    set({
      bootstrap: response,
      draftConfig: response.status === 'ready' ? response.config : null,
      hasUnsavedChanges: false
    }),

  setLoadError: message =>
    set({bootstrap: {status: 'error', error: message}, draftConfig: null, hasUnsavedChanges: false}),

  updateStatePositions: (flowName, statePositions) =>
    set(state => {
      const flowDesigner = state.draftConfig?.designer[flowName];
      if (!state.draftConfig || !flowDesigner) {
        return state;
      }
      return {
        draftConfig: {
          ...state.draftConfig,
          designer: {
            ...state.draftConfig.designer,
            [flowName]: {...flowDesigner, layout: {...flowDesigner.layout, ...statePositions}}
          }
        },
        hasUnsavedChanges: true
      };
    })
}));
