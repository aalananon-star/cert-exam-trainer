/** The nav bar above stays the way out. */
export function LoadError() {
  return (
    <section aria-label="Error">
      <p role="alert">Could not load your data.</p>
    </section>
  );
}

/** An exam's questions or lessons could not be fetched (a lost connection, or an exam never saved for offline use). */
export function BankLoadError({ onRetry }: { onRetry: () => void }) {
  return (
    <section aria-label="Error">
      <p role="alert">
        Could not load this exam&apos;s content. Check your connection.{' '}
        <button type="button" onClick={onRetry}>
          Try again
        </button>
      </p>
    </section>
  );
}
