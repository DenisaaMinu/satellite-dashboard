import { getPower, getOrbit } from "../../api/telemetry";
import { useApi } from "../../api/useApi";
import { useNow } from "../../api/useNow";
import { StatusBadge } from "../../components/StatusBadge/StatusBadge";
import { TabPage } from "../../components/TabPage/TabPage";
import { ValueTable, type ValueTableRow } from "../../components/ValueTable/ValueTable";
import type { MinMax } from "../../types/tabs";
import type { TelemetryValue } from "../../types/telemetry";
import {
    chargeLabels,
    formatMinMax,
    formatSafeRange,
    formatSunlight,
    formatValue,
    labelOrNoData,
    onOffLabels,
} from "../../utils/format";
import { summarizeValues } from "../../utils/status";

/** What is different per row of the table. The rest is the same for every row (see the map). */
interface PowerRow {
    item: TelemetryValue;
    lastOrbit: MinMax;
    decimals: number;
    safeRange?: string;
    /** Text instead of the single value, e.g. "3.62 – 3.68 V" for the cells */
    now?: string;
}

/** "12.0 – 16.0 V" -> "12.0 – 16.0 V (cut-off 10.3 V)". The cut-off is not in the data yet. */
function withCutOff(safeRange: string | undefined): string | undefined {
    return safeRange && `${safeRange} (cut-off 10.3 V)`;
}

export function PowerPage() {
    const power = useApi(getPower);
    const orbit = useApi(getOrbit);
    const now = useNow(); // live, re-renders every second

    if (!power || !orbit) return null; // still loading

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
    const tableRows: PowerRow[] = [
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
            now: cells.value === null ? "No data" : `${cells.displayValue} ${cells.unit}`,
            safeRange: cellsSafe && `${cellsSafe} per cell`,
        },
    ];

    // What is the same for every row
    const rows: ValueTableRow[] = tableRows.map((row) => ({
        label: row.item.label,
        now: row.now ?? formatValue(row.item, row.decimals),
        nowStatus: row.item.status,
        safeRange: row.safeRange,
        lowestHighest: formatMinMax(row.lastOrbit, row.item.unit, row.decimals),
        status: <StatusBadge status={row.item.status} variant="quiet" />,
    }));

    return (
        <TabPage title="Power" tiles={tiles}>
            <ValueTable
                rows={rows}
                lowestHighestHeader="Lowest / highest last orbit"
                caption="Power values"
            />
        </TabPage>
    );
}
