import {
  HEXADECIMAL_BYTE_LENGTH,
  HEXADECIMAL_RADIX,
  TRANSITION_ID_BYTE_COUNT,
  TRANSITION_ID_PREFIX
} from '../constants/workflow.constants';
import type {StatePositions} from '../models/flow-graph.model';
import type {
  FlowDesigner,
  FlowReferences,
  StatePosition,
  Transition,
  TransitionPatch,
  WorkflowConfig
} from '../models/workflow-config.model';
import {includesEquivalentName, isEquivalentName, toComparableName} from './name.utils';
import {collectStateNames} from './workflow-config.utils';

interface FlowParts {
  transitions: Transition[];
  flowDesigner: FlowDesigner;
}

const EMPTY_FLOW_DESIGNER: FlowDesigner = {initial: null, layout: {}};

const updateFlow = (
  config: WorkflowConfig,
  flowName: string,
  transformFlowParts: (flowParts: FlowParts) => FlowParts
): WorkflowConfig => {
  const transitions = config.flows[flowName];
  if (!transitions) {
    return config;
  }
  const flowDesigner = config.designer[flowName] ?? EMPTY_FLOW_DESIGNER;
  const nextFlowParts = transformFlowParts({transitions, flowDesigner});
  if (nextFlowParts.transitions === transitions && nextFlowParts.flowDesigner === flowDesigner) {
    return config;
  }
  return {
    ...config,
    flows: {...config.flows, [flowName]: nextFlowParts.transitions},
    designer: {...config.designer, [flowName]: nextFlowParts.flowDesigner}
  };
};

const generateRandomHexadecimalString = (byteCount: number): string =>
  Array.from(crypto.getRandomValues(new Uint8Array(byteCount)), randomByte =>
    randomByte.toString(HEXADECIMAL_RADIX).padStart(HEXADECIMAL_BYTE_LENGTH, '0')
  ).join('');

const generateTransitionId = (config: WorkflowConfig): string => {
  const takenTransitionIds = new Set(
    Object.values(config.flows).flatMap(transitions => transitions.map(transition => transition.id))
  );
  let transitionId: string;
  do {
    transitionId = `${TRANSITION_ID_PREFIX}${generateRandomHexadecimalString(TRANSITION_ID_BYTE_COUNT)}`;
  } while (takenTransitionIds.has(transitionId));
  return transitionId;
};

const deriveInitialStateName = (transitions: Transition[], flowDesigner: FlowDesigner): string | null => {
  const stateNames = collectStateNames(transitions, flowDesigner);
  const stateNamesWithIncoming = new Set(transitions.map(transition => toComparableName(transition.to)));
  const entryStateName = stateNames.find(stateName => !stateNamesWithIncoming.has(toComparableName(stateName)));
  return entryStateName ?? stateNames[0] ?? null;
};

export const freezeStatePositions = (
  config: WorkflowConfig,
  flowName: string,
  statePositions: StatePositions
): WorkflowConfig =>
  updateFlow(config, flowName, ({transitions, flowDesigner}) => ({
    transitions,
    flowDesigner: {...flowDesigner, layout: {...flowDesigner.layout, ...statePositions}}
  }));

export const addFlow = (config: WorkflowConfig, flowName: string): WorkflowConfig => {
  const trimmedFlowName = flowName.trim();
  if (trimmedFlowName === '' || includesEquivalentName(Object.keys(config.flows), trimmedFlowName)) {
    return config;
  }
  return {
    ...config,
    flows: {...config.flows, [trimmedFlowName]: []},
    designer: {...config.designer, [trimmedFlowName]: EMPTY_FLOW_DESIGNER}
  };
};

export const findFlowReferences = (config: WorkflowConfig, flowName: string): FlowReferences => ({
  issueTypes: Object.keys(config.issueTypeMap).filter(issueType => config.issueTypeMap[issueType] === flowName),
  projectOverrideKeys: Object.keys(config.projectOverrides).filter(
    overrideKey => config.projectOverrides[overrideKey] === flowName
  )
});

export const removeFlow = (config: WorkflowConfig, flowName: string): WorkflowConfig => {
  const remainingFlows = {...config.flows};
  const remainingDesigner = {...config.designer};
  delete remainingFlows[flowName];
  delete remainingDesigner[flowName];
  return {...config, flows: remainingFlows, designer: remainingDesigner};
};

