import { useEffect, useRef, useState } from "react";
import styles from "./HelpMenu.module.css";

const HELP_PANEL_ID = "operator-help-panel";

/**
 * Consistent operator help & privacy disclosure anchored in TopBar across every tab.
 * Satisfies WCAG 2.2 SC 3.2.6 (Consistent Help) and OWASP MASVS-PRIVACY-3 (Transparency).
 */
export function HelpMenu() {
    const [open, setOpen] = useState(false);
    const rootRef = useRef<HTMLDivElement>(null);
    const buttonRef = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        if (!open) return;

        function onKeyDown(event: KeyboardEvent) {
            if (event.key === "Escape") {
                setOpen(false);
                buttonRef.current?.focus();
            }
        }
        function onPointerDown(event: PointerEvent) {
            if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
        }

        document.addEventListener("keydown", onKeyDown);
        document.addEventListener("pointerdown", onPointerDown);
        return () => {
            document.removeEventListener("keydown", onKeyDown);
            document.removeEventListener("pointerdown", onPointerDown);
        };
    }, [open]);

    return (
        <div className={styles.root} ref={rootRef}>
            <button
                ref={buttonRef}
                type="button"
                className={styles.button}
                aria-expanded={open}
                aria-controls={HELP_PANEL_ID}
                aria-label="Operator help and data disclosure"
                onClick={() => setOpen((prev) => !prev)}
            >
                Help
            </button>

            {open && (
                <div
                    id={HELP_PANEL_ID}
                    className={styles.panel}
                    role="region"
                    aria-label="Operator help and data disclosure"
                >
                    <h2 className={styles.heading}>Operator Help — InhollandSat-1</h2>

                    <h3 className={styles.sectionTitle}>Keyboard &amp; Accessibility</h3>
                    <ul className={styles.list}>
                        <li>Press Tab at the top of the page to use &ldquo;Skip to main content&rdquo;.</li>
                        <li>Press Escape to close the Alerts or Help panels and return focus.</li>
                        <li>On the Orbit tab, use the on-screen 3D globe rotate/zoom buttons or switch to 2D map.</li>
                    </ul>

                    <h3 className={styles.sectionTitle}>Data &amp; Privacy Notice (MASVS-PRIVACY-3)</h3>
                    <p className={styles.text}>
                        This dashboard displays satellite telemetry in UTC using bundled offline NaturalEarthII imagery.
                        No personal user data, analytics trackers, or third-party cookies are collected or transmitted.
                    </p>

                    <button
                        type="button"
                        className={styles.closeButton}
                        onClick={() => {
                            setOpen(false);
                            buttonRef.current?.focus();
                        }}
                    >
                        Close help
                    </button>
                </div>
            )}
        </div>
    );
}
