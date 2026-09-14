interface ErrorMessageListProps {
  title: string;
  errorMessages: string[];
}

export const ErrorMessageList = ({title, errorMessages}: ErrorMessageListProps) => {
  if (errorMessages.length === 0) {
    return null;
  }

  return (
    <div className="error-message-list">
      <p className="error-message-list__title">{title}</p>
      <ul>
        {errorMessages.map((errorMessage, index) => (
          <li key={index}>{errorMessage}</li>
        ))}
      </ul>
    </div>
  );
};
