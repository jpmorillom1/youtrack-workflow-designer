import {useState} from 'react';

import type {LoadedConfigResponse, WorkflowBootstrapResponse} from '../models/workflow-bootstrap.model';
import type {WorkflowConfig} from '../models/workflow-config.model';
import {useWorkflowConfigSave} from './useWorkflowConfigSave';

export const useWorkflowConfigEditor = (
  loadedConfig: LoadedConfigResponse,
  draftConfig: WorkflowConfig,
  loadWorkflowConfig: () => Promise<WorkflowBootstrapResponse | null>
) => {
  const {
    isSaving,
    errors,
    saveResult,
    conflict,
    hasStaleRevision,
    pendingSaveSummary,
    saveConfig,
    discardChangesAndReload,
    dismissConflict,
    dismissSaveFeedback
  } = useWorkflowConfigSave(loadedConfig, draftConfig, loadWorkflowConfig);
  const [isConfirmDialogOpen, setIsConfirmDialogOpen] = useState(false);

  const requestSave = () => {
    dismissSaveFeedback();
    setIsConfirmDialogOpen(true);
  };

  const confirmSave = async () => {
    await saveConfig();
    setIsConfirmDialogOpen(false);
  };

  const cancelSave = () => setIsConfirmDialogOpen(false);

  return {
    isSaving,
    errors,
    saveResult,
    conflict,
    hasStaleRevision,
    pendingSaveSummary,
    isConfirmDialogOpen,
    requestSave,
    confirmSave,
    cancelSave,
    discardChangesAndReload,
    dismissConflict
  };
};
