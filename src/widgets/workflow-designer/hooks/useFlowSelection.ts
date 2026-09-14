import {useState} from 'react';

import type {WorkflowConfig} from '../models/workflow-config.model';

export const useFlowSelection = (config: WorkflowConfig) => {
  const [preferredFlowName, setPreferredFlowName] = useState<string | null>(null);

  const flowNames = Object.keys(config.flows);
  const selectedFlowName =
    preferredFlowName !== null && flowNames.includes(preferredFlowName) ? preferredFlowName : (flowNames[0] ?? null);

  const selectFlow = (flowName: string) => setPreferredFlowName(flowName);

  return {selectedFlowName, selectFlow};
};
