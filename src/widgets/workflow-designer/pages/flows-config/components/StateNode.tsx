import {Handle, type NodeProps, Position, useConnection} from '@xyflow/react';

import {MESSAGES} from '../../../constants/messages.constants';
import type {StateFlowNode} from '../../../models/flow-graph.model';
import {joinClassNames} from '../../../utils/class-name.utils';

export const StateNode = ({id, data, selected}: NodeProps<StateFlowNode>) => {
  const isConnectionTarget = useConnection(connection => connection.inProgress && connection.fromNode.id !== id);

  const stateNodeClassName = joinClassNames(
    'state-node',
    data.isInitial && 'state-node--initial',
    selected && 'state-node--selected'
  );

  return (
    <div className={stateNodeClassName} title={data.stateName}>
      <Handle
        className={joinClassNames(
          'state-node__target-handle',
          isConnectionTarget && 'state-node__target-handle--active'
        )}
        type="target"
        position={Position.Left}
        isConnectableStart={false}
      />
      {data.isInitial && <span className="state-node__badge">{MESSAGES.initialState}</span>}
      <span className="state-node__name">{data.stateName}</span>
      <Handle
        className="state-node__source-handle"
        type="source"
        position={Position.Right}
        title={MESSAGES.dragToConnect}
      />
    </div>
  );
};
