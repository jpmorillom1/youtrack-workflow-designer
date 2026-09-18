import {create} from 'zustand';

import {DESIGNER_TAB} from '../constants/workflow.constants';
import type {ConfigWarningTarget} from '../models/config-warning.model';
import type {FlowElementSelection, StatePositions} from '../models/flow-graph.model';
import type {WorkflowBootstrapResponse} from '../models/workflow-bootstrap.model';
import type {StatePosition, TransitionPatch, WorkflowConfig} from '../models/workflow-config.model';
import {
  addFlow,
  addState,
  addTransition,
  freezeStatePositions,
  makeTransitionEffective,
  removeFlow,
  removeState,
  removeTransition,
  setInitialState,
  updateTransition
} from '../utils/flow-edit.utils';
import {mergeSortedNames} from '../utils/name.utils';
import {setIssueTypeFlow, setSuperRoles} from '../utils/workflow-config-edit.utils';

export type WorkflowBootstrapState = {status: 'loading'} | WorkflowBootstrapResponse;

export type FlowElementSelectionState = FlowElementSelection & {flowName: string};

interface WorkflowConfigStoreState {
  bootstrap: WorkflowBootstrapState;
  draftConfig: WorkflowConfig | null;
  hasUnsavedChanges: boolean;
  roleNames: string[];
  instanceRoleNames: string[];
  selectedTabId: string;
  preferredFlowName: string | null;
  flowElementSelection: FlowElementSelectionState | null;
  jsonEditorText: string | null;
  applyBootstrapResponse: (response: WorkflowBootstrapResponse) => void;
  setLoadError: (message: string) => void;
  setInstanceRoleNames: (roleNames: string[]) => void;
  setSelectedTabId: (tabId: string) => void;
  setPreferredFlowName: (flowName: string) => void;
  setFlowElementSelection: (flowElementSelection: FlowElementSelectionState | null) => void;
  focusWarningTarget: (target: ConfigWarningTarget) => void;
  setJsonEditorText: (jsonEditorText: string | null) => void;
  replaceDraftConfig: (config: WorkflowConfig) => void;
  setIssueTypeFlow: (issueType: string, flowName: string | null) => void;
  setSuperRoles: (roleNames: string[]) => void;
  updateStatePositions: (flowName: string, statePositions: StatePositions) => void;
  addFlow: (flowName: string) => void;
  removeFlow: (flowName: string) => void;
  addState: (flowName: string, stateName: string, position: StatePosition, statePositions: StatePositions) => void;
  removeState: (flowName: string, stateName: string, statePositions: StatePositions) => void;
  setInitialState: (flowName: string, stateName: string, statePositions: StatePositions) => void;
  addTransition: (flowName: string, from: string, to: string, statePositions: StatePositions) => string | null;
  updateTransition: (flowName: string, transitionId: string, patch: TransitionPatch) => void;
  removeTransition: (flowName: string, transitionId: string, statePositions: StatePositions) => void;
  makeTransitionEffective: (flowName: string, transitionId: string) => void;
}

