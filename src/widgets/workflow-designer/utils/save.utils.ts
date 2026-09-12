import type {SaveSummary} from '../models/save.model';
import type {WorkflowConfig} from '../models/workflow-config.model';

const JSON_INDENT = 2;

export const serializeConfig = (config: WorkflowConfig): string => JSON.stringify(config, null, JSON_INDENT);

export const buildSaveSummary = (config: WorkflowConfig, issueId: string, storedLength: number | null): SaveSummary => {
  const flows = Object.values(config.flows);
  return {
    issueId,
    storedLength: storedLength ?? 0,
    nextLength: serializeConfig(config).length,
    flowCount: flows.length,
    transitionCount: flows.reduce((total, transitions) => total + transitions.length, 0)
  };
};
