import { useState } from "react";
import { getOrbit, getPasses, getPassSchedule, getPower, getPowerHistory } from "../../api/telemetry";
import { useApi } from "../../api/useApi";
import { useNow } from "../../api/useNow";
import { ChartLegend, type LegendItem } from "../../components/ChartLegend/ChartLegend";
import { LineChart, type ChartLimit, type ChartSeries } from "../../components/LineChart/LineChart";
import { chartAxis, legendItems, limitLines } from "../../components/LineChart/chartHelpers";
import { TabPage } from "../../components/TabPage/TabPage";
import { ValueCard } from "../../components/ValueCard/ValueCard";
import { ValueTable, type ValueTableRow } from "../../components/ValueTable/ValueTable";
import { toValueTableRow, type TableValue } from "../../components/ValueTable/tableValue";
import { chargeLabels, formatSafeRange, formatSummary, formatSunlight, labelOrNoData, onOffLabels } from "../../utils/format";
import type { PowerHistory } from "../../types/tabs";
import type { Limits, TelemetryValue } from "../../types/telemetry";
import { summarizeValues } from "../../utils/status";

/** V. Confirmed, but not in the data yet, so it lives here (used by the table and the chart). */
const BATTERY_CUT_OFF = 10.3;

/** Bottom and top of the battery chart's y-axis: our choice, only for the display */
const BATTERY_CHART_Y_MIN = 9.5;
const BATTERY_CHART_Y_MAX = 17;

/** What the chart shows: both batteries together, or one of the other values */
type PowerChart = "batteries" | Exclude<keyof PowerHistory, "battery1Voltage" | "battery2Voltage">;

