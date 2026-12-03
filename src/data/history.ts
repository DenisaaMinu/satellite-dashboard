// Helper for the mock history data behind the line charts. Example data, not real satellite values.
import type { TimePoint } from "../types/tabs";
import { demoTime } from "./time";

const MS_PER_MINUTE = 60_000;
const STEP_MINUTES = 5;

/**
 * Straight lines between a few story points, one point every 5 minutes,
 * like the lines in the Figma charts (up in sunlight, down in shadow).
 * Times are UTC on the demo day, e.g. ["07:00", 13.7]. The last story point is the newest value.
 */
export function zigzag(storyPoints: [string, number][]): TimePoint[] {
    const points: TimePoint[] = [];
    for (let i = 0; i < storyPoints.length - 1; i++) {
        const [fromTime, fromValue] = storyPoints[i];
        const [toTime, toValue] = storyPoints[i + 1];
        const from = new Date(`2026-11-24T${fromTime}:00Z`).getTime();
        const to = new Date(`2026-11-24T${toTime}:00Z`).getTime();
        for (let time = from; time < to; time += STEP_MINUTES * MS_PER_MINUTE) {
            const share = (time - from) / (to - from); // 0 at the start, 1 at the end
            const value = fromValue + (toValue - fromValue) * share;
            points.push({ time: demoTime(new Date(time).toISOString()), value: Math.round(value * 100) / 100 });
        }
    }
    const [lastTime, lastValue] = storyPoints[storyPoints.length - 1];
    points.push({ time: demoTime(`2026-11-24T${lastTime}:00Z`), value: lastValue });
    return points;
}
