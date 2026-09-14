import {MESSAGES} from '../../constants/messages.constants';
import type {WorkflowConfig} from '../../models/workflow-config.model';
import {collectIssueTypeRows} from '../../utils/workflow-config-edit.utils';
import {IssueTypeFlowSelect} from './components/IssueTypeFlowSelect';
import {IssueTypeNotes} from './components/IssueTypeNotes';

interface IssueTypesConfigProps {
  config: WorkflowConfig;
  projectIssueTypes: string[];
}

export const IssueTypesConfig = ({config, projectIssueTypes}: IssueTypesConfigProps) => {
  const issueTypeRows = collectIssueTypeRows(config, projectIssueTypes);
  const flowNames = Object.keys(config.flows);

  return (
    <section className="designer-section">
      <p className="widget__hint">{MESSAGES.issueTypesHint}</p>

      {issueTypeRows.length === 0 ? (
        <p className="widget__hint">{MESSAGES.emptyIssueTypes}</p>
      ) : (
        <table className="issue-type-table">
          <thead>
            <tr>
              <th>{MESSAGES.issueTypeColumn}</th>
              <th>{MESSAGES.flowColumn}</th>
            </tr>
          </thead>
          <tbody>
            {issueTypeRows.map(issueTypeRow => (
              <tr key={issueTypeRow.issueType}>
                <td>
                  <span className="issue-type-table__name">{issueTypeRow.issueType}</span>
                  <IssueTypeNotes issueTypeRow={issueTypeRow} />
                </td>
                <td>
                  <IssueTypeFlowSelect issueTypeRow={issueTypeRow} flowNames={flowNames} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
};
