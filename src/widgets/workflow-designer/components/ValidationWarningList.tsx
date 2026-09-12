import {MESSAGES} from '../constants/messages.constants';

interface ValidationWarningListProps {
  warnings: string[];
}

export const ValidationWarningList = ({warnings}: ValidationWarningListProps) => {
  if (warnings.length === 0) {
    return null;
  }

  return (
    <section className="warning-panel" aria-label={MESSAGES.configWarnings}>
      <ul className="warning-panel__list">
        {warnings.map((warning, index) => (
          <li key={index}>{warning}</li>
        ))}
      </ul>
    </section>
  );
};
