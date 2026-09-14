export interface Transition {
  id: string;
  from: string;
  to: string;
  name: string;
  roles: string[];
}

export type TransitionPatch = Partial<Pick<Transition, 'name' | 'roles'>>;

export interface StatePosition {
  x: number;
  y: number;
}

export interface FlowDesigner {
  initial: string | null;
  layout: Record<string, StatePosition>;
}

export interface WorkflowConfig {
  version: number;
  superRoles: string[];
  issueTypeMap: Record<string, string>;
  projectOverrides: Record<string, unknown>;
  flows: Record<string, Transition[]>;
  designer: Record<string, FlowDesigner>;
}

export interface IssueTypeRow {
  issueType: string;
  flowName: string | null;
  isInProject: boolean;
  isFlowMissing: boolean;
}

export interface FlowReferences {
  issueTypes: string[];
  projectOverrideKeys: string[];
}
