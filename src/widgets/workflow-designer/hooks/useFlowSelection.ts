import type {WorkflowConfig} from '../models/workflow-config.model';
import {useWorkflowConfigStore} from '../stores/workflow-config.store';

export const useFlowSelection = (config: WorkflowConfig) => {
  const preferredFlowName = useWorkflowConfigStore(state => state.preferredFlowName);
  const selectFlow = useWorkflowConfigStore(state => state.setPreferredFlowName);

  const flowNames = Object.keys(config.flows);
  const selectedFlowName =
    preferredFlowName !== null && flowNames.includes(preferredFlowName) ? preferredFlowName : (flowNames[0] ?? null);

  return {selectedFlowName, selectFlow};
};
