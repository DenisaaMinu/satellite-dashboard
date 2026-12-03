import { useState } from "react";
import { getOrbit, getPasses, getPassSchedule, getPayload, getPower, getThermal, getThermalHistory } from "../../api/telemetry";
import { useApi } from "../../api/useApi";
import { useNow } from "../../api/useNow";
import { ChartLegend } from "../../components/ChartLegend/ChartLegend";
import { LineChart } from "../../components/LineChart/LineChart";
import { chartAxis, legendItems, limitLines } from "../../components/LineChart/chartHelpers";
import { StatusBadge } from "../../components/StatusBadge/StatusBadge";
import { TabPage } from "../../components/TabPage/TabPage";
import { ValueCard } from "../../components/ValueCard/ValueCard";
import { ValueTable, type ValueTableRow } from "../../components/ValueTable/ValueTable";
import { toValueTableRow, type TableValue } from "../../components/ValueTable/tableValue";
import {
    formatSafeRange,
    formatShortAge,
    formatSummary,
    formatSunlight,
    isStale,
    labelOrNoData,
    onOffLabels,
} from "../../utils/format";
import type { ThermalHistory } from "../../types/tabs";
import type { TelemetryValue } from "../../types/telemetry";
import { summarizeValues } from "../../utils/status";


/** Which temperature the chart shows: one of the lines in ThermalHistory */
type ChartKey = keyof ThermalHistory;

export function ThermalPage() {
    const thermal = useApi(getThermal);
    const history = useApi(getThermalHistory);
    const payload = useApi(getPayload); // payload temperature and the camera
    const power = useApi(getPower); // battery heater
    const orbit = useApi(getOrbit); // sunlight
    const passes = useApi(getPasses);
    const schedule = useApi(getPassSchedule);
    const now = useNow(); // live, re-renders every second
    // Which value the chart shows. Battery 2 first, like Figma; clicking a table row changes it.
    const [selected, setSelected] = useState<ChartKey>("battery2Temperature");

    if (!thermal || !history || !payload || !power || !orbit || !passes || !schedule) return null; // still loading

    const batteryHeater = power.batteryHeater;
    const sunlight = orbit.sunlight;
    const camera = payload.camera;

    const tiles = [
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
        {
            label: camera.label,
            value: labelOrNoData(camera.value, onOffLabels),
            status: camera.status,
        },
    ];

    const { battery1Temperature, battery2Temperature, flightComputerTemperature, reactionWheelTemperature } = thermal;
    const payloadTemperature = payload.payloadTemperature;
    // The 6 panels as one row: "8.0 – 31.5", with the worst status of all panels
    const panels = thermal.solarPanelTemperatures;
    const solarPanels = summarizeValues(`Solar panel temperatures (${panels.length} sides)`, panels, 1);
    // Payload temperature was measured long ago: grey "Stale" badge instead of the normal one
    const payloadStale = isStale(payloadTemperature.measuredAt, payloadTemperature.receivedAt);

    // The limits come from the data, so the table and the range bars can never disagree
    const tableValues: TableValue[] = [
        {
            item: battery1Temperature,
            lastOrbit: thermal.battery1TemperatureLastOrbit,
            decimals: 1,
            safeRange: formatSafeRange(battery1Temperature, 0),
        },
        {
            item: battery2Temperature,
            lastOrbit: thermal.battery2TemperatureLastOrbit,
            decimals: 1,
            safeRange: formatSafeRange(battery2Temperature, 0),
        },
        {
            item: flightComputerTemperature,
            lastOrbit: thermal.flightComputerTemperatureLastOrbit,
            decimals: 1,
            safeRange: formatSafeRange(flightComputerTemperature, 0),
        },
        {
            item: payloadTemperature,
            lastOrbit: thermal.payloadTemperatureLastOrbit,
            decimals: 1,
            safeRange: formatSafeRange(payloadTemperature, 0),
            status: payloadStale ? (
                <StatusBadge status="off" label={`Stale · ${formatShortAge(payloadTemperature.measuredAt, now)} old`} />
            ) : undefined,
        },
        {
            item: solarPanels,
            lastOrbit: thermal.solarPanelTemperaturesLastOrbit,
            decimals: 1,
            now: formatSummary(solarPanels),
            safeRange: formatSafeRange(solarPanels, 0),
        },
        {
            item: reactionWheelTemperature,
            lastOrbit: thermal.reactionWheelTemperatureLastOrbit,
            decimals: 1,
            safeRange: formatSafeRange(reactionWheelTemperature, 0),
        },
    ];

    const rows = tableValues.map(toValueTableRow);

    // The chart: the selected value, its line, its y-axis and its limits (all from the data)
    const chartItems: Record<ChartKey, TelemetryValue> = {
        battery1Temperature,
        battery2Temperature,
        flightComputerTemperature,
        payloadTemperature,
        solarPanelTemperatures: solarPanels,
        reactionWheelTemperature,
    };
    const chartItem = chartItems[selected];

    const chartPoints = history[selected];
    const chartLimits = limitLines(chartItem, 0);

    // From the clicked row back to its line: the row with the same label as one of the chart items
    function showInChart(row: ValueTableRow) {
        const key = (Object.keys(chartItems) as ChartKey[]).find((name) => chartItems[name].label === row.label);
        if (key) setSelected(key);
    }

    return (
        <TabPage
            title="Thermal"
            tiles={tiles}
            footnote={'Stale data is shown in grey with its age, never in green: green means "known to be good now".'}
        >
            <ValueCard title={`${chartItem.label} over time`} subtitle="Last 3 orbits (about 5 hours)">
                <LineChart
                    series={[{ label: chartItem.label, points: chartPoints, status: chartItem.status, showDot: true }]}
                    {...chartAxis(chartItem, chartPoints)}
                    unit={chartItem.unit ?? ""}
                    safeBand={chartItem.range?.safe}
                    limits={chartLimits}
                    passes={passes}
                    nextPassStart={schedule.nextPassStart}
                />
                <ChartLegend items={legendItems([{ swatch: "line", label: "Measured on board" }], chartLimits)} />
            </ValueCard>

            <ValueTable
                rows={rows}
                lowestHighestHeader="Lowest / highest last orbit"
                caption="Thermal values"
                onRowClick={showInChart}
                isRowSelected={(row) => row.label === chartItem.label}
                showing={chartItem.label}
            />
        </TabPage>
    );
}
