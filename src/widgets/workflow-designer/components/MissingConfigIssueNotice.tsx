import {MESSAGES} from '../constants/messages.constants';

interface MissingConfigIssueNoticeProps {
  configSummary: string;
}

export const MissingConfigIssueNotice = ({configSummary}: MissingConfigIssueNoticeProps) => (
  <div className="widget">
    <h1 className="widget__title">{MESSAGES.notFound}</h1>
    <p className="widget__hint">{MESSAGES.notFoundHint(configSummary)}</p>
  </div>
);
