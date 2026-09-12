interface WarningListProps {
  warnings: string[];
}

export const WarningList = ({warnings}: WarningListProps) => (
  <ul className="widget__warnings">
    {warnings.map(warning => (
      <li key={warning}>{warning}</li>
    ))}
  </ul>
);
