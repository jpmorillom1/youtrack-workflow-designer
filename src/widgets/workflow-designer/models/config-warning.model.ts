import type {FlowElementSelection} from './flow-graph.model';

export type ConfigWarningKind =
  'state-not-in-bundle' | 'flow-without-initial' | 'unreachable-state' | 'transition-without-roles' | 'unknown-role';

export interface ConfigWarningTarget {
  tabId: string;
  flowName?: string;
  element?: FlowElementSelection;
}

export interface ConfigWarning {
  id: string;
  flowName: string | null;
  label: string;
  target: ConfigWarningTarget;
}

export interface ConfigWarningGroup {
  kind: ConfigWarningKind;
  warnings: ConfigWarning[];
}
