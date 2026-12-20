import { render, screen } from "@testing-library/react";
import { axe } from "vitest-axe";
import { describe, expect, it } from "vitest";
import { BarChart, type Bar } from "./BarChart";

const BARS: Bar[] = [
    { id: 1, label: "10:20", value: 4.5, valueLabel: "+4.5", kind: "earlier" },
    { id: 2, label: "11:56", value: 6.0, valueLabel: "+6.0", kind: "latest" },
];

describe("BarChart", () => {
    it("exposes screen-reader summary via role=img and passes axe accessibility scan", async () => {
        const { container } = render(
            <BarChart
                bars={BARS}
                yMax={10}
                yStep={2}
                yUnit="dB"
                xAxisLabel="Pass start, UTC"
                referenceLine={{ value: 3, label: "Safe minimum", tone: "critical" }}
                safeBand={{ min: 3, max: 10 }}
                description="Signal strength per pass"
            />,
        );

        const chart = screen.getByRole("img");
        expect(chart).toHaveAttribute("aria-label", expect.stringContaining("Signal strength per pass"));
        expect(chart).toHaveAttribute("aria-label", expect.stringContaining("11:56: +6.0"));
        expect(await axe(container)).toHaveNoViolations();
    });
});
