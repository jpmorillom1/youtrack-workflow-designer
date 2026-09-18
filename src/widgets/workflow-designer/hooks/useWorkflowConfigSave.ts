import {useState} from 'react';

import {MESSAGES} from '../constants/messages.constants';
import {CONFLICT_ERROR_CODE} from '../constants/workflow.constants';
import {useYouTrackHost} from '../contexts/YouTrackHostContext';
import type {LoadedConfigResponse, WorkflowBootstrapResponse} from '../models/workflow-bootstrap.model';
import type {PendingSaveSummary, SaveConfigErrorPayload, SaveConfigResult} from '../models/workflow-config-save.model';
import type {WorkflowConfig} from '../models/workflow-config.model';
import {saveWorkflowConfig} from '../services/workflow-config.service';
import {useWorkflowConfigStore} from '../stores/workflow-config.store';
import {toErrorMessage} from '../utils/error.utils';
import {buildPendingSaveSummary} from '../utils/workflow-config.utils';

interface SaveConfigState {
  isSaving: boolean;
  errors: string[];
  saveResult: SaveConfigResult | null;
  conflict: LoadedConfigResponse | null;
  hasStaleRevision: boolean;
}

const IDLE_SAVE_STATE: SaveConfigState = {
  isSaving: false,
  errors: [],
  saveResult: null,
  conflict: null,
  hasStaleRevision: false
};

const readSaveErrorPayload = (error: unknown): SaveConfigErrorPayload => {
  if (typeof error !== 'object' || error === null) {
    return {};
  }
  return (error as {data?: SaveConfigErrorPayload}).data || {};
};

const toSaveErrors = (error: unknown): string[] => {
  const payload = readSaveErrorPayload(error);
  if (payload.errors && payload.errors.length > 0) {
    return payload.errors;
  }
  if (payload.message) {
    return [payload.message];
  }
  return [toErrorMessage(error)];
};

const readConflict = (error: unknown): LoadedConfigResponse | null => {
  const payload = readSaveErrorPayload(error);
  if (payload.error !== CONFLICT_ERROR_CODE || payload.current?.status !== 'ready') {
    return null;
  }
  return payload.current;
};

const detectTruncation = (reloaded: WorkflowBootstrapResponse | null, saveResult: SaveConfigResult): string | null => {
  if (reloaded?.status !== 'ready' || reloaded.storedRawLength >= saveResult.savedLength) {
    return null;
  }
  return MESSAGES.truncated(saveResult.savedLength, reloaded.storedRawLength);
};

export const useWorkflowConfigSave = (
  loadedConfig: LoadedConfigResponse,
  draftConfig: WorkflowConfig,
  loadWorkflowConfig: () => Promise<WorkflowBootstrapResponse | null>
) => {
  const host = useYouTrackHost();
  const applyBootstrapResponse = useWorkflowConfigStore(state => state.applyBootstrapResponse);

  const [saveState, setSaveState] = useState<SaveConfigState>(IDLE_SAVE_STATE);

  const pendingSaveSummary: PendingSaveSummary = buildPendingSaveSummary(
    draftConfig,
    loadedConfig.configIssueId,
    loadedConfig.storedConfigLength
  );

  const saveConfig = async () => {
    setSaveState(state => ({...state, isSaving: true, errors: [], saveResult: null}));
    try {
      const saveResult = await saveWorkflowConfig(host, draftConfig, loadedConfig.revision);
      const reloaded = await loadWorkflowConfig();
      const truncationError = detectTruncation(reloaded, saveResult);

      setSaveState({
        ...IDLE_SAVE_STATE,
        errors: truncationError ? [truncationError] : [],
        saveResult: truncationError ? null : saveResult
      });
    } catch (error) {
      const conflict = readConflict(error);
      if (conflict) {
        // El borrador no se toca: el usuario decide en `SaveConflictDialog` si lo descarta.
        setSaveState({...IDLE_SAVE_STATE, conflict, hasStaleRevision: true});
        return;
      }
      setSaveState(state => ({...state, isSaving: false, errors: toSaveErrors(error), saveResult: null}));
    }
  };

  const discardChangesAndReload = () => {
    const {conflict} = saveState;
    if (conflict) {
      applyBootstrapResponse(conflict);
    }
    setSaveState(IDLE_SAVE_STATE);
  };

  const dismissConflict = () => setSaveState(state => ({...state, conflict: null}));

  const dismissSaveFeedback = () =>
    setSaveState(state => ({...IDLE_SAVE_STATE, hasStaleRevision: state.hasStaleRevision}));

  return {...saveState, pendingSaveSummary, saveConfig, discardChangesAndReload, dismissConflict, dismissSaveFeedback};
};
