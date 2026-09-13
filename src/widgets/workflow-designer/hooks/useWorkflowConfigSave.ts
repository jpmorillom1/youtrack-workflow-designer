import {useCallback, useMemo, useState} from 'react';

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
}

const IDLE_SAVE_STATE: SaveConfigState = {isSaving: false, errors: [], saveResult: null};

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

  const pendingSaveSummary = useMemo<PendingSaveSummary>(
    () => buildPendingSaveSummary(draftConfig, loadedConfig.configIssueId, loadedConfig.storedConfigLength),
    [draftConfig, loadedConfig]
  );

  const saveConfig = useCallback(async () => {
    setSaveState({isSaving: true, errors: [], saveResult: null});
    try {
      const saveResult = await saveWorkflowConfig(host, draftConfig, loadedConfig.revision);
      const reloaded = await loadWorkflowConfig();
      const truncationError = detectTruncation(reloaded, saveResult);

      setSaveState({
        isSaving: false,
        errors: truncationError ? [truncationError] : [],
        saveResult: truncationError ? null : saveResult
      });
    } catch (error) {
      const payload = readSaveErrorPayload(error);
      if (payload.error === CONFLICT_ERROR_CODE && payload.current) {
        applyBootstrapResponse(payload.current);
        setSaveState({isSaving: false, errors: [MESSAGES.saveConflict], saveResult: null});
        return;
      }
      setSaveState({isSaving: false, errors: toSaveErrors(error), saveResult: null});
    }
  }, [host, draftConfig, loadedConfig, loadWorkflowConfig, applyBootstrapResponse]);

  const dismissSaveFeedback = useCallback(() => setSaveState(IDLE_SAVE_STATE), []);

  return {...saveState, pendingSaveSummary, saveConfig, dismissSaveFeedback};
};
