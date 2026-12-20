import { render, screen } from "@testing-library/react";
import { axe } from "vitest-axe";
import { describe, expect, it } from "vitest";
import { DataTable, type Column } from "./DataTable";

interface Row {
    id: number;
    metric: string;
    value: string;
}

const COLUMNS: Column<Row>[] = [
    { header: "Metric", cell: (row) => row.metric },
    { header: "Now", cell: (row) => row.value, strong: true },
];

const ROWS: Row[] = [
    { id: 1, metric: "Altitude", value: "512 km" },
    { id: 2, metric: "Orbital velocity", value: "7.61 km/s" },
];

describe("DataTable", () => {
    it("renders semantic table headers, caption, and passes axe accessibility scan", async () => {
        const { container } = render(
            <DataTable columns={COLUMNS} rows={ROWS} rowKey={(r) => r.id} caption="Orbit telemetry values" />,
        );

        expect(screen.getByRole("table", { name: "Orbit telemetry values" })).toBeVisible();
        expect(screen.getByRole("columnheader", { name: "Metric" })).toHaveAttribute("scope", "col");
        expect(screen.getByText("512 km")).toBeVisible();
        expect(await axe(container)).toHaveNoViolations();
    });
});
