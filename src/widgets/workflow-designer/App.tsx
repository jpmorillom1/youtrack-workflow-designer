import Loader from '@jetbrains/ring-ui-built/components/loader/loader';

import {ConfigLoadErrorNotice} from './components/ConfigLoadErrorNotice';
import {MissingConfigIssueNotice} from './components/MissingConfigIssueNotice';
import {MESSAGES} from './constants/messages.constants';
import {useWorkflowConfigLoader} from './hooks/useWorkflowConfigLoader';
import {WorkflowDesignerLayout} from './layouts/workflow-designer/WorkflowDesignerLayout';
import {useWorkflowConfigStore} from './stores/workflow-config.store';

export const App = () => {
  const {loadWorkflowConfig} = useWorkflowConfigLoader();
  const bootstrap = useWorkflowConfigStore(state => state.bootstrap);

  if (bootstrap.status === 'loading') {
    return <Loader message={MESSAGES.loading} />;
  }

  if (bootstrap.status === 'error') {
    return <ConfigLoadErrorNotice error={bootstrap.error} />;
  }

  if (bootstrap.status === 'missing') {
    return <MissingConfigIssueNotice configSummary={bootstrap.configSummary} />;
  }

  return <WorkflowDesignerLayout loadedConfig={bootstrap} loadWorkflowConfig={loadWorkflowConfig} />;
};
