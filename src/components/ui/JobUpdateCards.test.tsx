import { render, screen, fireEvent } from "@testing-library/react";
import { JobUpdateCard } from "./JobUpdateCards";

describe("JobUpdateCard Component", () => {
  const defaultProps = {
    updateTitle: "Registered Nurse - Neonatal Intensive Care Unit (NICU)",
    updateSalary: "160K",
    updateMatch: 80,
    updateCertificate: "CNML",
    updateLocation: "Stanford Health, Los Angeles, CA",
  };

  describe("Match variant", () => {
    it("renders match card with correct title", () => {
      render(<JobUpdateCard variant="match" {...defaultProps} />);
      expect(screen.getByText(defaultProps.updateTitle)).toBeInTheDocument();
    });

    it("displays match percentage", () => {
      render(<JobUpdateCard variant="match" {...defaultProps} />);
      expect(screen.getByText("80% Match")).toBeInTheDocument();
    });

    it("displays salary and location", () => {
      render(<JobUpdateCard variant="match" {...defaultProps} />);
      expect(screen.getByText("160K")).toBeInTheDocument();
      expect(screen.getByText(/Stanford Health/)).toBeInTheDocument();
    });

    it("renders default message when updateMessage is not provided", () => {
      render(<JobUpdateCard variant="match" {...defaultProps} />);
      expect(
        screen.getByText(
          /Smart matches curated for you based on your location input in/,
        ),
      ).toBeInTheDocument();
    });

    it("renders custom message when provided", () => {
      render(
        <JobUpdateCard
          variant="match"
          {...defaultProps}
          updateMessage="Custom match message"
        />,
      );
      expect(screen.getByText("Custom match message")).toBeInTheDocument();
    });

    it("renders Apply button with default label", () => {
      render(<JobUpdateCard variant="match" {...defaultProps} />);
      expect(screen.getByText("Apply")).toBeInTheDocument();
    });

    it("renders Apply button with custom label", () => {
      render(
        <JobUpdateCard
          variant="match"
          {...defaultProps}
          updateActionLabel="View Details"
        />,
      );
      expect(screen.getByText("View Details")).toBeInTheDocument();
    });

    it("calls onUpdateAction when Apply button is clicked", () => {
      const onUpdateAction = jest.fn();
      render(
        <JobUpdateCard
          variant="match"
          {...defaultProps}
          onUpdateAction={onUpdateAction}
        />,
      );
      const applyButton = screen.getByText("Apply");
      fireEvent.click(applyButton);
      expect(onUpdateAction).toHaveBeenCalledTimes(1);
    });

    it("renders Need a better match? button", () => {
      render(<JobUpdateCard variant="match" {...defaultProps} />);
      expect(screen.getByText("Need a better match?")).toBeInTheDocument();
    });
  });

  describe("Saved variant", () => {
    it("renders saved card with correct title", () => {
      render(<JobUpdateCard variant="saved" {...defaultProps} />);
      expect(screen.getByText(defaultProps.updateTitle)).toBeInTheDocument();
    });

    it("displays match percentage in saved card", () => {
      render(<JobUpdateCard variant="saved" {...defaultProps} />);
      expect(screen.getByText("80% Match")).toBeInTheDocument();
    });

    it("renders Remove button", () => {
      render(<JobUpdateCard variant="saved" {...defaultProps} />);
      expect(screen.getByText("Remove")).toBeInTheDocument();
    });

    it("calls onRemove when Remove button is clicked", () => {
      const onRemove = jest.fn();
      render(
        <JobUpdateCard variant="saved" {...defaultProps} onRemove={onRemove} />,
      );
      const removeButton = screen.getByText("Remove");
      fireEvent.click(removeButton);
      expect(onRemove).toHaveBeenCalledTimes(1);
    });

    it("renders Apply button in saved card", () => {
      render(<JobUpdateCard variant="saved" {...defaultProps} />);
      expect(screen.getByText("Apply")).toBeInTheDocument();
    });

    it("calls onUpdateAction when Apply button is clicked in saved card", () => {
      const onUpdateAction = jest.fn();
      render(
        <JobUpdateCard
          variant="saved"
          {...defaultProps}
          onUpdateAction={onUpdateAction}
        />,
      );
      const applyButton = screen.getByText("Apply");
      fireEvent.click(applyButton);
      expect(onUpdateAction).toHaveBeenCalledTimes(1);
    });
  });

  describe("Optional props", () => {
    it("renders without optional props", () => {
      render(<JobUpdateCard variant="match" updateTitle="Test Job Title" />);
      expect(screen.getByText("Test Job Title")).toBeInTheDocument();
    });

    it("handles missing salary gracefully", () => {
      render(
        <JobUpdateCard
          variant="match"
          updateTitle="Test Job"
          updateMatch={75}
        />,
      );
      expect(screen.getByText("Test Job")).toBeInTheDocument();
      expect(screen.getByText("75% Match")).toBeInTheDocument();
    });
  });
});
