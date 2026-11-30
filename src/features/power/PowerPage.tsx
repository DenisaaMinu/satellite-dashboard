import { getPower, getOrbit } from "../../api/telemetry";
import { useApi } from "../../api/useApi";
import { useNow } from "../../api/useNow";
import { TabPage } from "../../components/TabPage/TabPage";
import { chargeLabels, formatSunlight, labelOrNoData, onOffLabels } from "../../utils/format";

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

    return (
        <TabPage title="Power" tiles={tiles}>
            <>{/* TODO: battery voltage chart and value table */}</>
        </TabPage>
    );
}
