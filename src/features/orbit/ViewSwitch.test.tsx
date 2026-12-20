import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "vitest-axe";
import { describe, expect, it, vi } from "vitest";
import { ViewSwitch } from "./ViewSwitch";

describe("ViewSwitch", () => {
    it("exposes aria-pressed state and triggers view changes on click", async () => {
        const user = userEvent.setup();
        const onChange = vi.fn();

        const { container } = render(<ViewSwitch value="3d" onChange={onChange} />);

        const globeBtn = screen.getByRole("button", { name: "3D globe" });
        const mapBtn = screen.getByRole("button", { name: "2D map" });

        expect(globeBtn).toHaveAttribute("aria-pressed", "true");
        expect(mapBtn).toHaveAttribute("aria-pressed", "false");

        await user.click(mapBtn);
        expect(onChange).toHaveBeenCalledWith("2d");

        expect(await axe(container)).toHaveNoViolations();
    });
});
