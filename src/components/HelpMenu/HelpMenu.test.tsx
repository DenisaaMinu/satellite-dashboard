import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "vitest-axe";
import { describe, expect, it } from "vitest";
import { HelpMenu } from "./HelpMenu";

describe("HelpMenu (WCAG 2.2 SC 3.2.6 & MASVS-PRIVACY-3)", () => {
    it("opens help and privacy notice, closes on Escape, and has zero axe violations", async () => {
        const user = userEvent.setup();
        const { container } = render(<HelpMenu />);

        const trigger = screen.getByRole("button", { name: "Operator help and data disclosure" });
        expect(trigger).toHaveAttribute("aria-expanded", "false");

        await user.click(trigger);
        expect(trigger).toHaveAttribute("aria-expanded", "true");
        expect(screen.getByRole("region", { name: "Operator help and data disclosure" })).toBeVisible();
        expect(await axe(container)).toHaveNoViolations();

        await user.keyboard("{Escape}");
        expect(trigger).toHaveAttribute("aria-expanded", "false");
        expect(trigger).toHaveFocus();
    });
});
