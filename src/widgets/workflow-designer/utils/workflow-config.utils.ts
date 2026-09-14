import {CONFIG_JSON_INDENT} from '../constants/workflow.constants';
import type {PendingSaveSummary} from '../models/workflow-config-save.model';
import type {FlowDesigner, Transition, WorkflowConfig} from '../models/workflow-config.model';
import {toComparableName} from './name.utils';

export const serializeWorkflowConfig = (config: WorkflowConfig): string =>
  JSON.stringify(config, null, CONFIG_JSON_INDENT);

export const collectStateNames = (
  stateConnections: Pick<Transition, 'from' | 'to'>[],
  flowDesigner?: FlowDesigner
): string[] => {
  const stateNamesByComparableName = new Map<string, string>();
  const addStateName = (stateName: string) => {
    const comparableStateName = toComparableName(stateName);
    if (comparableStateName !== '' && !stateNamesByComparableName.has(comparableStateName)) {
      stateNamesByComparableName.set(comparableStateName, stateName);
    }
  };

  stateConnections.forEach(stateConnection => {
    addStateName(stateConnection.from);
    addStateName(stateConnection.to);
  });
  Object.keys(flowDesigner?.layout ?? {}).forEach(addStateName);

  return [...stateNamesByComparableName.values()];
};

export const countStateNames = (transitions: Transition[], flowDesigner?: FlowDesigner): number =>
  collectStateNames(transitions, flowDesigner).length;

export const buildPendingSaveSummary = (
  config: WorkflowConfig,
  configIssueId: string,
  storedConfigLength: number
): PendingSaveSummary => {
  const transitionsByFlow = Object.values(config.flows);
  return {
    configIssueId,
    storedConfigLength,
    projectedConfigLength: serializeWorkflowConfig(config).length,
    flowCount: transitionsByFlow.length,
    transitionCount: transitionsByFlow.reduce((total, transitions) => total + transitions.length, 0)
  };
};
