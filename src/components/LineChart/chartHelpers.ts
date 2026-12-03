// Helpers to set up a LineChart for one telemetry value. Not a component, so a separate file
// (the react-refresh lint rule wants component files to export only components).
import type { TimePoint } from "../../types/tabs";
import type { Limits, TelemetryValue } from "../../types/telemetry";
import type { LegendItem } from "../ChartLegend/ChartLegend";
import type { ChartLimit, ChartSeries } from "./LineChart";

/** Everything a chart card with clickable table rows needs for what is selected */
export interface ChartSetup {
    title: string;
    /** For "now showing: …" above the table */
    showing: string;
    /** The table rows that are highlighted */
    selectedLabels: string[];
    series: ChartSeries[];
    legendLines: LegendItem[];
    limits: ChartLimit[];
    axis: { yMin: number; yMax: number; yStep: number };
    unit: string;
    safeBand?: Limits;
}

/**
 * A chart with one value: its line with a dot on the newest value,
 * its own y-axis and its own limit lines (all from the data).
 */
export function singleValueChart(
    item: TelemetryValue,
    points: TimePoint[],
    decimals: number,
    title = `${item.label} over time`,
): ChartSetup {
    return {
        title,
        showing: item.label,
        selectedLabels: [item.label],
        series: [{ label: item.label, points, status: item.status, showDot: true }],
        legendLines: [{ swatch: "line", label: "Measured on board" }],
        limits: limitLines(item, decimals),
        axis: chartAxis(item, points),
        unit: item.unit ?? "",
        safeBand: item.range?.safe,
    };
}

/** Steps the y-axis numbers can have; the smallest one that gives at most MAX_TICKS numbers is used */
const NICE_STEPS = [0.5, 1, 2, 5, 10, 20, 25, 40, 50, 100, 200, 250, 500, 1000, 2000, 5000];
const MAX_TICKS = 8;

/**
 * The y-axis for one value: the ends of its range bar,
 * or from 0 to its highest point when it has no range.
 */
export function chartAxis(item: TelemetryValue, points: TimePoint[]) {
    const values = points.map((point) => point.value);
    const yMin = item.range?.min ?? Math.min(...values, 0);
    const yMax = item.range?.max ?? Math.max(...values, 1);
    const yStep = NICE_STEPS.find((step) => (yMax - yMin) / step <= MAX_TICKS) ?? NICE_STEPS[NICE_STEPS.length - 1];
    return { yMin, yMax, yStep };
}

/**
 * The limit lines of one value, from its range: red for the safe limits, yellow for the caution limits.
 * A limit at the end of the bar (like 100 % or 0 A) is not a real limit, so it gets no line.
 * A caution limit equal to the safe limit (no caution zone) gets no line either.
 */
export function limitLines(item: TelemetryValue, decimals: number): ChartLimit[] {
    const range = item.range;
    if (!range) return [];
    const unit = item.unit ? ` ${item.unit}` : "";
    const text = (value: number) => `${value.toFixed(decimals)}${unit}`;
    const inside = (value: number) => value > range.min && value < range.max;

    const lines: ChartLimit[] = [];
    if (inside(range.safe.max)) {
        lines.push({ value: range.safe.max, label: `Safe maximum ${text(range.safe.max)}`, tone: "critical" });
    }
    if (inside(range.safe.min)) {
        lines.push({ value: range.safe.min, label: `Safe minimum ${text(range.safe.min)}`, tone: "critical" });
    }
    if (inside(range.caution.max) && range.caution.max !== range.safe.max) {
        lines.push({ value: range.caution.max, label: `Warning above ${text(range.caution.max)}`, tone: "caution" });
    }
    if (inside(range.caution.min) && range.caution.min !== range.safe.min) {
        lines.push({ value: range.caution.min, label: `Warning below ${text(range.caution.min)}`, tone: "caution" });
    }
    return lines;
}

/**
 * The legend under a chart: the lines first, then the passes and only the limit kinds the chart really shows.
 * So the legend never explains something that is not in the chart.
 */
export function legendItems(lines: LegendItem[], limits: ChartLimit[]): LegendItem[] {
    const items: LegendItem[] = [...lines, { swatch: "pass", label: "Pass over the ground station: data arrives" }];
    if (limits.some((limit) => limit.tone === "critical" && limit.style !== "dotted")) {
        items.push({ swatch: "limit-critical", label: "Safe range" }, { swatch: "safe-range", label: "Inside the safe range" });
    }
    if (limits.some((limit) => limit.tone === "caution")) {
        items.push({ swatch: "limit-caution", label: "Warning: close to the limit" });
    }
    // A hard limit (dotted) is explained with its own label, e.g. "Battery cut-off 10.3 V"
    for (const limit of limits.filter((line) => line.style === "dotted")) {
        items.push({ swatch: "limit-dotted", label: limit.label });
    }
    return items;
}