/** Everything the chart card needs for what is selected */
interface ChartSetup {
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

/** "12.0 – 16.0 V" -> "12.0 – 16.0 V (cut-off 10.3 V)" */
function withCutOff(safeRange: string | undefined): string | undefined {
    return safeRange && `${safeRange} (cut-off ${BATTERY_CUT_OFF} V)`;
}

export function PowerPage() {
    const power = useApi(getPower);
    const orbit = useApi(getOrbit);
    const history = useApi(getPowerHistory);
    const passes = useApi(getPasses);
    const schedule = useApi(getPassSchedule);
    const now = useNow(); // live, re-renders every second
    // Which value the chart shows. Both batteries first, like Figma; clicking a table row changes it.
    const [selected, setSelected] = useState<PowerChart>("batteries");

    if (!power || !orbit || !history || !passes || !schedule) return null; // still loading

    const sunlight = orbit.sunlight;
    const charge = power.chargingState;
    const batteryHeater = power.batteryHeater;

    const tiles = [
        {
            label: charge.label,
            value: labelOrNoData(charge.value, chargeLabels),
            status: charge.status,
        },
        {
            label: batteryHeater.label,
            value: labelOrNoData(batteryHeater.value, onOffLabels),
            status: batteryHeater.status,
        },
        {
            label: "Sunlight",
            value: formatSunlight(sunlight.value, orbit.nextSunlightChange, now),
            status: sunlight.status,
        },
    ];

    const { battery1Voltage, battery2Voltage, stateOfCharge, solarArrayCurrent, totalPowerUse } = power;
    // The 8 cells as one row: "3.62 – 3.68", with the worst status of all cells
    const cells = summarizeValues(`Cell voltages (${power.cellVoltages.length} cells)`, power.cellVoltages, 2);
    const cellsSafe = formatSafeRange(cells, 1);
    const chargeRange = stateOfCharge.range;
    const solarRange = solarArrayCurrent.range;

    // The limits come from the data, so the table and the range bars can never disagree.
    // Only what is not in the data is typed here.
    const tableValues: TableValue[] = [
        {
            item: battery1Voltage,
            lastOrbit: power.battery1VoltageLastOrbit,
            decimals: 1,
            safeRange: withCutOff(formatSafeRange(battery1Voltage, 1)),
        },
        {
            item: battery2Voltage,
            lastOrbit: power.battery2VoltageLastOrbit,
            decimals: 1,
            safeRange: withCutOff(formatSafeRange(battery2Voltage, 1)),
        },
        {
            item: stateOfCharge,
            lastOrbit: power.stateOfChargeLastOrbit,
            decimals: 0,
            safeRange: chargeRange && `Warning below ${chargeRange.caution.min} %, critical below ${chargeRange.safe.min} %`,
        },
        {
            item: solarArrayCurrent,
            lastOrbit: power.solarArrayCurrentLastOrbit,
            decimals: 1,
            safeRange: solarRange && `Max ${solarRange.safe.max} A per input`,
        },
        {
            item: totalPowerUse,
            lastOrbit: power.totalPowerUseLastOrbit,
            decimals: 1,
            // Typical use, not a limit, so it is not in the data as a range
            safeRange: "Normally 11.7 – 17.5 W",
        },
        {
            item: cells,
            lastOrbit: power.cellVoltagesLastOrbit,
            decimals: 2,
            now: formatSummary(cells),
            safeRange: cellsSafe && `${cellsSafe} per cell`,
        },
    ];

    const rows = tableValues.map(toValueTableRow);

    // The other values: one line each, with its own y-axis and limits (all from the data)
    const singleCharts: Record<Exclude<PowerChart, "batteries">, { item: TelemetryValue; decimals: number; title: string }> = {
        stateOfCharge: { item: stateOfCharge, decimals: 0, title: `${stateOfCharge.label} over time` },
        solarArrayCurrent: { item: solarArrayCurrent, decimals: 1, title: `${solarArrayCurrent.label} over time` },
        totalPowerUse: { item: totalPowerUse, decimals: 1, title: `${totalPowerUse.label} over time` },
        // The line is the lowest cell (a low cell is the risk), the limits are per cell
        cellVoltages: { item: cells, decimals: 1, title: "Lowest cell voltage over time" },
    };

    let chart: ChartSetup;
    if (selected === "batteries") {
        // Both batteries, like Figma: only the safe range and the cut-off (no guessed caution lines)
        const batterySafe = battery1Voltage.range?.safe;
        const limits: ChartLimit[] = [
            { value: BATTERY_CUT_OFF, label: `Battery cut-off ${BATTERY_CUT_OFF} V`, tone: "critical", style: "dotted" },
        ];
        if (batterySafe) {
            limits.push(
                { value: batterySafe.max, label: `Safe maximum ${batterySafe.max.toFixed(1)} V`, tone: "critical" },
                { value: batterySafe.min, label: `Safe minimum ${batterySafe.min.toFixed(1)} V`, tone: "critical" },
            );
        }
        chart = {
            title: "Battery 1 and 2 voltage over time",
            showing: "Battery 1 and 2 voltage",
            selectedLabels: [battery1Voltage.label, battery2Voltage.label],
            series: [
                { label: battery1Voltage.label, points: history.battery1Voltage, status: battery1Voltage.status },
                { label: battery2Voltage.label, points: history.battery2Voltage, style: "dashed", status: battery2Voltage.status },
            ],
            legendLines: [
                { swatch: "line", label: "Battery 1" },
                { swatch: "line-dashed", label: "Battery 2" },
            ],
            limits,
            axis: { yMin: BATTERY_CHART_Y_MIN, yMax: BATTERY_CHART_Y_MAX, yStep: 2 },
            unit: "V",
            safeBand: batterySafe,
        };
    } else {
        const { item, decimals, title } = singleCharts[selected];
        const points = history[selected];
        chart = {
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

    // From the clicked row to what the chart shows: a battery row shows both batteries
    function showInChart(row: ValueTableRow) {
        if (row.label === battery1Voltage.label || row.label === battery2Voltage.label) {
            setSelected("batteries");
            return;
        }
        const names = Object.keys(singleCharts) as Exclude<PowerChart, "batteries">[];
        const name = names.find((key) => singleCharts[key].item.label === row.label);
        if (name) setSelected(name);
    }

    return (
        <TabPage title="Power" tiles={tiles}>
            <ValueCard title={chart.title} subtitle="Last 3 orbits (about 5 hours)">
                <LineChart
                    series={chart.series}
                    {...chart.axis}
                    unit={chart.unit}
                    safeBand={chart.safeBand}
                    limits={chart.limits}
                    passes={passes}
                    nextPassStart={schedule.nextPassStart}
                />
                <ChartLegend items={legendItems(chart.legendLines, chart.limits)} />
            </ValueCard>

            <ValueTable
                rows={rows}
                lowestHighestHeader="Lowest / highest last orbit"
                caption="Power values"
                onRowClick={showInChart}
                isRowSelected={(row) => chart.selectedLabels.includes(row.label)}
                showing={chart.showing}
            />
        </TabPage>
    );
}