export const useWorkflowConfigStore = create<WorkflowConfigStoreState>((set, get) => {
  const editDraftConfig = (applyEdit: (draftConfig: WorkflowConfig) => WorkflowConfig) =>
    set(state => {
      if (!state.draftConfig) {
        return state;
      }
      const nextDraftConfig = applyEdit(state.draftConfig);
      return nextDraftConfig === state.draftConfig ? state : {draftConfig: nextDraftConfig, hasUnsavedChanges: true};
    });

  const editFlowStructure = (
    flowName: string,
    statePositions: StatePositions,
    applyEdit: (draftConfig: WorkflowConfig) => WorkflowConfig
  ) =>
    editDraftConfig(draftConfig =>
      applyEdit(draftConfig) === draftConfig
        ? draftConfig
        : applyEdit(freezeStatePositions(draftConfig, flowName, statePositions))
    );

  return {
    bootstrap: {status: 'loading'},
    draftConfig: null,
    hasUnsavedChanges: false,
    roleNames: [],
    instanceRoleNames: [],
    selectedTabId: DESIGNER_TAB.flows,
    preferredFlowName: null,
    flowElementSelection: null,
    jsonEditorText: null,

    applyBootstrapResponse: response =>
      set(state => ({
        bootstrap: response,
        draftConfig: response.status === 'ready' ? response.config : null,
        hasUnsavedChanges: false,
        flowElementSelection: null,
        jsonEditorText: null,
        roleNames:
          response.status === 'ready' ? mergeSortedNames(state.roleNames, response.meta.rolesInUse) : state.roleNames
      })),

    setLoadError: message =>
      set({
        bootstrap: {status: 'error', error: message},
        draftConfig: null,
        hasUnsavedChanges: false,
        flowElementSelection: null,
        jsonEditorText: null
      }),

    setInstanceRoleNames: roleNames =>
      set(state => ({instanceRoleNames: roleNames, roleNames: mergeSortedNames(state.roleNames, roleNames)})),

    setSelectedTabId: tabId => set({selectedTabId: tabId}),

    setPreferredFlowName: flowName => set({preferredFlowName: flowName}),

    setFlowElementSelection: flowElementSelection => set({flowElementSelection}),

    focusWarningTarget: target =>
      set(state => ({
        selectedTabId: target.tabId,
        preferredFlowName: target.flowName ?? state.preferredFlowName,
        flowElementSelection:
          target.flowName !== undefined && target.element !== undefined
            ? {...target.element, flowName: target.flowName}
            : null
      })),

    setJsonEditorText: jsonEditorText => set({jsonEditorText}),

    replaceDraftConfig: config =>
      set(state => (state.draftConfig ? {draftConfig: config, hasUnsavedChanges: true, jsonEditorText: null} : state)),

    setIssueTypeFlow: (issueType, flowName) =>
      editDraftConfig(draftConfig => setIssueTypeFlow(draftConfig, issueType, flowName)),

    setSuperRoles: roleNames => editDraftConfig(draftConfig => setSuperRoles(draftConfig, roleNames)),

    updateStatePositions: (flowName, statePositions) =>
      editDraftConfig(draftConfig => freezeStatePositions(draftConfig, flowName, statePositions)),

    addFlow: flowName => editDraftConfig(draftConfig => addFlow(draftConfig, flowName)),

    removeFlow: flowName => editDraftConfig(draftConfig => removeFlow(draftConfig, flowName)),

    addState: (flowName, stateName, position, statePositions) =>
      editFlowStructure(flowName, statePositions, draftConfig => addState(draftConfig, flowName, stateName, position)),

    removeState: (flowName, stateName, statePositions) =>
      editFlowStructure(flowName, statePositions, draftConfig => removeState(draftConfig, flowName, stateName)),

    setInitialState: (flowName, stateName, statePositions) =>
      editFlowStructure(flowName, statePositions, draftConfig => setInitialState(draftConfig, flowName, stateName)),

    addTransition: (flowName, from, to, statePositions) => {
      const {draftConfig} = get();
      if (!draftConfig?.flows[flowName]) {
        return null;
      }
      const {config, transitionId} = addTransition(
        freezeStatePositions(draftConfig, flowName, statePositions),
        flowName,
        from,
        to
      );
      set({draftConfig: config, hasUnsavedChanges: true});
      return transitionId;
    },

    updateTransition: (flowName, transitionId, patch) =>
      editDraftConfig(draftConfig => updateTransition(draftConfig, flowName, transitionId, patch)),

    removeTransition: (flowName, transitionId, statePositions) =>
      editFlowStructure(flowName, statePositions, draftConfig => removeTransition(draftConfig, flowName, transitionId)),

    makeTransitionEffective: (flowName, transitionId) =>
      editDraftConfig(draftConfig => makeTransitionEffective(draftConfig, flowName, transitionId))
  };
});

export const createFlowEditActions = (flowName: string, statePositions: StatePositions) => {
  const workflowConfigStore = useWorkflowConfigStore.getState();
  return {
    addState: (stateName: string, position: StatePosition) =>
      workflowConfigStore.addState(flowName, stateName, position, statePositions),
    removeState: (stateName: string) => workflowConfigStore.removeState(flowName, stateName, statePositions),
    setInitialState: (stateName: string) => workflowConfigStore.setInitialState(flowName, stateName, statePositions),
    addTransition: (from: string, to: string) => workflowConfigStore.addTransition(flowName, from, to, statePositions),
    updateTransition: (transitionId: string, transitionPatch: TransitionPatch) =>
      workflowConfigStore.updateTransition(flowName, transitionId, transitionPatch),
    removeTransition: (transitionId: string) =>
      workflowConfigStore.removeTransition(flowName, transitionId, statePositions),
    makeTransitionEffective: (transitionId: string) =>
      workflowConfigStore.makeTransitionEffective(flowName, transitionId)
  };
};

export type FlowEditActions = ReturnType<typeof createFlowEditActions>;
