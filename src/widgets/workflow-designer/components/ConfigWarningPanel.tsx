import Button from '@jetbrains/ring-ui-built/components/button/button';

import {MESSAGES} from '../constants/messages.constants';
import type {ConfigWarning, ConfigWarningGroup} from '../models/config-warning.model';
import {useWorkflowConfigStore} from '../stores/workflow-config.store';

interface ConfigWarningPanelProps {
  loadWarnings: string[];
  warningGroups: ConfigWarningGroup[];
}

const toWarningLabel = (warning: ConfigWarning) =>
  MESSAGES.warningItemLabel(warning.flowName, warning.label === '' ? MESSAGES.unnamedTransition : warning.label);

export const ConfigWarningPanel = ({loadWarnings, warningGroups}: ConfigWarningPanelProps) => {
  const focusWarningTarget = useWorkflowConfigStore(state => state.focusWarningTarget);

  const warningCount = warningGroups.reduce(
    (total, warningGroup) => total + warningGroup.warnings.length,
    loadWarnings.length
  );

  if (warningCount === 0) {
    return null;
  }

  return (
    <section className="warning-panel" aria-label={MESSAGES.configWarnings}>
      <p className="warning-panel__title">
        {MESSAGES.configWarningsTitle(warningCount)}
        <span className="warning-panel__hint">{MESSAGES.configWarningsHint}</span>
      </p>

      {loadWarnings.length > 0 && (
        <details className="warning-group" open>
          <summary>{`${MESSAGES.loadWarningsTitle} (${loadWarnings.length})`}</summary>
          <ul className="warning-panel__list">
            {loadWarnings.map((loadWarning, index) => (
              <li key={index}>{loadWarning}</li>
            ))}
          </ul>
        </details>
      )}

      {warningGroups.map(warningGroup => (
        <details key={warningGroup.kind} className="warning-group">
          <summary>{`${MESSAGES.warningGroupTitles[warningGroup.kind]} (${warningGroup.warnings.length})`}</summary>
          <p className="warning-group__hint">{MESSAGES.warningGroupHints[warningGroup.kind]}</p>
          <ul className="warning-panel__list">
            {warningGroup.warnings.map(warning => (
              <li key={warning.id}>
                <Button inline title={MESSAGES.goToWarningTarget} onClick={() => focusWarningTarget(warning.target)}>
                  {toWarningLabel(warning)}
                </Button>
              </li>
            ))}
          </ul>
        </details>
      ))}
    </section>
  );
};
