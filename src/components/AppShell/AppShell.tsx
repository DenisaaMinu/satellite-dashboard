import { Outlet } from "react-router";
import { Sidebar } from "../Sidebar/Sidebar";
import { TopBar } from "../TopBar/TopBar";
import { AlertsProvider } from "../../features/alerts/AlertsProvider";

import "../../styles/accessibility.css";
import styles from "./AppShell.module.css";

// Layout around every tab. The router puts the current tab page where <Outlet /> is.
// AlertsProvider: the alerts are shared by the top bar and the Overview.
export function AppShell() {
    return (
        <AlertsProvider>
            <a href="#main-content" className="skip-link">
                Skip to main content
            </a>
            <div className={styles.shell}>
                <header className={styles.topbar}>
                    <TopBar />
                </header>
                <nav className={styles.sidebar} aria-label="Dashboard tabs">
                    <Sidebar />
                </nav>
                <main id="main-content" tabIndex={-1} className={styles.content}>
                    <Outlet />
                </main>
            </div>
        </AlertsProvider>
    );
}
