import {MESSAGES} from '../../../constants/messages.constants';
import type {WorkflowConfig} from '../../../models/workflow-config.model';
import {countStateNames} from '../../../utils/workflow-config.utils';

interface FlowSummaryListProps {
  config: WorkflowConfig;
}

export const FlowSummaryList = ({config}: FlowSummaryListProps) => {
  const flowEntries = Object.entries(config.flows);

  if (flowEntries.length === 0) {
    return <p className="widget__hint">{MESSAGES.emptyFlows}</p>;
  }

  return (
    <ul className="flow-list">
      {flowEntries.map(([flowName, transitions]) => {
        const flowDesigner = config.designer[flowName];
        return (
          <li className="flow-list__item" key={flowName}>
            <span className="flow-list__name">{flowName}</span>
            <span className="flow-list__meta">
              {`${countStateNames(transitions, flowDesigner)} ${MESSAGES.states} · ${transitions.length} ${MESSAGES.transitions}`}
            </span>
            <span className="flow-list__initial">
              {`${MESSAGES.initialState}: ${flowDesigner?.initial ?? MESSAGES.noInitialState}`}
            </span>
          </li>
        );
      })}
    </ul>
  );
};
