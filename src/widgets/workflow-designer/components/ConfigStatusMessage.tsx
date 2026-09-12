import Loader from '@jetbrains/ring-ui-built/components/loader/loader';

import {MESSAGES} from '../constants/messages.constants';
import {useWorkflowConfigStore} from '../stores/workflow-config.store';

export const ConfigStatusMessage = () => {
  const status = useWorkflowConfigStore(state => state.status);
  const error = useWorkflowConfigStore(state => state.error);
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

  return (
    <div className="widget">
      <h1 className="widget__title">{MESSAGES.notFound}</h1>
      <p className="widget__hint">{MESSAGES.notFoundHint(configSummary ?? '')}</p>
    </div>
  );
};
