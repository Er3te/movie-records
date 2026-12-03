import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { RevealAnswer } from "../src/components/RevealAnswer";

describe("RevealAnswer component", () => {
    // Query the button the way a user (or assistive tech) would find it,
    // rather than reaching into the component for the handler.
    const getToggleButton = () =>
        screen.getByRole("button", { name: /toggle answer visibility/i });

    // The answer and hint are bare text nodes inside the same <div>, not
    // wrapped in their own elements. A regex on the container's text is
    // therefore the reliable way to detect them.
    const answerIsVisible = () =>
        screen.queryByText(/Answer:\s*42/) !== null;

    const hintIsVisible = () => screen.queryByText(/the hint/) !== null;

    test("1. renders the prompt and toggle button with the answer hidden on first render", () => {
        render(<RevealAnswer />);

        expect(screen.getByText(/^Answer:/)).toBeInTheDocument();
        expect(getToggleButton()).toBeInTheDocument();
        expect(answerIsVisible()).toBe(false);
        expect(hintIsVisible()).toBe(false);
    });

    test("2. reveals the answer when the toggle button is clicked once", () => {
        render(<RevealAnswer />);

        userEvent.click(getToggleButton());

        expect(screen.getByText(/Answer:\s*42/)).toBeInTheDocument();
        expect(hintIsVisible()).toBe(false);
    });

    test("3. hides the answer again when the toggle button is clicked a second time", () => {
        render(<RevealAnswer />);
        const button = getToggleButton();

        userEvent.click(button);
        expect(answerIsVisible()).toBe(true);

        userEvent.click(button);

        expect(screen.queryByText(/Answer:\s*42/)).not.toBeInTheDocument();
        expect(screen.getByText(/^Answer:/)).toBeInTheDocument();
    });

    test("4. keeps answer visibility in sync with odd/even click counts across repeated toggles", () => {
        render(<RevealAnswer />);
        const button = getToggleButton();

        userEvent.click(button);
        expect(answerIsVisible()).toBe(true);

        userEvent.click(button);
        expect(answerIsVisible()).toBe(false);

        userEvent.click(button);
        expect(answerIsVisible()).toBe(true);

        userEvent.click(button);
        expect(answerIsVisible()).toBe(false);
    });

    test("5. never exposes the hint because its state has no controlling UI", () => {
        render(<RevealAnswer />);
        const button = getToggleButton();

        expect(hintIsVisible()).toBe(false);

        userEvent.click(button);
        userEvent.click(button);
        userEvent.click(button);

        expect(hintIsVisible()).toBe(false);
        expect(answerIsVisible()).toBe(true);
    });

    test("6. is operable from the keyboard with Tab, Enter, and Space", () => {
        render(<RevealAnswer />);
        const button = getToggleButton();

        userEvent.tab();
        expect(button).toHaveFocus();

        userEvent.keyboard("{Enter}");
        expect(answerIsVisible()).toBe(true);

        userEvent.keyboard("{Enter}");
        expect(answerIsVisible()).toBe(false);

        userEvent.keyboard(" ");
        expect(answerIsVisible()).toBe(true);
    });

    test("7. keeps answer state isolated per instance and resets it on remount", () => {
        const first = render(<RevealAnswer />);
        const second = render(<RevealAnswer />);
        const firstQueries = within(first.container);
        const secondQueries = within(second.container);

        userEvent.click(
            firstQueries.getByRole("button", {
                name: /toggle answer visibility/i,
            }),
        );

        expect(firstQueries.getByText(/Answer:\s*42/)).toBeInTheDocument();
        expect(
            secondQueries.queryByText(/Answer:\s*42/),
        ).not.toBeInTheDocument();

        first.unmount();

        expect(
            secondQueries.queryByText(/Answer:\s*42/),
        ).not.toBeInTheDocument();

        const remounted = within(render(<RevealAnswer />).container);
        expect(
            remounted.queryByText(/Answer:\s*42/),
        ).not.toBeInTheDocument();
    });
});
