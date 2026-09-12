import type {FlowDesigner, Transition} from '../models/workflow-config.model';

const collectStates = (transitions: Transition[], designer?: FlowDesigner): string[] => {
  const states = new Set<string>();
  transitions.forEach(transition => {
    states.add(transition.from);
    states.add(transition.to);
  });
  Object.keys(designer?.layout ?? {}).forEach(state => states.add(state));
  return [...states];
};

export const countStates = (transitions: Transition[], designer?: FlowDesigner): number =>
  collectStates(transitions, designer).length;
