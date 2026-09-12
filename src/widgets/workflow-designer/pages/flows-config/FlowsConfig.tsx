import {ValidationWarningList} from '../../components/ValidationWarningList';
import {MESSAGES} from '../../constants/messages.constants';
import {useWorkflowConfigEditor} from '../../hooks/useWorkflowConfigEditor';
import type {LoadedConfigResponse, WorkflowBootstrapResponse} from '../../models/workflow-bootstrap.model';
import {ConfirmSaveConfigDialog} from './components/ConfirmSaveConfigDialog';
import {FlowSummaryList} from './components/FlowSummaryList';
import {SaveConfigToolbar} from './components/SaveConfigToolbar';

interface FlowsConfigProps {
  loadedConfig: LoadedConfigResponse;
  loadWorkflowConfig: () => Promise<WorkflowBootstrapResponse | null>;
}

export const FlowsConfig = ({loadedConfig, loadWorkflowConfig}: FlowsConfigProps) => {
  const {isSaving, errors, saveResult, pendingSaveSummary, isConfirmDialogOpen, requestSave, confirmSave, cancelSave} =
    useWorkflowConfigEditor(loadedConfig, loadWorkflowConfig);

  return (
    <div className="widget">
      <header className="widget__header">
        <h1 className="widget__title">{MESSAGES.flowsTitle}</h1>
        <span className="widget__subtitle">{loadedConfig.configIssueId}</span>
      </header>

      <ValidationWarningList warnings={loadedConfig.warnings} />
      <FlowSummaryList config={loadedConfig.config} />
      <SaveConfigToolbar isSaving={isSaving} errors={errors} saveResult={saveResult} onSave={requestSave} />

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
