import {DESIGNER_TAB} from '../constants/workflow.constants';
import type {
  ConfigWarning,
  ConfigWarningGroup,
  ConfigWarningKind,
  ConfigWarningTarget
} from '../models/config-warning.model';
import type {FlowDesigner, Transition, WorkflowConfig} from '../models/workflow-config.model';
import {buildRouteId} from './flow-graph.utils';
import {includesEquivalentName, toComparableName} from './name.utils';
import {collectStateNames} from './workflow-config.utils';

const WARNING_KIND_ORDER: ConfigWarningKind[] = [
  'state-not-in-bundle',
  'flow-without-initial',
  'unreachable-state',
  'transition-without-roles',
  'unknown-role'
];

type WarningsByKind = Map<ConfigWarningKind, ConfigWarning[]>;

const buildFlowTarget = (flowName: string): ConfigWarningTarget => ({tabId: DESIGNER_TAB.flows, flowName});

const buildStateTarget = (flowName: string, stateName: string): ConfigWarningTarget => ({
  tabId: DESIGNER_TAB.flows,
  flowName,
  element: {type: 'state', id: stateName}
});

const buildRouteTarget = (flowName: string, from: string, to: string): ConfigWarningTarget => ({
  tabId: DESIGNER_TAB.flows,
  flowName,
  element: {type: 'route', id: buildRouteId(from, to)}
});

const addWarning = (warningsByKind: WarningsByKind, kind: ConfigWarningKind, warning: ConfigWarning) => {
  const warnings = warningsByKind.get(kind);
  if (warnings) {
    warnings.push(warning);
    return;
  }
  warningsByKind.set(kind, [warning]);
};

const collectTargetsBySourceState = (transitions: Transition[]): Map<string, string[]> => {
  const targetsBySourceState = new Map<string, string[]>();

  transitions.forEach(transition => {
    const sourceStateName = toComparableName(transition.from);
    const targetStateNames = targetsBySourceState.get(sourceStateName);
    if (targetStateNames) {
      targetStateNames.push(toComparableName(transition.to));
      return;
    }
    targetsBySourceState.set(sourceStateName, [toComparableName(transition.to)]);
  });

  return targetsBySourceState;
};

const collectReachableStateNames = (transitions: Transition[], initialStateName: string): Set<string> => {
  const targetsBySourceState = collectTargetsBySourceState(transitions);
  const reachableStateNames = new Set([toComparableName(initialStateName)]);
  const pendingStateNames = [...reachableStateNames];

  while (pendingStateNames.length > 0) {
    const sourceStateName = pendingStateNames.pop() as string;
    (targetsBySourceState.get(sourceStateName) ?? []).forEach(targetStateName => {
      if (!reachableStateNames.has(targetStateName)) {
        reachableStateNames.add(targetStateName);
        pendingStateNames.push(targetStateName);
      }
    });
  }

  return reachableStateNames;
};

const collectFlowWarnings = (
  warningsByKind: WarningsByKind,
  flowName: string,
  transitions: Transition[],
  flowDesigner: FlowDesigner | undefined,
  projectStateNames: string[]
) => {
  const stateNames = collectStateNames(transitions, flowDesigner);
  const initialStateName = flowDesigner?.initial ?? null;

  if (initialStateName === null && stateNames.length > 0) {
    addWarning(warningsByKind, 'flow-without-initial', {
      id: `flow-without-initial:${flowName}`,
      flowName: null,
      label: flowName,
      target: buildFlowTarget(flowName)
    });
  }

  const reachableStateNames =
    initialStateName === null ? null : collectReachableStateNames(transitions, initialStateName);

  stateNames.forEach(stateName => {
    if (projectStateNames.length > 0 && !includesEquivalentName(projectStateNames, stateName)) {
      addWarning(warningsByKind, 'state-not-in-bundle', {
        id: `state-not-in-bundle:${flowName}:${stateName}`,
        flowName,
        label: stateName,
        target: buildStateTarget(flowName, stateName)
      });
    }

    if (reachableStateNames !== null && !reachableStateNames.has(toComparableName(stateName))) {
      addWarning(warningsByKind, 'unreachable-state', {
        id: `unreachable-state:${flowName}:${stateName}`,
        flowName,
        label: stateName,
        target: buildStateTarget(flowName, stateName)
      });
    }
  });

  transitions.forEach(transition => {
    if (transition.roles.length === 0) {
      addWarning(warningsByKind, 'transition-without-roles', {
        id: `transition-without-roles:${flowName}:${transition.id}`,
        flowName,
        label: transition.name,
        target: buildRouteTarget(flowName, transition.from, transition.to)
      });
    }
  });
};

const collectUnknownRoleWarnings = (
  warningsByKind: WarningsByKind,
  config: WorkflowConfig,
  instanceRoleNames: string[]
) => {
  const seenRoleNames = new Set<string>();

  const addUnknownRole = (roleName: string, flowName: string | null, target: ConfigWarningTarget) => {
    if (seenRoleNames.has(roleName) || includesEquivalentName(instanceRoleNames, roleName)) {
      return;
    }
    seenRoleNames.add(roleName);
    addWarning(warningsByKind, 'unknown-role', {
      id: `unknown-role:${roleName}`,
      flowName,
      label: roleName,
      target
    });
  };

  config.superRoles.forEach(roleName => addUnknownRole(roleName, null, {tabId: DESIGNER_TAB.superRoles}));

  Object.keys(config.flows).forEach(flowName => {
    config.flows[flowName].forEach(transition => {
      transition.roles.forEach(roleName =>
        addUnknownRole(roleName, flowName, buildRouteTarget(flowName, transition.from, transition.to))
      );
    });
  });
};

export const collectConfigWarnings = (
  config: WorkflowConfig,
  projectStateNames: string[],
  instanceRoleNames: string[]
): ConfigWarningGroup[] => {
  const warningsByKind: WarningsByKind = new Map();

  Object.keys(config.flows).forEach(flowName =>
    collectFlowWarnings(warningsByKind, flowName, config.flows[flowName], config.designer[flowName], projectStateNames)
  );

  if (instanceRoleNames.length > 0) {
    collectUnknownRoleWarnings(warningsByKind, config, instanceRoleNames);
  }

  return WARNING_KIND_ORDER.filter(kind => warningsByKind.has(kind)).map(kind => ({
    kind,
    warnings: warningsByKind.get(kind) as ConfigWarning[]
  }));
};
