import { render, screen, fireEvent } from "@testing-library/react";
import JobUpdates from "./JobUpdates";

// Mock Next.js router
const mockPush = jest.fn();
jest.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
    replace: jest.fn(),
    prefetch: jest.fn(),
  }),
}));

describe("JobUpdates Component", () => {
  beforeEach(() => {
    mockPush.mockClear();
  });

  it("renders the zero state title", () => {
    render(<JobUpdates />);
    expect(screen.getByText("Job Updates")).toBeInTheDocument();
  });

  it("renders the description text", () => {
    render(<JobUpdates />);
    expect(
      screen.getByText(
        /Start applying to roles and your job updates will appear here as your journey unfolds/,
      ),
    ).toBeInTheDocument();
  });

  it("renders the Start Applying button", () => {
    render(<JobUpdates />);
    expect(screen.getByText("Start Applying")).toBeInTheDocument();
  });

  it("navigates to /matches when Start Applying button is clicked", () => {
    render(<JobUpdates />);
    const button = screen.getByText("Start Applying");
    fireEvent.click(button);
    expect(mockPush).toHaveBeenCalledWith("/matches");
    expect(mockPush).toHaveBeenCalledTimes(1);
  });

  it("applies correct styling to title", () => {
    render(<JobUpdates />);
    const title = screen.getByText("Job Updates");
    expect(title).toHaveStyle({
      fontSize: "var(--text-h4-size)",
      fontFamily: "var(--font-lexend), sans-serif",
    });
  });

  it("applies correct styling to description", () => {
    render(<JobUpdates />);
    const description = screen.getByText(
      /Start applying to roles and your job updates will appear here/,
    );
    expect(description).toHaveStyle({
      fontSize: "var(--text-subtitle-3-size)",
      fontFamily: "var(--font-lexend), sans-serif",
    });
  });
});
