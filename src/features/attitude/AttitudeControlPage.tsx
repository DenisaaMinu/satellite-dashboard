import { useState } from "react";
import {
    getAttitude,
    getAttitudeHistory,
    getOrbit,
    getOverview,
    getPasses,
    getPassSchedule,
    getPayload,
} from "../../api/telemetry";
import { useApi } from "../../api/useApi";
import { useNow } from "../../api/useNow";
import { ChartLegend } from "../../components/ChartLegend/ChartLegend";
import { LineChart } from "../../components/LineChart/LineChart";
import { chartAxis, legendItems, singleValueChart, type ChartSetup } from "../../components/LineChart/chartHelpers";
import { TabPage } from "../../components/TabPage/TabPage";
import { ValueCard } from "../../components/ValueCard/ValueCard";
import { ValueTable, type ValueTableRow } from "../../components/ValueTable/ValueTable";
import { toValueTableRow, type TableValue } from "../../components/ValueTable/tableValue";
import type { TelemetryValue } from "../../types/telemetry";
import {
    formatAxes,
    formatCameraToSun,
    formatMode,
    formatSafeRange,
    formatSunlight,
    STALE_DATA_NOTE,
} from "../../utils/format";
import { worstStatus } from "../../utils/status";

/** What the chart shows: one value, or the 3 magnetometer axes together */
type AttitudeChart = "bodyRate" | "pointingError" | "reactionWheelSpeed" | "magnetometer";

export function AttitudeControlPage() {
    const attitude = useApi(getAttitude);
    const history = useApi(getAttitudeHistory);
    const payload = useApi(getPayload); // camera to Sun
    const overview = useApi(getOverview); // satellite mode, for the pointing limit
    const orbit = useApi(getOrbit); // sunlight
    const passes = useApi(getPasses);
    const schedule = useApi(getPassSchedule);
    const now = useNow(); // live, re-renders every second
    // Which value the chart shows. Pointing error first, like Figma; clicking a table row changes it.
    const [selected, setSelected] = useState<AttitudeChart>("pointingError");

    if (!attitude || !history || !payload || !overview || !orbit || !passes || !schedule) return null; // still loading

    const { bodyRate, pointingError, reactionWheelSpeed } = attitude;
    const sunlight = orbit.sunlight;
    const pointingLimit = pointingError.range?.safe.max;

    const tiles = [
        {
            label: payload.cameraToSun.label,
            value: formatCameraToSun(payload.cameraToSun),
            status: payload.cameraToSun.status,
        },
        {
            // The pointing limit can depend on the mode, so the tile shows both
            label: "Pointing limit",
            value:
                pointingLimit === undefined
                    ? "No limit set"
                    : `${pointingLimit}° · ${formatMode(overview.satelliteMode.value)} mode`,
            status: pointingError.status,
        },
        {
            label: "Sunlight",
            value: formatSunlight(sunlight.value, orbit.nextSunlightChange, now),
            status: sunlight.status,
        },
    ];

    // The 3 magnetometer axes as one row: "21.4 / -8.7 / 35.2" (the unit is in the label, like Figma)
    const axes = [attitude.magnetometerX, attitude.magnetometerY, attitude.magnetometerZ];
    const magnetometer: TelemetryValue = {
        ...axes[0],
        label: "Magnetometer X, Y, Z (µT)",
        unit: undefined,
        status: worstStatus(axes) ?? "normal",
    };

    // The limits come from the data, so the table and the range bars can never disagree
    const tableValues: TableValue[] = [
        { item: bodyRate, lastOrbit: attitude.bodyRateLastOrbit, decimals: 1, safeRange: formatSafeRange(bodyRate, 1) },
        {
            item: pointingError,
            lastOrbit: attitude.pointingErrorLastOrbit,
            decimals: 1,
            safeRange: formatSafeRange(pointingError, 1),
        },
        {
            item: reactionWheelSpeed,
            lastOrbit: attitude.reactionWheelSpeedLastOrbit,
            decimals: 0,
            safeRange: formatSafeRange(reactionWheelSpeed, 0),
        },
        {
            item: magnetometer,
            lastOrbit: attitude.magnetometerLastOrbit,
            decimals: 1,
            now: formatAxes(axes, 1),
            // From Figma. Not a limit in the data: the Earth's magnetic field is at most about 65 µT,
            // so a bigger value points to a sensor problem. Still to confirm with the ADCS team.
            safeRange: "±65 per axis",
        },
    ];

    const rows = tableValues.map(toValueTableRow);

    let chart: ChartSetup;
    if (selected === "magnetometer") {
        // The 3 axes together, so you can compare them. No limits in the data, so no limit lines.
        const points = [...history.magnetometerX, ...history.magnetometerY, ...history.magnetometerZ];
        chart = {
            title: "Magnetometer X, Y, Z over time",
            showing: "Magnetometer X, Y, Z",
            selectedLabels: [magnetometer.label],
            series: [
                { label: attitude.magnetometerX.label, points: history.magnetometerX },
                { label: attitude.magnetometerY.label, points: history.magnetometerY, style: "dashed" },
                { label: attitude.magnetometerZ.label, points: history.magnetometerZ, style: "dotted" },
            ],
            legendLines: [
                { swatch: "line", label: "X" },
                { swatch: "line-dashed", label: "Y" },
                { swatch: "line-dotted", label: "Z" },
            ],
            limits: [],
            axis: chartAxis(magnetometer, points),
            unit: "µT",
        };
    } else {
        const decimals = selected === "reactionWheelSpeed" ? 0 : 1;
        chart = singleValueChart(attitude[selected], history[selected], decimals);
    }

    // From the clicked row to what the chart shows
    function showInChart(row: ValueTableRow) {
        if (row.label === magnetometer.label) setSelected("magnetometer");
        else if (row.label === bodyRate.label) setSelected("bodyRate");
        else if (row.label === pointingError.label) setSelected("pointingError");
        else if (row.label === reactionWheelSpeed.label) setSelected("reactionWheelSpeed");
    }

    return (
        <TabPage title="Attitude control" tiles={tiles} footnote={STALE_DATA_NOTE}>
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
                caption="Attitude control values"
                onRowClick={showInChart}
                isRowSelected={(row) => chart.selectedLabels.includes(row.label)}
                showing={chart.showing}
            />
        </TabPage>
    );
}
