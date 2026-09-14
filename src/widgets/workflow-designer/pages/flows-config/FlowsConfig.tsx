import {ValidationWarningList} from '../../components/ValidationWarningList';
import {MESSAGES} from '../../constants/messages.constants';
import {useWorkflowConfigEditor} from '../../hooks/useWorkflowConfigEditor';
import type {LoadedConfigResponse, WorkflowBootstrapResponse} from '../../models/workflow-bootstrap.model';
import {useWorkflowConfigStore} from '../../stores/workflow-config.store';
import {ConfirmSaveConfigDialog} from './components/ConfirmSaveConfigDialog';
import {FlowWorkspace} from './components/FlowWorkspace';
import {SaveConfigToolbar} from './components/SaveConfigToolbar';

interface FlowsConfigProps {
  loadedConfig: LoadedConfigResponse;
  loadWorkflowConfig: () => Promise<WorkflowBootstrapResponse | null>;
}

export const FlowsConfig = ({loadedConfig, loadWorkflowConfig}: FlowsConfigProps) => {
  const draftConfig = useWorkflowConfigStore(state => state.draftConfig) ?? loadedConfig.config;
  const {isSaving, errors, saveResult, pendingSaveSummary, isConfirmDialogOpen, requestSave, confirmSave, cancelSave} =
    useWorkflowConfigEditor(loadedConfig, draftConfig, loadWorkflowConfig);
  const hasUnsavedChanges = useWorkflowConfigStore(state => state.hasUnsavedChanges);

  return (
    <div className="widget">
      <header className="widget__header">
        <h1 className="widget__title">{MESSAGES.flowsTitle}</h1>
        <span className="widget__subtitle">{loadedConfig.configIssueId}</span>
      </header>

      <ValidationWarningList warnings={loadedConfig.warnings} />
      <FlowWorkspace config={draftConfig} projectStateNames={loadedConfig.meta.states} />
      <SaveConfigToolbar
        isSaving={isSaving}
        hasUnsavedChanges={hasUnsavedChanges}
        errors={errors}
        saveResult={saveResult}
        onSave={requestSave}
      />

      {isConfirmDialogOpen && (
        <ConfirmSaveConfigDialog
          summary={pendingSaveSummary}
          isSaving={isSaving}
          onConfirm={confirmSave}
          onCancel={cancelSave}
        />
      )}
    </div>
  );
};
