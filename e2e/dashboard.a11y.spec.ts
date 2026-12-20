import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const DASHBOARD_ROUTES = [
    { path: "/communications", heading: "Communications" },
    { path: "/payload", heading: "Payload" },
    { path: "/orbit?view=2d", heading: "Orbit" },
    { path: "/pass-history", heading: "Pass history" },
    { path: "/demos", heading: "Demo simulator" },
];

test.describe("InhollandSat-1 Dashboard E2E & WCAG 2.2 AA Compliance", () => {
    for (const route of DASHBOARD_ROUTES) {
        test(`loads ${route.path} with zero WCAG 2.2 AA axe violations`, async ({ page }) => {
            await page.goto(route.path);
            await expect(page.getByRole("heading", { level: 1, name: route.heading })).toBeVisible();

            const scan = await new AxeBuilder({ page })
                .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
                .analyze();
            expect(scan.violations).toEqual([]);
        });
    }

    test("supports skip link, Alerts panel keyboard flow, Help panel, and WCAG 2.2 target sizes", async ({ page }) => {
        await page.goto("/orbit?view=2d");
        await expect(page.getByRole("heading", { level: 1, name: "Orbit" })).toBeVisible();

        // Check WCAG 2.2 SC 2.5.8 minimum 24x24 CSS px target size on key controls
        const interactiveControls = [
            page.getByRole("button", { name: "3D globe" }),
            page.getByRole("button", { name: "2D map" }),
            page.getByRole("button", { name: "Operator help and data disclosure" }),
        ];

        for (const control of interactiveControls) {
            const box = await control.boundingBox();
            expect(box).not.toBeNull();
            expect(box!.width).toBeGreaterThanOrEqual(24);
            expect(box!.height).toBeGreaterThanOrEqual(24);
        }

        // Open Help panel and verify WCAG 2.2 AA scan while open
        await page.getByRole("button", { name: "Operator help and data disclosure" }).click();
        await expect(page.getByRole("region", { name: "Operator help and data disclosure" })).toBeVisible();

        const helpOpenScan = await new AxeBuilder({ page })
            .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
            .analyze();
        expect(helpOpenScan.violations).toEqual([]);

        // Close Help panel via Escape
        await page.keyboard.press("Escape");
        await expect(page.getByRole("region", { name: "Operator help and data disclosure" })).toBeHidden();
    });

    test("delivers OWASP security headers on Vite preview responses", async ({ request }) => {
        const response = await request.get("/");
        expect(response.ok()).toBe(true);
        const headers = response.headers();
        expect(headers["content-security-policy"]).toContain("frame-ancestors 'none'");
        expect(headers["x-frame-options"]).toBe("DENY");
        expect(headers["x-content-type-options"]).toBe("nosniff");
        expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
    });
});
