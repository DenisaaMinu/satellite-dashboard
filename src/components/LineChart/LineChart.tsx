import type { IsoTime, Limits, Status } from "../../types/telemetry";
import type { TimePoint } from "../../types/tabs";
import { formatUtcTime } from "../../utils/format";
import { toProblemStatus } from "../../utils/status";

import styles from "./LineChart.module.css";

const HOUR_MS = 3_600_000;

/** One line in the chart, e.g. "Battery 1 voltage" */
export interface ChartSeries {
    label: string;
    /** Oldest first. The last point is the newest data we have. */
    points: TimePoint[];
    /** Solid for the main line, dashed and dotted for a second and third one (default: solid) */
    style?: "solid" | "dashed" | "dotted";
    /** Status of the newest value. A problem gets a coloured dot with the value next to it. */
    status?: Status;
    /** Also show a dot on the newest value when it is not a problem */
    showDot?: boolean;
}

/** A horizontal line, e.g. "Safe maximum 16.0 V" */
export interface ChartLimit {
    value: number;
    label: string;
    tone: "critical" | "caution";
    /** Dashed for safe limits, dotted for a hard limit like the battery cut-off (default: dashed) */
    style?: "dashed" | "dotted";
}

interface LineChartProps {
    series: ChartSeries[];
    /** Bottom and top of the y-axis */
    yMin: number;
    yMax: number;
    /** Distance between the numbers on the y-axis */
    yStep: number;
    /** Above the y-axis and after the dot's value, e.g. "V" */
    unit: string;
    /** Green background between these values */
    safeBand?: Limits;
    limits?: ChartLimit[];
    /** Passes over the ground station: the moments data arrives */
    passes: { id: number; start: IsoTime; end: IsoTime }[];
    nextPassStart: IsoTime;
}

const time = (value: IsoTime | number) => new Date(value).getTime();

// Line chart of values over time, with the passes, the limits and the "not received yet" area.
// The lines are an SVG; all text is normal HTML, so it stays sharp and uses our font tokens.
// Based on StorageChart (Payload tab), made general so every tab can use it.
export function LineChart({ series, yMin, yMax, yStep, unit, safeBand, limits = [], passes, nextPassStart }: LineChartProps) {
    const allPoints = series.flatMap((line) => line.points);
    if (allPoints.length === 0) return <p className={styles.empty}>No data</p>;

    // x-axis: from the oldest point to the whole hour after the next pass
    const start = Math.min(...allPoints.map((point) => time(point.time)));
    const end = Math.ceil(time(nextPassStart) / HOUR_MS) * HOUR_MS;
    const newestTime = Math.max(...allPoints.map((point) => time(point.time)));

    // From a time or a value to a % of the plot (0 = left/bottom, 100 = right/top)
    const x = (moment: IsoTime | number) => ((time(moment) - start) / (end - start)) * 100;
    const y = (value: number) => ((value - yMin) / (yMax - yMin)) * 100;

    // A label on every whole hour, and on every yStep from the first one above yMin
    const hours: number[] = [];
    for (let hour = Math.ceil(start / HOUR_MS) * HOUR_MS; hour <= end; hour += HOUR_MS) hours.push(hour);
    const ticks: number[] = [];
    for (let tick = Math.ceil(yMin / yStep) * yStep; tick <= yMax; tick += yStep) ticks.push(tick);

    const visiblePasses = passes.filter((pass) => x(pass.end) > 0 && x(pass.start) < 100);

    const ariaLabel = series
        .map((line) => {
            const newest = line.points[line.points.length - 1];
            return newest ? `${line.label}: now ${newest.value} ${unit} at ${formatUtcTime(newest.time)} UTC.` : "";
        })
        .join(" ");

    return (
        <figure className={styles.chart} role="img" aria-label={ariaLabel}>
            <span className={styles.unit}>{unit}</span>

            <div className={styles.yAxis}>
                {ticks.map((tick) => (
                    <span key={tick} className={styles.tick} style={{ bottom: `${y(tick)}%` }}>
                        {tick}
                    </span>
                ))}
            </div>

            <div className={styles.plot}>
                {safeBand && (
                    <div
                        className={styles.safeBand}
                        style={{ bottom: `${y(safeBand.min)}%`, height: `${y(safeBand.max) - y(safeBand.min)}%` }}
                    />
                )}

                {visiblePasses.map((pass) => (
                    <div
                        key={pass.id}
                        className={styles.passBand}
                        style={{ left: `${x(pass.start)}%`, width: `${x(pass.end) - x(pass.start)}%` }}
                    />
                ))}

                {/* After the newest data: nothing received yet */}
                <div className={styles.notReceived} style={{ left: `${x(newestTime)}%` }}>
                    <span className={styles.notReceivedText}>
                        Not received yet{"\n"}next pass {formatUtcTime(nextPassStart)} UTC
                    </span>
                </div>

                {limits.map((limit) => (
                    <div
                        key={limit.label}
                        className={`${styles.limit} ${styles[limit.tone]} ${limit.style === "dotted" ? styles.dotted : ""}`}
                        style={{ bottom: `${y(limit.value)}%` }}
                    >
                        <span className={styles.limitLabel}>{limit.label}</span>
                    </div>
                ))}

                {/* preserveAspectRatio="none": stretch to fill the plot, whatever its size */}
                <svg className={styles.svg} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                    {series.map((line) => (
                        <polyline
                            key={line.label}
                            className={[styles.line, line.style === "dashed" && styles.dashed, line.style === "dotted" && styles.lineDotted].filter(Boolean).join(" ")}
                            // SVG: 0,0 is top left, so y is flipped (100 - y)
                            points={line.points.map((point) => `${x(point.time)},${100 - y(point.value)}`).join(" ")}
                        />
                    ))}
                </svg>

                {series.map((line) => {
                    const newest = line.points[line.points.length - 1];
                    const problem = line.status ? toProblemStatus(line.status) : undefined;
                    if (!newest || (!problem && !line.showDot)) return null;
                    const left = x(newest.time);
                    const bottom = y(newest.value);
                    return (
                        <div key={line.label}>
                            <div
                                className={problem ? `${styles.dot} ${styles[problem]}` : styles.dot}
                                style={{ left: `${left}%`, bottom: `${bottom}%` }}
                            />
                            {problem && (
                                <span
                                    className={`${styles.dotLabel} ${styles[problem]}`}
                                    style={{ right: `${100 - left}%`, bottom: `${bottom}%` }}
                                >
                                    {newest.value} {unit}
                                </span>
                            )}
                        </div>
                    );
                })}
            </div>

            <div className={styles.xAxis}>
                {hours.map((hour) => (
                    <span key={hour} className={styles.hour} style={{ left: `${x(hour)}%` }}>
                        {formatUtcTime(new Date(hour))}
                    </span>
                ))}
            </div>
        </figure>
    );
}
