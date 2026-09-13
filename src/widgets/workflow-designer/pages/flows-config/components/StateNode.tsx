import {Handle, type NodeProps, Position} from '@xyflow/react';

import {MESSAGES} from '../../../constants/messages.constants';
import type {StateFlowNode} from '../../../models/flow-graph.model';

export const StateNode = ({data, selected}: NodeProps<StateFlowNode>) => {
  const className = ['state-node', data.isInitial && 'state-node--initial', selected && 'state-node--selected']
    .filter(Boolean)
    .join(' ');

  return (
    <div className={className} title={data.stateName}>
      <Handle className="state-node__handle" type="target" position={Position.Left} isConnectable={false} />
      {data.isInitial && <span className="state-node__badge">{MESSAGES.initialState}</span>}
      <span className="state-node__name">{data.stateName}</span>
      <Handle className="state-node__handle" type="source" position={Position.Right} isConnectable={false} />
    </div>
  );
};
