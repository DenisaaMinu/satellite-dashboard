import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { getDataVersion, onDataChange } from "./telemetry";

export interface ApiQueryState<T> {
    data: T | undefined;
    isLoading: boolean;
    error: string | null;
    retry: () => void;
}

/**
 * Loads telemetry with deterministic loading, error, and retry state.
 */
export function useApiQuery<T>(load: () => Promise<T>): ApiQueryState<T> {
    const [data, setData] = useState<T>();
    const [error, setError] = useState<string | null>(null);
    const [attempt, setAttempt] = useState(0);
    const dataVersion = useSyncExternalStore(onDataChange, getDataVersion);

    const retry = useCallback(() => {
        setError(null);
        setAttempt((count) => count + 1);
    }, []);

    useEffect(() => {
        let stillOpen = true;
        load()
            .then((result) => {
                if (stillOpen) {
                    setData(result);
                    setError(null);
                }
            })
            .catch((err: unknown) => {
                if (stillOpen) {
                    const message = err instanceof Error ? err.message : "Unexpected error loading telemetry data.";
                    setError(message);
                }
            });
        return () => {
            stillOpen = false;
        };
    }, [load, dataVersion, attempt]);

    return {
        data,
        isLoading: data === undefined && error === null,
        error,
        retry,
    };
}

/**
 * Backward-compatible shorthand used by existing pages.
 * Pass the function itself (getCommunications), not a new arrow function.
 */
export function useApi<T>(load: () => Promise<T>): T | undefined {
    const { data } = useApiQuery(load);
    return data;
}
