import {Tab, Tabs} from '@jetbrains/ring-ui-built/components/tabs/tabs';
import {useState} from 'react';

import {ValidationWarningList} from '../../components/ValidationWarningList';
import {MESSAGES} from '../../constants/messages.constants';
import {DESIGNER_TAB} from '../../constants/workflow.constants';
import {useWorkflowConfigEditor} from '../../hooks/useWorkflowConfigEditor';
import type {LoadedConfigResponse, WorkflowBootstrapResponse} from '../../models/workflow-bootstrap.model';
import {FlowsConfig} from '../../pages/flows-config/FlowsConfig';
import {IssueTypesConfig} from '../../pages/issue-types-config/IssueTypesConfig';
import {JsonConfig} from '../../pages/json-config/JsonConfig';
import {SuperRolesConfig} from '../../pages/super-roles-config/SuperRolesConfig';
import {useWorkflowConfigStore} from '../../stores/workflow-config.store';
import {ConfirmSaveConfigDialog} from './components/ConfirmSaveConfigDialog';
import {SaveConfigToolbar} from './components/SaveConfigToolbar';

interface WorkflowDesignerLayoutProps {
  loadedConfig: LoadedConfigResponse;
  loadWorkflowConfig: () => Promise<WorkflowBootstrapResponse | null>;
}

export const WorkflowDesignerLayout = ({loadedConfig, loadWorkflowConfig}: WorkflowDesignerLayoutProps) => {
  const draftConfig = useWorkflowConfigStore(state => state.draftConfig) ?? loadedConfig.config;
  const hasUnsavedChanges = useWorkflowConfigStore(state => state.hasUnsavedChanges);
  const {
    isSaving,
    errors: saveErrors,
    saveResult,
    pendingSaveSummary,
    isConfirmDialogOpen,
    requestSave,
    confirmSave,
    cancelSave
  } = useWorkflowConfigEditor(loadedConfig, draftConfig, loadWorkflowConfig);
  const [selectedTabId, setSelectedTabId] = useState<string>(DESIGNER_TAB.flows);

  return (
    <div className="widget">
      <header className="widget__header">
        <h1 className="widget__title">{MESSAGES.designerTitle}</h1>
        <span className="widget__subtitle">{loadedConfig.configIssueId}</span>
      </header>

      <ValidationWarningList warnings={loadedConfig.warnings} />

      <Tabs selected={selectedTabId} onSelect={setSelectedTabId} tabContainerClassName="designer-tabs__content">
        <Tab id={DESIGNER_TAB.flows} title={MESSAGES.flowsTab}>
          <FlowsConfig config={draftConfig} projectStateNames={loadedConfig.meta.states} />
        </Tab>
        <Tab id={DESIGNER_TAB.issueTypes} title={MESSAGES.issueTypesTab}>
          <IssueTypesConfig config={draftConfig} projectIssueTypes={loadedConfig.meta.issueTypes} />
        </Tab>
        <Tab id={DESIGNER_TAB.superRoles} title={MESSAGES.superRolesTab}>
          <SuperRolesConfig superRoles={draftConfig.superRoles} />
        </Tab>
        <Tab id={DESIGNER_TAB.json} title={MESSAGES.jsonTab}>
          <JsonConfig config={draftConfig} />
        </Tab>
      </Tabs>

      <SaveConfigToolbar
        isSaving={isSaving}
        hasUnsavedChanges={hasUnsavedChanges}
        saveErrors={saveErrors}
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
