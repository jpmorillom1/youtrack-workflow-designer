import {MESSAGES} from '../../../constants/messages.constants';
import type {IssueTypeRow} from '../../../models/workflow-config.model';

interface IssueTypeNotesProps {
  issueTypeRow: IssueTypeRow;
}

export const IssueTypeNotes = ({issueTypeRow}: IssueTypeNotesProps) => (
  <>
    {!issueTypeRow.isInProject && <span className="issue-type-table__note">{MESSAGES.issueTypeNotInProject}</span>}
    {issueTypeRow.isFlowMissing && issueTypeRow.flowName !== null && (
      <span className="issue-type-table__note issue-type-table__note--error">
        {MESSAGES.issueTypeFlowMissing(issueTypeRow.flowName)}
      </span>
    )}
    {issueTypeRow.isInProject && issueTypeRow.flowName === null && (
      <span className="issue-type-table__note issue-type-table__note--warning">
        {MESSAGES.unmappedIssueTypeWarning}
      </span>
    )}
  </>
);
