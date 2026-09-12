import Loader from '@jetbrains/ring-ui-built/components/loader/loader';

import {FlowList} from './components/FlowList';
import {WarningList} from './components/WarningList';
import {MESSAGES} from './constants/messages.constants';
import {useBootstrap} from './hooks/useBootstrap';
import {useWorkflowConfigStore} from './stores/workflow-config.store';

export const App = () => {
  useBootstrap();

  const status = useWorkflowConfigStore(state => state.status);
  const error = useWorkflowConfigStore(state => state.error);
  const warnings = useWorkflowConfigStore(state => state.warnings);
  const config = useWorkflowConfigStore(state => state.config);
  const configIssueId = useWorkflowConfigStore(state => state.configIssueId);
  const configSummary = useWorkflowConfigStore(state => state.configSummary);

  if (status === 'loading') {
    return <Loader message={MESSAGES.loading} />;
  }

  if (status === 'error') {
    return (
      <div className="widget">
        <h1 className="widget__title">{MESSAGES.loadError}</h1>
        <p className="widget__error">{error}</p>
      </div>
    );
  }

  if (status === 'missing' || !config) {
    return (
      <div className="widget">
        <h1 className="widget__title">{MESSAGES.notFound}</h1>
        <p className="widget__hint">{MESSAGES.notFoundHint(configSummary ?? '')}</p>
      </div>
    );
  }

  return (
    <div className="widget">
      <header className="widget__header">
        <h1 className="widget__title">{MESSAGES.flowsTitle}</h1>
        <span className="widget__subtitle">{configIssueId}</span>
      </header>

      <WarningList warnings={warnings} />
      <FlowList config={config} />
    </div>
  );
};
