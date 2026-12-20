import styles from "./PageState.module.css";

interface PageLoadingProps {
    label?: string;
}

/** Accessible loading placeholder replacing blank `return null` states */
export function PageLoading({ label = "Loading satellite telemetry..." }: PageLoadingProps) {
    return (
        <div role="status" aria-live="polite" aria-busy="true" className={styles.state}>
            <p className={styles.title}>{label}</p>
            <p className={styles.message}>Waiting for the latest ground station snapshot.</p>
        </div>
    );
}

interface PageErrorProps {
    message: string;
    onRetry?: () => void;
}

/** Recoverable error banner for failed telemetry requests */
export function PageError({ message, onRetry }: PageErrorProps) {
    return (
        <div role="alert" className={`${styles.state} ${styles.error}`}>
            <p className={styles.title}>Unable to load telemetry</p>
            <p className={styles.message}>{message}</p>
            {onRetry && (
                <button type="button" className={styles.retryButton} onClick={onRetry}>
                    Retry
                </button>
            )}
        </div>
    );
}
