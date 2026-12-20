import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "vitest-axe";
import { describe, expect, it, vi } from "vitest";
import { PageError, PageLoading } from "./PageState";

describe("PageState", () => {
    it("renders accessible loading state", async () => {
        const { container } = render(<PageLoading label="Loading orbital telemetry..." />);
        expect(screen.getByRole("status")).toHaveAttribute("aria-busy", "true");
        expect(await axe(container)).toHaveNoViolations();
    });

    it("renders recoverable error state with retry button", async () => {
        const user = userEvent.setup();
        const onRetry = vi.fn();
        const { container } = render(<PageError message="Ground station feed timeout" onRetry={onRetry} />);

        expect(screen.getByRole("alert")).toHaveTextContent("Ground station feed timeout");
        await user.click(screen.getByRole("button", { name: "Retry" }));
        expect(onRetry).toHaveBeenCalledTimes(1);
        expect(await axe(container)).toHaveNoViolations();
    });
});
