export default function ErrorMessage({ message, onRetry }) {
  return (
    <div>
      <p className="error" role="alert">Error: {message}</p>
      {onRetry && <button type="button" className="btn" onClick={onRetry}>Try again</button>}
    </div>
  );
}