import {useCallback, useState} from 'react';

import type {LoadedConfigResponse, WorkflowBootstrapResponse} from '../models/workflow-bootstrap.model';
import type {WorkflowConfig} from '../models/workflow-config.model';
import {useWorkflowConfigSave} from './useWorkflowConfigSave';

export const useWorkflowConfigEditor = (
  loadedConfig: LoadedConfigResponse,
  draftConfig: WorkflowConfig,
  loadWorkflowConfig: () => Promise<WorkflowBootstrapResponse | null>
) => {
  const {isSaving, errors, saveResult, pendingSaveSummary, saveConfig, dismissSaveFeedback} = useWorkflowConfigSave(
    loadedConfig,
    draftConfig,
    loadWorkflowConfig
  );
  const [isConfirmDialogOpen, setIsConfirmDialogOpen] = useState(false);

  const requestSave = useCallback(() => {
    dismissSaveFeedback();
    setIsConfirmDialogOpen(true);
  }, [dismissSaveFeedback]);

  const confirmSave = useCallback(async () => {
    await saveConfig();
    setIsConfirmDialogOpen(false);
  }, [saveConfig]);

  const cancelSave = useCallback(() => setIsConfirmDialogOpen(false), []);

  return {
    isSaving,
    errors,
    saveResult,
    pendingSaveSummary,
    isConfirmDialogOpen,
    requestSave,
    confirmSave,
    cancelSave
  };
};
