import { useCallback, useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import {
    acknowledgeAlert,
    getAlerts,
    getDataVersion,
    onDataChange,
    undoAcknowledge as undoAcknowledgeAlert,
} from "../../api/telemetry";
import type { Alert } from "../../types/alerts";
import { AlertsContext } from "./alertsContext";

// Loads the alerts, and again whenever new data arrives, and gives them to everything inside it.
export function AlertsProvider({ children }: { children: ReactNode }) {
    const [alerts, setAlerts] = useState<Alert[]>();
    const dataVersion = useSyncExternalStore(onDataChange, getDataVersion);

    useEffect(() => {
        let stillOpen = true;
        getAlerts()
            .then((result) => {
                if (stillOpen) setAlerts(result);
            })
            .catch((err: unknown) => {
                console.error("Failed to load satellite alerts:", err);
                if (stillOpen) setAlerts([]);
            });
        return () => {
            stillOpen = false;
        };
    }, [dataVersion]);

    // Tell the api (later: the backend), then load the list again so everyone sees the change.
    const acknowledge = useCallback((id: string) => {
        void acknowledgeAlert(id)
            .then(getAlerts)
            .then(setAlerts)
            .catch((err: unknown) => {
                console.error("Failed to acknowledge alert:", err);
            });
    }, []);

    const undoAcknowledge = useCallback((id: string) => {
        void undoAcknowledgeAlert(id)
            .then(getAlerts)
            .then(setAlerts)
            .catch((err: unknown) => {
                console.error("Failed to undo alert acknowledgement:", err);
            });
    }, []);

    return <AlertsContext.Provider value={{ alerts, acknowledge, undoAcknowledge }}>{children}</AlertsContext.Provider>;
}
