import {MESSAGES} from '../constants/messages.constants';

interface ConfigLoadErrorNoticeProps {
  error: string;
}

export const ConfigLoadErrorNotice = ({error}: ConfigLoadErrorNoticeProps) => (
  <div className="widget">
    <h1 className="widget__title">{MESSAGES.loadError}</h1>
    <p className="widget__error">{error}</p>
  </div>
);
