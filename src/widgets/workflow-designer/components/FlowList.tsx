import {MESSAGES} from '../constants/messages.constants';
import type {WorkflowConfig} from '../models/workflow-config.model';
import {countStates} from '../utils/flow.utils';

interface FlowListProps {
  config: WorkflowConfig;
}

export const FlowList = ({config}: FlowListProps) => {
  const groups = Object.entries(config.flows);

  if (groups.length === 0) {
    return <p className="widget__hint">{MESSAGES.emptyFlows}</p>;
  }

  return (
    <ul className="flow-list">
      {groups.map(([group, transitions]) => {
        const designer = config.designer[group];
        return (
          <li className="flow-list__item" key={group}>
            <span className="flow-list__name">{group}</span>
            <span className="flow-list__meta">
              {`${countStates(transitions, designer)} ${MESSAGES.states} · ${transitions.length} ${MESSAGES.transitions}`}
            </span>
            <span className="flow-list__initial">{`${MESSAGES.initialState}: ${designer?.initial ?? '—'}`}</span>
          </li>
        );
      })}
    </ul>
  );
};
