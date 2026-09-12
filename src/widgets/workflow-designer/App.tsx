import {useState} from 'react';

import {ConfigStatusMessage} from './components/ConfigStatusMessage';
import {ConfirmSaveDialog} from './components/ConfirmSaveDialog';
import {FlowList} from './components/FlowList';
import {SaveBar} from './components/SaveBar';
import {WarningList} from './components/WarningList';
import {MESSAGES} from './constants/messages.constants';
import {useBootstrap} from './hooks/useBootstrap';
import {useSaveConfig} from './hooks/useSaveConfig';
import {useWorkflowConfigStore} from './stores/workflow-config.store';

export const App = () => {
  const {reload} = useBootstrap();
  const {saving, errors, result, summary, save, dismiss} = useSaveConfig(reload);
  const [confirming, setConfirming] = useState(false);

  const status = useWorkflowConfigStore(state => state.status);
  const warnings = useWorkflowConfigStore(state => state.warnings);
  const config = useWorkflowConfigStore(state => state.config);
  const configIssueId = useWorkflowConfigStore(state => state.configIssueId);

  const openConfirm = () => {
    dismiss();
    setConfirming(true);
  };

  const confirmSave = async () => {
    setConfirming(false);
    await save();
  };

  if (status !== 'ready' || !config) {
    return <ConfigStatusMessage />;
  }

  return (
    <div className="widget">
      <header className="widget__header">
        <h1 className="widget__title">{MESSAGES.flowsTitle}</h1>
        <span className="widget__subtitle">{configIssueId}</span>
      </header>

      <WarningList warnings={warnings} />
      <FlowList config={config} />
      <SaveBar saving={saving} errors={errors} result={result} onSave={openConfirm} />

      {confirming && summary && (
        <ConfirmSaveDialog
          summary={summary}
          saving={saving}
          onConfirm={confirmSave}
          onCancel={() => setConfirming(false)}
        />
      )}
    </div>
  );
};