export const addState = (
  config: WorkflowConfig,
  flowName: string,
  stateName: string,
  position: StatePosition
): WorkflowConfig =>
  updateFlow(config, flowName, ({transitions, flowDesigner}) => {
    const trimmedStateName = stateName.trim();
    if (
      trimmedStateName === '' ||
      includesEquivalentName(collectStateNames(transitions, flowDesigner), trimmedStateName)
    ) {
      return {transitions, flowDesigner};
    }
    return {
      transitions,
      flowDesigner: {
        initial: flowDesigner.initial ?? trimmedStateName,
        layout: {...flowDesigner.layout, [trimmedStateName]: position}
      }
    };
  });

export const removeState = (config: WorkflowConfig, flowName: string, stateName: string): WorkflowConfig =>
  updateFlow(config, flowName, ({transitions, flowDesigner}) => {
    if (!includesEquivalentName(collectStateNames(transitions, flowDesigner), stateName)) {
      return {transitions, flowDesigner};
    }
    const remainingTransitions = transitions.filter(
      transition => !isEquivalentName(transition.from, stateName) && !isEquivalentName(transition.to, stateName)
    );
    const remainingLayout = Object.fromEntries(
      Object.entries(flowDesigner.layout).filter(([layoutStateName]) => !isEquivalentName(layoutStateName, stateName))
    );

    const nextFlowDesigner = {...flowDesigner, layout: remainingLayout};
    const isRemovingInitialState = flowDesigner.initial !== null && isEquivalentName(flowDesigner.initial, stateName);
    return {
      transitions: remainingTransitions,
      flowDesigner: isRemovingInitialState
        ? {...nextFlowDesigner, initial: deriveInitialStateName(remainingTransitions, nextFlowDesigner)}
        : nextFlowDesigner
    };
  });

export const setInitialState = (config: WorkflowConfig, flowName: string, stateName: string): WorkflowConfig =>
  updateFlow(config, flowName, ({transitions, flowDesigner}) => ({
    transitions,
    flowDesigner: flowDesigner.initial === stateName ? flowDesigner : {...flowDesigner, initial: stateName}
  }));

export const addTransition = (
  config: WorkflowConfig,
  flowName: string,
  from: string,
  to: string
): {config: WorkflowConfig; transitionId: string} => {
  const transitionId = generateTransitionId(config);
  const nextConfig = updateFlow(config, flowName, ({transitions, flowDesigner}) => ({
    transitions: [...transitions, {id: transitionId, from, to, name: '', roles: []}],
    flowDesigner
  }));
  return {config: nextConfig, transitionId};
};

export const updateTransition = (
  config: WorkflowConfig,
  flowName: string,
  transitionId: string,
  patch: TransitionPatch
): WorkflowConfig =>
  updateFlow(config, flowName, ({transitions, flowDesigner}) => ({
    transitions: transitions.map(transition =>
      transition.id === transitionId ? {...transition, ...patch} : transition
    ),
    flowDesigner
  }));

export const removeTransition = (config: WorkflowConfig, flowName: string, transitionId: string): WorkflowConfig =>
  updateFlow(config, flowName, ({transitions, flowDesigner}) => {
    const remainingTransitions = transitions.filter(transition => transition.id !== transitionId);
    return {
      transitions: remainingTransitions.length === transitions.length ? transitions : remainingTransitions,
      flowDesigner
    };
  });

export const makeTransitionEffective = (
  config: WorkflowConfig,
  flowName: string,
  transitionId: string
): WorkflowConfig =>
  updateFlow(config, flowName, ({transitions, flowDesigner}) => {
    const chosenTransition = transitions.find(transition => transition.id === transitionId);
    if (!chosenTransition) {
      return {transitions, flowDesigner};
    }

    const siblingIndexes = transitions.flatMap((transition, transitionIndex) =>
      isEquivalentName(transition.from, chosenTransition.from) && isEquivalentName(transition.to, chosenTransition.to)
        ? [transitionIndex]
        : []
    );
    if (transitions[siblingIndexes[0]] === chosenTransition) {
      return {transitions, flowDesigner};
    }

    const reorderedSiblings = [
      chosenTransition,
      ...siblingIndexes.map(siblingIndex => transitions[siblingIndex]).filter(sibling => sibling !== chosenTransition)
    ];

    const reorderedTransitions = [...transitions];
    siblingIndexes.forEach((siblingIndex, siblingPosition) => {
      reorderedTransitions[siblingIndex] = reorderedSiblings[siblingPosition];
    });
    return {transitions: reorderedTransitions, flowDesigner};
  });
