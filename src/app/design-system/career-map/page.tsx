"use client";

import { useState } from "react";
import Button from "../../../components/ui/Button";
import { Card } from "../../../components/ui/Card";

export default function CareerMapPage() {
  const [isGreenPathActive, setIsGreenPathActive] = useState(false);
  const [isBluePathActive, setIsBluePathActive] = useState(false);
  const [isOrangePathActive, setIsOrangePathActive] = useState(false);
  const [activeRoleCard, setActiveRoleCard] = useState<
    "green" | "blue" | "orange" | null
  >(null);
  const [activeSecondLayerCard, setActiveSecondLayerCard] = useState<
    "green" | "blue" | "orange" | null
  >(null);
  const [activeThirdLayerCard, setActiveThirdLayerCard] = useState<
    "green" | "blue" | "orange" | null
  >(null);
  const [showExpandedCard, setShowExpandedCard] = useState(false);
  const [expandedCardData, setExpandedCardData] = useState<{
    roleTitle: string;
    salaryAmount: string;
    matchPercent: number;
    certificate: string;
    completedYears: number;
    totalYears: number;
    color: "green" | "blue" | "orange";
  } | null>(null);

  // Simple animation state
  const [isAnimating, setIsAnimating] = useState(false);
  const [animatedNode, setAnimatedNode] = useState<string | null>(null);
  const [youGlowColor, setYouGlowColor] = useState<string | null>(null);
  const [youRoleText, setYouRoleText] = useState("Current Role");
  const [isTextAnimating, setIsTextAnimating] = useState(false);
  const [followerPosition, setFollowerPosition] = useState<{
    x: number;
    y: number;
  } | null>(null);
  const [activePath, setActivePath] = useState<string | null>(null);

  // Gray node states
  const [showFirstGrayNode, setShowFirstGrayNode] = useState(true);
  const [showTimeline87, setShowTimeline87] = useState(true);
  const [showSecondGrayNode, setShowSecondGrayNode] = useState(false);
  const [secondGrayNodeText, setSecondGrayNodeText] = useState("Previous Role");

  const handleGreenCircleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsGreenPathActive(true);
    setIsBluePathActive(false);
    setIsOrangePathActive(false);
    setActiveRoleCard("green");
    // Close all other role cards
    setActiveSecondLayerCard(null);
    setActiveThirdLayerCard(null);
  };

  const handleBlueCircleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsBluePathActive(true);
    setIsGreenPathActive(false);
    setIsOrangePathActive(false);
    setActiveRoleCard("blue");
    // Close all other role cards
    setActiveSecondLayerCard(null);
    setActiveThirdLayerCard(null);
  };

  const handleOrangeCircleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsOrangePathActive(true);
    setIsGreenPathActive(false);
    setIsBluePathActive(false);
    setActiveRoleCard("orange");
    // Close all other role cards
    setActiveSecondLayerCard(null);
    setActiveThirdLayerCard(null);
  };

  // const handleCloseRoleCard = () => {
  //   setActiveRoleCard(null);
  // };

  // Second layer click handlers
  const handleSecondLayerGreenClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveSecondLayerCard("green");
    // Close all other role cards
    setActiveRoleCard(null);
    setActiveThirdLayerCard(null);
  };

  const handleSecondLayerBlueClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveSecondLayerCard("blue");
    // Close all other role cards
    setActiveRoleCard(null);
    setActiveThirdLayerCard(null);
  };

  const handleSecondLayerOrangeClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveSecondLayerCard("orange");
    // Close all other role cards
    setActiveRoleCard(null);
    setActiveThirdLayerCard(null);
  };

  // Third layer click handlers
  const handleThirdLayerClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveThirdLayerCard(
      isGreenPathActive
        ? "green"
        : isBluePathActive
          ? "blue"
          : isOrangePathActive
            ? "orange"
            : "green",
    );
    // Close all other role cards
    setActiveRoleCard(null);
    setActiveSecondLayerCard(null);
  };

  // const handleCloseSecondLayerCard = () => {
  //   setActiveSecondLayerCard(null);
  // };

  // const handleCloseThirdLayerCard = () => {
  //   setActiveThirdLayerCard(null);
  // };

  // Handle clicking outside to close role cards
  const handleSVGClick = () => {
    // Close all cards when clicking anywhere on the SVG
    // This allows clicking outside role cards to close them
    setActiveRoleCard(null);
    setActiveSecondLayerCard(null);
    setActiveThirdLayerCard(null);
    setShowExpandedCard(false);
    setExpandedCardData(null);
  };

  // Handle see details click - opens expanded card
  const handleSeeDetails = (cardData: {
    roleTitle: string;
    salaryAmount: string;
    matchPercent: number;
    certificate: string;
    completedYears: number;
    totalYears: number;
    color: "green" | "blue" | "orange";
  }) => {
    setExpandedCardData(cardData);
    setShowExpandedCard(true);
    // Close the regular role card
    setActiveRoleCard(null);
    setActiveSecondLayerCard(null);
    setActiveThirdLayerCard(null);
  };

  // Handle explore button click - triggers simple animation
  const handleExplore = (
    nodeColor: "green" | "blue" | "orange",
    layer: "first" | "second" | "third",
  ) => {
    setIsAnimating(true);
    setAnimatedNode(nodeColor);
    setYouGlowColor(nodeColor);
    setYouRoleText(
      `Explore role: ${expandedCardData?.roleTitle || "Selected Role"}`,
    );
    setShowExpandedCard(false);

    // Start text animation
    setIsTextAnimating(true);

    // Hide first gray node and timeline 87
    setShowFirstGrayNode(false);
    setShowTimeline87(false);

    // Update second gray node to show current role with double white border
    setShowSecondGrayNode(true);
    setSecondGrayNodeText("Current Role");

    // Start path animation
    animateNodeToYou(nodeColor, layer);

    // Keep the new state - don't revert
    // The map stays in the new state with updated role titles and hidden gray nodes
  };

  // Animate node along gap-connecting paths from YOU to target layer
  const animateNodeToYou = (
    nodeColor: "green" | "blue" | "orange",
    layer: "first" | "second" | "third",
  ) => {
    // Define paths that connect the gaps within circle nodes
    const gapConnectingPaths = {
      green: [
        "M401 300C423.833 296.333 456.557 269.735 468.5 214C479 165 498 140.5 526 136", // YOU -> 1st
        "M574 136C633.5 136 768.5 143.5 747 482", // 1st -> 2nd
        "M771 506C850 506 950 400 950 324", // 2nd -> 3rd
      ],
      blue: [
        "M401 300L523 300", // YOU -> 1st
        "M571 300C635.5 300 747.5 246.5 747 102", // 1st -> 2nd
        "M771 78C886 78 946 146 950 276", // 2nd -> 3rd
      ],
      orange: [
        "M401 300C423.833 303.667 456.557 330.265 468.5 385.5C479 434.5 504 464 527 464", // YOU -> 1st
        "M575 464C639.5 464 751.5 410.5 751 324", // 1st -> 2nd
        "M775 300L926 300", // 2nd -> 3rd
      ],
    };

    // Set active path for visual feedback
    setActivePath(nodeColor);

    // Determine which gap-connecting segments to animate based on target layer
    let segmentsToAnimate: string[] = [];
    if (layer === "first") {
      segmentsToAnimate = [gapConnectingPaths[nodeColor][0] || ""]; // Only YOU -> 1st
    } else if (layer === "second") {
      segmentsToAnimate = [
        gapConnectingPaths[nodeColor][0] || "",
        gapConnectingPaths[nodeColor][1] || "",
      ]; // YOU -> 1st -> 2nd
    } else if (layer === "third") {
      segmentsToAnimate = gapConnectingPaths[nodeColor]; // All segments YOU -> 1st -> 2nd -> 3rd
    }

    // Set the target position for the animation to reach
    let targetPosition = { x: 401, y: 300 }; // Default to YOU
    if (layer === "first") {
      if (nodeColor === "green") targetPosition = { x: 526, y: 136 };
      else if (nodeColor === "blue") targetPosition = { x: 523, y: 300 };
      else if (nodeColor === "orange") targetPosition = { x: 527, y: 464 };
    } else if (layer === "second") {
      if (nodeColor === "green") targetPosition = { x: 747, y: 506 };
      else if (nodeColor === "blue") targetPosition = { x: 747, y: 78 };
      else if (nodeColor === "orange") targetPosition = { x: 751, y: 300 };
    } else if (layer === "third") {
      targetPosition = { x: 950, y: 300 }; // Third layer target
    }

    // Start follower at YOU circle
    setFollowerPosition({ x: 401, y: 300 });

    // Create combined path for animation
    const combinedPath = segmentsToAnimate.join(" ");
    const tempPath = document.createElementNS(
      "http://www.w3.org/2000/svg",
      "path",
    );
    tempPath.setAttribute("d", combinedPath);

    // Get path length
    const pathLength = tempPath.getTotalLength();

    // Animate along the gap-connecting path
    const duration = 2000; // 2 seconds
    const startTime = Date.now();

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Get point along the path
      const point = tempPath.getPointAtLength(pathLength * progress);

      setFollowerPosition({ x: point.x, y: point.y });

      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        // Ensure we end exactly at the target position
        setFollowerPosition(targetPosition);
      }
    };

    requestAnimationFrame(animate);
  };

  // Reset the map to original state
  const resetMap = () => {
    setIsAnimating(false);
    setAnimatedNode(null);
    setYouGlowColor(null);
    setYouRoleText("Current Role");
    setFollowerPosition(null);
    setActivePath(null);
    // Reset gray nodes
    setShowFirstGrayNode(true);
    setShowTimeline87(true);
    setShowSecondGrayNode(false);
    setSecondGrayNodeText("Previous Role");
  };

  // Handle close expanded card
  const handleCloseExpandedCard = () => {
    setShowExpandedCard(false);
    setExpandedCardData(null);
  };

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Career Map Components</h1>
      </div>

      <div className="grid grid-cols-4 gap-8">
        {/* Individual components displayed separately */}
        <div className="text-center">
          <h3 className="text-sm font-medium mb-2">Gray Circle</h3>
          <svg width="51" height="51" viewBox="0 0 51 51" className="mx-auto">
            <circle
              cx="25.5"
              cy="25.5"
              r="24"
              stroke="#8D8D8D"
              strokeOpacity="0.43"
              strokeWidth="3"
              fill="none"
            />
          </svg>
        </div>

        <div className="text-center">
          <h3 className="text-sm font-medium mb-2">Timeline 87</h3>
          <svg width="87" height="4" viewBox="0 0 87 4" className="mx-auto">
            <path
              d="M0 2H87"
              stroke="#8D8D8D"
              strokeOpacity="0.43"
              strokeWidth="3"
              fill="none"
            />
          </svg>
        </div>

        <div className="text-center">
          <h3 className="text-sm font-medium mb-2">Timeline 80</h3>
          <svg width="80" height="4" viewBox="0 0 80 4" className="mx-auto">
            <path
              d="M0 2L80 2"
              stroke="#8D8D8D"
              strokeOpacity="0.43"
              strokeWidth="3"
              fill="none"
            />
          </svg>
        </div>

        <div className="text-center">
          <h3 className="text-sm font-medium mb-2">YOU Circle</h3>
          <svg
            width="116"
            height="116"
            viewBox="0 0 116 116"
            className="mx-auto"
          >
            <circle cx="58" cy="58" r="57.57" fill="#FFFAFA" />
          </svg>
        </div>

        <div className="text-center">
          <h3 className="text-sm font-medium mb-2">Curve Up</h3>
          <svg
            width="126"
            height="167"
            viewBox="0 0 126 167"
            className="mx-auto"
          >
            <path
              d="M0.5 165.5C22.8333 161.333 55.5568 134.735 67.5 79C78 30 97 5.5 125 1"
              stroke="#8D8D8D"
              strokeOpacity="0.43"
              strokeWidth="1.5"
              strokeDasharray="3 3"
              fill="none"
            />
          </svg>
        </div>

        <div className="text-center">
          <h3 className="text-sm font-medium mb-2">Curve Down</h3>
          <svg
            width="126"
            height="167"
            viewBox="0 0 126 167"
            className="mx-auto"
          >
            <path
              d="M0.5 1C22.8333 5.16667 55.5568 31.7653 67.5 87.5C78 136.5 103 166 126 166"
              stroke="#8D8D8D"
              strokeOpacity="0.43"
              strokeWidth="1.5"
              strokeDasharray="3 3"
              fill="none"
            />
          </svg>
        </div>

        <div className="text-center">
          <h3 className="text-sm font-medium mb-2">Curve Mid</h3>
          <svg width="122" height="2" viewBox="0 0 122 2" className="mx-auto">
            <path
              d="M0 1L122 1"
              stroke="#8D8D8D"
              strokeOpacity="0.43"
              strokeWidth="1.5"
              strokeDasharray="3 3"
              fill="none"
            />
          </svg>
        </div>

        <div className="text-center">
          <h3 className="text-sm font-medium mb-2">Vertical Cont</h3>
          <svg
            width="177"
            height="348"
            viewBox="0 0 177 348"
            className="mx-auto"
          >
            <path
              opacity="0.4"
              d="M0 1C59.5 1 194.5 8.5 173 347"
              stroke="#8D8D8D"
              strokeOpacity="0.43"
              strokeWidth="1.5"
              strokeDasharray="3 3"
              fill="none"
            />
          </svg>
        </div>

        <div className="text-center">
          <h3 className="text-sm font-medium mb-2">Green Circle</h3>
          <svg width="51" height="51" viewBox="0 0 51 51" className="mx-auto">
            <circle
              opacity="0.4"
              cx="25.5"
              cy="25.5"
              r="24"
              stroke="#9CBB8F"
              strokeWidth="3"
              fill="white"
            />
          </svg>
        </div>

        <div className="text-center">
          <h3 className="text-sm font-medium mb-2">Gold Circle</h3>
          <svg width="51" height="51" viewBox="0 0 51 51" className="mx-auto">
            <circle
              opacity="0.4"
              cx="25.5"
              cy="25.5"
              r="24"
              stroke="#EBCC6C"
              strokeWidth="3"
              fill="white"
            />
          </svg>
        </div>

        <div className="text-center">
          <h3 className="text-sm font-medium mb-2">Blue Circle</h3>
          <svg width="51" height="51" viewBox="0 0 51 51" className="mx-auto">
            <circle
              opacity="0.4"
              cx="25.5"
              cy="25.5"
              r="24"
              stroke="#9BB7C5"
              strokeWidth="3"
              fill="white"
            />
          </svg>
        </div>

        <div className="text-center">
          <h3 className="text-sm font-medium mb-2">Neutral Circle</h3>
          <svg width="51" height="51" viewBox="0 0 51 51" className="mx-auto">
            <circle
              opacity="0.4"
              cx="25.5"
              cy="25.5"
              r="24"
              stroke="#8D8D8D"
              strokeOpacity="0.43"
              strokeWidth="3"
              fill="white"
            />
          </svg>
        </div>

        <div className="text-center">
          <h3 className="text-sm font-medium mb-2">Alt Path</h3>
          <svg
            width="178"
            height="199"
            viewBox="0 0 178 199"
            className="mx-auto"
          >
            <path
              opacity="0.4"
              d="M0 198C64.5 198 176.5 144.5 176.5 0"
              stroke="#8D8D8D"
              strokeOpacity="0.43"
              strokeWidth="1.5"
              strokeDasharray="3 3"
              fill="none"
            />
          </svg>
        </div>

        <div className="text-center">
          <h3 className="text-sm font-medium mb-2">Lateral Path</h3>
          <svg
            width="178"
            height="199"
            viewBox="0 0 178 199"
            className="mx-auto"
          >
            <path
              opacity="0.4"
              d="M0 198C64.5 198 176.5 144.5 176.5 0"
              stroke="#8D8D8D"
              strokeOpacity="0.43"
              strokeWidth="1.5"
              strokeDasharray="3 3"
              fill="none"
            />
          </svg>
        </div>

        <div className="text-center">
          <h3 className="text-sm font-medium mb-2">Top to Third</h3>
          <svg
            width="176"
            height="200"
            viewBox="0 0 176 200"
            className="mx-auto"
          >
            <path
              opacity="0.4"
              d="M0 1C115 1 175 69 175 199.5"
              stroke="#8D8D8D"
              strokeOpacity="0.43"
              strokeWidth="1.5"
              strokeDasharray="3 3"
              fill="none"
            />
          </svg>
        </div>

        <div className="text-center">
          <h3 className="text-sm font-medium mb-2">Mid to Third</h3>
          <svg width="149" height="2" viewBox="0 0 149 2" className="mx-auto">
            <path
              opacity="0.4"
              d="M0 1L148.5 1"
              stroke="#8D8D8D"
              strokeOpacity="0.43"
              strokeWidth="1.5"
              strokeDasharray="3 3"
              fill="none"
            />
          </svg>
        </div>

        <div className="text-center">
          <h3 className="text-sm font-medium mb-2">Bottom to Third</h3>
          <svg
            width="179"
            height="185"
            viewBox="0 0 179 185"
            className="mx-auto"
          >
            <path
              opacity="0.4"
              d="M178 0C178 123.5 97.5 183.5 0 183.5"
              stroke="#8D8D8D"
              strokeOpacity="0.43"
              strokeWidth="1.5"
              strokeDasharray="3 3"
              fill="none"
            />
          </svg>
        </div>

        {/* <div className="text-center">
          <h3 className="text-sm font-medium mb-2">Curved Timeline</h3>
          <svg
            width="567"
            height="246"
            viewBox="0 0 567 246"
            className="mx-auto"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M556 209.5C556 79 496 11 381 11H358.5V37C358.5 181.5 247.5 235 183 235H9"
              stroke="#8CB5E1"
              strokeWidth="4.12"
              fill="none"
            />
          </svg>
        </div>

        <div className="text-center">
          <h3 className="text-sm font-medium mb-2">Green Curved Path</h3>
          <svg
            width="572"
            height="394"
            viewBox="0 0 572 394"
            className="mx-auto"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M9 176.974C31.3333 172.808 64.0568 146.209 76 90.4743C83.9287 53.4739 100.5 18.9739 128.5 14.4739C223.5 0.473876 293.966 29.1174 331.5 94.4739C362.177 147.89 357.5 231.688 357.5 383.474H384.5C482 383.474 561.5 322.974 561.5 199.474"
              stroke="#9CBB8F"
              strokeWidth="4.12"
              fill="none"
            />
          </svg>
        </div>

        <div className="text-center">
          <h3 className="text-sm font-medium mb-2">Gold Curved Path</h3>
          <svg
            width="540"
            height="187"
            viewBox="0 0 540 187"
            className="mx-auto"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M8.5 11C30.8333 15.1667 60.7473 42.4423 75.5 97.5C80.0167 114.357 88.6107 145.303 102.5 159.5C119.921 177.307 145.176 176.5 175.5 176.5M174.5 176.5C278.5 176.5 358.5 163 358.5 34.4997V11H531.5"
              stroke="#F5CE56"
              strokeWidth="4.12"
              fill="none"
            />
          </svg>
        </div> */}
      </div>

      {/* Complete Career Path Section */}
      <div className="mt-16 p-4 max-w-8xl mx-auto relative">
        <h2 className="text-3xl font-bold mb-16 text-center">
          Complete Career Path
        </h2>
        <div className="flex justify-center items-center w-full">
          <svg
            width="100%"
            height="100%"
            viewBox="50 -75 1000 750"
            className="border border-gray-200 bg-white rounded-lg max-w-none min-h-[700px] h-[70vh]"
            onClick={handleSVGClick}
          >
            <defs>
              {/* SVG filters removed - using glow copy approach instead */}
            </defs>
            {/* Timeline left */}
            {showFirstGrayNode && (
              <circle
                cx="80"
                cy="300"
                r="24"
                stroke="#8D8D8D"
                strokeOpacity="0.43"
                strokeWidth="3"
                fill="none"
              />
            )}
            {showTimeline87 && (
              <path
                d="M104 300H191"
                stroke="#8D8D8D"
                strokeOpacity="0.43"
                strokeWidth="3"
                fill="none"
              />
            )}
            {!showSecondGrayNode && (
              <circle
                cx="215"
                cy="300"
                r="24"
                stroke="#8D8D8D"
                strokeOpacity="0.43"
                strokeWidth="3"
                fill="none"
              />
            )}
            <path
              d="M239 300H319"
              stroke="#8D8D8D"
              strokeOpacity="0.43"
              strokeWidth="3"
              fill="none"
            />

            {/* YOU */}
            <circle
              cx="343"
              cy="300"
              r="57.57"
              fill="#FFFAFA"
              className="transition-all duration-500"
              style={{
                filter: youGlowColor
                  ? `drop-shadow(0 0 20px ${youGlowColor === "green" ? "#9CBB8F" : youGlowColor === "blue" ? "#9BB7C5" : "#EBCC6C"})`
                  : "none",
              }}
            />

            {/* Text labels for gray circles */}
            {showFirstGrayNode && (
              <text
                x="80"
                y="340"
                textAnchor="middle"
                className="text-[#001A32] text-[10px] font-medium"
                style={{ fontFamily: "var(--font-be-vietnam-pro)", zIndex: 5 }}
              >
                <tspan x="80" dy="0">
                  Education
                </tspan>
              </text>
            )}
            <text
              x="215"
              y="340"
              textAnchor="middle"
              className="text-[#001A32] text-[10px] font-medium"
              style={{ fontFamily: "var(--font-be-vietnam-pro)", zIndex: 5 }}
            >
              <tspan x="215" dy="0">
                {secondGrayNodeText}
              </tspan>
            </text>

            {/* Text labels for YOU circle */}
            <text
              x="343"
              y="230"
              textAnchor="middle"
              className="text-[#001A32] text-[10px] font-medium"
              style={{ fontFamily: "var(--font-be-vietnam-pro)", zIndex: 5 }}
            >
              <tspan x="343" dy="0">
                Name
              </tspan>
            </text>
            <text
              x={isTextAnimating ? "215" : "343"}
              y={isTextAnimating ? "340" : "380"}
              textAnchor="middle"
              className="text-[#001A32] text-[10px] font-medium transition-all duration-2000 ease-in-out"
              style={{ fontFamily: "var(--font-be-vietnam-pro)", zIndex: 5 }}
            >
              <tspan x={isTextAnimating ? "215" : "343"} dy="0">
                {youRoleText}
              </tspan>
            </text>

            {/* Original disconnected paths - shown by default */}
            {/* Green path glow - underneath */}
            {(isGreenPathActive ||
              (isAnimating &&
                animatedNode === "green" &&
                activePath === "green")) && (
              <path
                d="M401 300C423.833 296.333 456.557 269.735 468.5 214C479 165 498 140.5 526 136"
                stroke="#9CBB8F"
                strokeOpacity="0.3"
                strokeWidth="8"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
                vectorEffect="non-scaling-stroke"
                pointerEvents="none"
                className="transition-all duration-500 ease-in-out"
                style={{ filter: "blur(4px)" }}
              />
            )}
            <path
              d="M401 300C423.833 296.333 456.557 269.735 468.5 214C479 165 498 140.5 526 136"
              stroke={
                isGreenPathActive || activePath === "green"
                  ? "#9CBB8F"
                  : "#8D8D8D"
              }
              strokeOpacity={
                isGreenPathActive || activePath === "green" ? "1" : "0.43"
              }
              strokeWidth={
                isGreenPathActive || activePath === "green" ? "3.5" : "1.5"
              }
              strokeDasharray={
                isGreenPathActive || activePath === "green" ? "none" : "3 3"
              }
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
              vectorEffect="non-scaling-stroke"
              pointerEvents="none"
              className="transition-all duration-500 ease-in-out"
            />

            {/* Blue path glow - underneath */}
            {(isBluePathActive ||
              (isAnimating &&
                animatedNode === "blue" &&
                activePath === "blue")) && (
              <path
                d="M401 300L523 300"
                stroke="#9BB7C5"
                strokeOpacity="0.3"
                strokeWidth="8"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
                vectorEffect="non-scaling-stroke"
                pointerEvents="none"
                className="transition-all duration-500 ease-in-out"
                style={{ filter: "blur(4px)" }}
              />
            )}
            <path
              d="M401 300L523 300"
              stroke={
                isBluePathActive || activePath === "blue"
                  ? "#9BB7C5"
                  : "#8D8D8D"
              }
              strokeOpacity={
                isBluePathActive || activePath === "blue" ? "1" : "0.43"
              }
              strokeWidth={
                isBluePathActive || activePath === "blue" ? "3.5" : "1.5"
              }
              strokeDasharray={
                isBluePathActive || activePath === "blue" ? "none" : "3 3"
              }
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
              vectorEffect="non-scaling-stroke"
              pointerEvents="none"
              className="transition-all duration-500 ease-in-out"
            />

            {/* Orange path glow - underneath */}
            {(isOrangePathActive ||
              (isAnimating &&
                animatedNode === "orange" &&
                activePath === "orange")) && (
              <path
                d="M401 300C423.833 303.667 456.557 330.265 468.5 385.5C479 434.5 504 464 527 464"
                stroke="#EBCC6C"
                strokeOpacity="0.3"
                strokeWidth="8"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
                vectorEffect="non-scaling-stroke"
                pointerEvents="none"
                className="transition-all duration-500 ease-in-out"
                style={{ filter: "blur(4px)" }}
              />
            )}
            <path
              d="M401 300C423.833 303.667 456.557 330.265 468.5 385.5C479 434.5 504 464 527 464"
              stroke={
                isOrangePathActive || activePath === "orange"
                  ? "#EBCC6C"
                  : "#8D8D8D"
              }
              strokeOpacity={
                isOrangePathActive || activePath === "orange" ? "1" : "0.43"
              }
              strokeWidth={
                isOrangePathActive || activePath === "orange" ? "3.5" : "1.5"
              }
              strokeDasharray={
                isOrangePathActive || activePath === "orange" ? "none" : "3 3"
              }
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
              vectorEffect="non-scaling-stroke"
              pointerEvents="none"
              className="transition-all duration-500 ease-in-out"
            />

            {/* CONNECT GAPS WITHIN CIRCLE NODES — connect the small radius gaps */}
            <g
              pointerEvents="none"
              style={{ filter: "drop-shadow(0 0 10px rgba(0,0,0,0))" }}
            >
              {/* GREEN: Connect gaps within circle nodes */}
              {(isGreenPathActive ||
                (isAnimating &&
                  animatedNode === "green" &&
                  activePath === "green")) && (
                <>
                  <text
                    x="400"
                    y="50"
                    fill="#9CBB8F"
                    fontSize="12"
                    fontWeight="bold"
                  >
                    GREEN: Connecting gaps within nodes
                  </text>
                  {/* Connect gap between YOU and first layer node */}
                  <path
                    d="M401 300C423.833 296.333 456.557 269.735 468.5 214C479 165 498 140.5 526 136"
                    stroke="#9CBB8F"
                    strokeWidth="6"
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    vectorEffect="non-scaling-stroke"
                  />
                  {/* Connect gap between first and second layer nodes */}
                  <path
                    d="M574 136C633.5 136 768.5 143.5 747 482"
                    stroke="#9CBB8F"
                    strokeWidth="6"
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    vectorEffect="non-scaling-stroke"
                  />
                  {/* Connect gap between second and third layer nodes */}
                  <path
                    d="M771 506C850 506 950 400 950 324"
                    stroke="#9CBB8F"
                    strokeWidth="6"
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    vectorEffect="non-scaling-stroke"
                  />
                </>
              )}

              {/* BLUE: Connect gaps within circle nodes */}
              {(isBluePathActive ||
                (isAnimating &&
                  animatedNode === "blue" &&
                  activePath === "blue")) && (
                <>
                  <text
                    x="400"
                    y="50"
                    fill="#9BB7C5"
                    fontSize="12"
                    fontWeight="bold"
                  >
                    BLUE: Connecting gaps within nodes
                  </text>
                  {/* Connect gap between YOU and first layer node */}
                  <path
                    d="M401 300L523 300"
                    stroke="#9BB7C5"
                    strokeWidth="6"
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    vectorEffect="non-scaling-stroke"
                  />
                  {/* Connect gap between first and second layer nodes */}
                  <path
                    d="M571 300C635.5 300 747.5 246.5 747 102"
                    stroke="#9BB7C5"
                    strokeWidth="6"
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    vectorEffect="non-scaling-stroke"
                  />
                  {/* Connect gap between second and third layer nodes */}
                  <path
                    d="M771 78C886 78 946 146 950 276"
                    stroke="#9BB7C5"
                    strokeWidth="6"
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    vectorEffect="non-scaling-stroke"
                  />
                </>
              )}

              {/* ORANGE: Connect gaps within circle nodes */}
              {(isOrangePathActive ||
                (isAnimating &&
                  animatedNode === "orange" &&
                  activePath === "orange")) && (
                <>
                  <text
                    x="400"
                    y="50"
                    fill="#F5CE56"
                    fontSize="12"
                    fontWeight="bold"
                  >
                    ORANGE: Connecting gaps within nodes
                  </text>
                  {/* Connect gap between YOU and first layer node */}
                  <path
                    d="M401 300C423.833 303.667 456.557 330.265 468.5 385.5C479 434.5 504 464 527 464"
                    stroke="#F5CE56"
                    strokeWidth="6"
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    vectorEffect="non-scaling-stroke"
                  />
                  {/* Connect gap between first and second layer nodes */}
                  <path
                    d="M575 464C639.5 464 751.5 410.5 751 324"
                    stroke="#F5CE56"
                    strokeWidth="6"
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    vectorEffect="non-scaling-stroke"
                  />
                  {/* Connect gap between second and third layer nodes */}
                  <path
                    d="M775 300L926 300"
                    stroke="#F5CE56"
                    strokeWidth="6"
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    vectorEffect="non-scaling-stroke"
                  />
                </>
              )}
            </g>

            {/* Green first layer circle background */}
            <circle
              cx="550"
              cy="136"
              r="18"
              stroke="#9CBB8F"
              strokeWidth="2"
              fill="white"
              opacity={isAnimating ? "0" : "0.3"}
              className="transition-all duration-200 ease-in-out"
            />

            {/* First layer circles - using Pathway Button components with conditional styling */}
            <foreignObject
              x="522"
              y="108"
              width="56"
              height="56"
              style={{ zIndex: 20, opacity: isAnimating ? "0" : "1" }}
            >
              <div className="w-14 h-14 flex items-center justify-center">
                <Button
                  variant={
                    activeRoleCard === "green"
                      ? "pathway-green"
                      : "pathway-green-white"
                  }
                  onClick={handleGreenCircleClick}
                  className="w-12 h-12 rounded-full"
                />
              </div>
            </foreignObject>
            {/* Blue first layer circle background */}
            <circle
              cx="547"
              cy="300"
              r="18"
              stroke="#9BB7C5"
              strokeWidth="2"
              fill="white"
              opacity={isAnimating ? "0" : "0.3"}
              className="transition-all duration-200 ease-in-out"
            />

            <foreignObject
              x="519"
              y="272"
              width="56"
              height="56"
              style={{ zIndex: 20, opacity: isAnimating ? "0" : "1" }}
            >
              <div className="w-14 h-14 flex items-center justify-center">
                <Button
                  variant={
                    activeRoleCard === "blue"
                      ? "pathway-blue"
                      : "pathway-blue-white"
                  }
                  onClick={handleBlueCircleClick}
                  className="w-12 h-12 rounded-full"
                />
              </div>
            </foreignObject>
            {/* Orange first layer circle background */}
            <circle
              cx="551"
              cy="464"
              r="18"
              stroke="#EBCC6C"
              strokeWidth="2"
              fill="white"
              opacity={isAnimating ? "0" : "0.3"}
              className="transition-all duration-200 ease-in-out"
            />

            <foreignObject
              x="523"
              y="436"
              width="56"
              height="56"
              style={{ zIndex: 20, opacity: isAnimating ? "0" : "1" }}
            >
              <div className="w-14 h-14 flex items-center justify-center">
                <Button
                  variant={
                    activeRoleCard === "orange"
                      ? "pathway-yellow"
                      : "pathway-yellow-white"
                  }
                  onClick={handleOrangeCircleClick}
                  className="w-12 h-12 rounded-full"
                />
              </div>
            </foreignObject>

            {/* ALL TEXT LABELS - rendered first for proper stacking */}
            {/* First Layer Text Labels - always visible below nodes */}
            <text
              x="550"
              y="180"
              textAnchor="middle"
              className="text-[#001A32] text-[10px] font-medium"
              style={{ fontFamily: "var(--font-be-vietnam-pro)", zIndex: 5 }}
            >
              <tspan x="550" dy="0">
                Senior Nurse
              </tspan>
              <tspan x="550" dy="12">
                Practitioner
              </tspan>
            </text>
            <text
              x="547"
              y="344"
              textAnchor="middle"
              className="text-[#001A32] text-[10px] font-medium"
              style={{ fontFamily: "var(--font-be-vietnam-pro)", zIndex: 5 }}
            >
              <tspan x="547" dy="0">
                Clinical Nurse
              </tspan>
              <tspan x="547" dy="12">
                Manager
              </tspan>
            </text>
            <text
              x="551"
              y="508"
              textAnchor="middle"
              className="text-[#001A32] text-[10px] font-medium"
              style={{ fontFamily: "var(--font-be-vietnam-pro)", zIndex: 5 }}
            >
              Nurse Educator
            </text>

            {/* Second Layer Text Labels - appear when paths are active */}
            {/* Blue second layer text - above the node */}
            {isBluePathActive && (
              <text
                x="747"
                y="30"
                textAnchor="middle"
                className="text-[#001A32] text-[10px] font-medium"
                style={{ fontFamily: "var(--font-be-vietnam-pro)", zIndex: 5 }}
              >
                <tspan x="747" dy="0">
                  Department Head
                </tspan>
                <tspan x="747" dy="12">
                  Nurse
                </tspan>
              </text>
            )}

            {/* Orange second layer text - above the node */}
            {isOrangePathActive && (
              <text
                x="751"
                y="250"
                textAnchor="middle"
                className="text-[#001A32] text-[10px] font-medium"
                style={{ fontFamily: "var(--font-be-vietnam-pro)", zIndex: 5 }}
              >
                <tspan x="751" dy="0">
                  Advanced Practice
                </tspan>
                <tspan x="751" dy="12">
                  Nurse
                </tspan>
              </text>
            )}

            {/* Green second layer text - below the node */}
            {isGreenPathActive && (
              <text
                x="747"
                y="550"
                textAnchor="middle"
                className="text-[#001A32] text-[10px] font-medium"
                style={{ fontFamily: "var(--font-be-vietnam-pro)", zIndex: 5 }}
              >
                <tspan x="747" dy="0">
                  Senior Clinical
                </tspan>
                <tspan x="747" dy="12">
                  Specialist
                </tspan>
              </text>
            )}

            {/* Third Layer Text Label - appears to the right of final node when any path is active */}
            {(isGreenPathActive || isBluePathActive || isOrangePathActive) && (
              <text
                x="980"
                y="300"
                textAnchor="start"
                className="text-[#001A32] text-[10px] font-medium"
                style={{ fontFamily: "var(--font-be-vietnam-pro)", zIndex: 5 }}
              >
                {isGreenPathActive && (
                  <>
                    <tspan x="980" dy="0">
                      Chief Nursing
                    </tspan>
                    <tspan x="980" dy="12">
                      Officer
                    </tspan>
                  </>
                )}
                {isBluePathActive && (
                  <>
                    <tspan x="980" dy="0">
                      Director of
                    </tspan>
                    <tspan x="980" dy="12">
                      Nursing
                    </tspan>
                  </>
                )}
                {isOrangePathActive && (
                  <>
                    <tspan x="980" dy="0">
                      VP of Clinical
                    </tspan>
                    <tspan x="980" dy="12">
                      Education
                    </tspan>
                  </>
                )}
              </text>
            )}

            {/* Second layer pathway lines from right side of first layer circles */}

            {/* Lateral Path from blue circle - right side */}
            {/* Blue lateral path glow - underneath */}
            {isBluePathActive && (
              <path
                d="M571 300C635.5 300 747.5 246.5 747 102"
                stroke="#9BB7C5"
                strokeOpacity="0.3"
                strokeWidth="8"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
                vectorEffect="non-scaling-stroke"
                pointerEvents="none"
                className="transition-all duration-500 ease-in-out"
                style={{ filter: "blur(4px)" }}
              />
            )}
            <path
              d="M571 300C635.5 300 747.5 246.5 747 102"
              stroke={isBluePathActive ? "#9BB7C5" : "#8D8D8D"}
              strokeOpacity={isBluePathActive ? "1" : "0.43"}
              strokeWidth={isBluePathActive ? "3.5" : "1.5"}
              strokeDasharray={isBluePathActive ? "none" : "3 3"}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
              vectorEffect="non-scaling-stroke"
              pointerEvents="none"
              className="transition-all duration-500 ease-in-out"
            />

            {/* Alt Path from orange circle - right side */}
            {/* Orange alt path glow - underneath */}
            {isOrangePathActive && (
              <path
                d="M575 464C639.5 464 751.5 410.5 751 324"
                stroke="#EBCC6C"
                strokeOpacity="0.3"
                strokeWidth="8"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
                vectorEffect="non-scaling-stroke"
                pointerEvents="none"
                className="transition-all duration-500 ease-in-out"
                style={{ filter: "blur(4px)" }}
              />
            )}
            <path
              d="M575 464C639.5 464 751.5 410.5 751 324"
              stroke={isOrangePathActive ? "#EBCC6C" : "#8D8D8D"}
              strokeOpacity={isOrangePathActive ? "1" : "0.43"}
              strokeWidth={isOrangePathActive ? "3.5" : "1.5"}
              strokeDasharray={isOrangePathActive ? "none" : "3 3"}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
              vectorEffect="non-scaling-stroke"
              pointerEvents="none"
              className="transition-all duration-500 ease-in-out"
            />

            {/* Second layer circles - show pathway buttons when path is active OR during animation */}
            {/* Green second layer node */}
            {isGreenPathActive ? (
              <>
                {/* Green second layer circle background */}
                <circle
                  cx="747"
                  cy="506"
                  r="18"
                  stroke="#9CBB8F"
                  strokeWidth="2"
                  fill="white"
                  opacity={isAnimating ? "0" : "0.3"}
                  className="transition-all duration-200 ease-in-out"
                />
                <foreignObject
                  x="719"
                  y="478"
                  width="56"
                  height="56"
                  style={{ zIndex: 20, opacity: isAnimating ? "0" : "1" }}
                >
                  <div className="w-14 h-14 flex items-center justify-center">
                    <Button
                      variant={
                        activeSecondLayerCard === "green"
                          ? "pathway-green"
                          : "pathway-green-white"
                      }
                      className="w-12 h-12 rounded-full cursor-pointer"
                      onClick={handleSecondLayerGreenClick}
                    />
                  </div>
                </foreignObject>
              </>
            ) : (
              <circle
                cx="747"
                cy="506"
                r="24"
                stroke="#9CBB8F"
                strokeWidth="3"
                fill="white"
                opacity="0.4"
                className="transition-all duration-500 ease-in-out"
              />
            )}

            {/* Blue second layer node */}
            {isBluePathActive ? (
              <>
                {/* Blue second layer circle background */}
                <circle
                  cx="747"
                  cy="78"
                  r="18"
                  stroke="#9BB7C5"
                  strokeWidth="2"
                  fill="white"
                  opacity={isAnimating ? "0" : "0.3"}
                  className="transition-all duration-200 ease-in-out"
                />
                <foreignObject
                  x="719"
                  y="50"
                  width="56"
                  height="56"
                  style={{ zIndex: 20, opacity: isAnimating ? "0" : "1" }}
                >
                  <div className="w-14 h-14 flex items-center justify-center">
                    <Button
                      variant={
                        activeSecondLayerCard === "blue"
                          ? "pathway-blue"
                          : "pathway-blue-white"
                      }
                      className="w-12 h-12 rounded-full cursor-pointer"
                      onClick={handleSecondLayerBlueClick}
                    />
                  </div>
                </foreignObject>
              </>
            ) : (
              <circle
                cx="747"
                cy="78"
                r="24"
                stroke="#9BB7C5"
                strokeWidth="3"
                fill="white"
                opacity="0.4"
                className="transition-all duration-500 ease-in-out"
              />
            )}

            {/* Vertical Cont from green circle - right side - moved before orange node to appear underneath */}
            {/* Green vertical path glow - underneath */}
            {isGreenPathActive && (
              <path
                d="M574 136C633.5 136 768.5 143.5 747 482"
                stroke="#9CBB8F"
                strokeOpacity="0.3"
                strokeWidth="8"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
                vectorEffect="non-scaling-stroke"
                pointerEvents="none"
                className="transition-all duration-500 ease-in-out"
                style={{ filter: "blur(4px)" }}
              />
            )}
            <path
              d="M574 136C633.5 136 768.5 143.5 747 482"
              stroke={isGreenPathActive ? "#9CBB8F" : "#8D8D8D"}
              strokeOpacity={isGreenPathActive ? "1" : "0.43"}
              strokeWidth={isGreenPathActive ? "3.5" : "1.5"}
              strokeDasharray={isGreenPathActive ? "none" : "3 3"}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
              vectorEffect="non-scaling-stroke"
              pointerEvents="none"
              className="transition-all duration-500 ease-in-out"
            />

            {/* Orange second layer node */}
            {isOrangePathActive ? (
              <>
                {/* Orange second layer circle background */}
                <circle
                  cx="751"
                  cy="300"
                  r="18"
                  stroke="#EBCC6C"
                  strokeWidth="2"
                  fill="white"
                  opacity={isAnimating ? "0" : "0.3"}
                  className="transition-all duration-200 ease-in-out"
                />
                <foreignObject
                  x="723"
                  y="272"
                  width="56"
                  height="56"
                  style={{ zIndex: 20, opacity: isAnimating ? "0" : "1" }}
                >
                  <div className="w-14 h-14 flex items-center justify-center">
                    <Button
                      variant={
                        activeSecondLayerCard === "orange"
                          ? "pathway-yellow"
                          : "pathway-yellow-white"
                      }
                      className="w-12 h-12 rounded-full cursor-pointer"
                      onClick={handleSecondLayerOrangeClick}
                    />
                  </div>
                </foreignObject>
              </>
            ) : (
              <circle
                cx="751"
                cy="300"
                r="24"
                stroke="#EBCC6C"
                strokeWidth="3"
                fill="white"
                opacity="0.4"
                className="transition-all duration-500 ease-in-out"
              />
            )}

            {/* Third layer paths from second layer circles to final gray node */}

            {/* Top to Third from blue circle - touches top of final circle */}
            {/* Blue third layer path glow - underneath */}
            {isBluePathActive && (
              <path
                d="M771 78C886 78 946 146 950 276"
                stroke="#9BB7C5"
                strokeOpacity="0.3"
                strokeWidth="8"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
                vectorEffect="non-scaling-stroke"
                pointerEvents="none"
                className="transition-all duration-500 ease-in-out"
                style={{ filter: "blur(4px)" }}
              />
            )}
            <path
              d="M771 78C886 78 946 146 950 276"
              stroke={isBluePathActive ? "#9BB7C5" : "#8D8D8D"}
              strokeOpacity={isBluePathActive ? "1" : "0.43"}
              strokeWidth={isBluePathActive ? "3.5" : "1.5"}
              strokeDasharray={isBluePathActive ? "none" : "3 3"}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
              vectorEffect="non-scaling-stroke"
              pointerEvents="none"
              className="transition-all duration-500 ease-in-out"
            />

            {/* Mid to Third from orange circle - touches left side of final circle */}
            {/* Orange third layer path glow - underneath */}
            {isOrangePathActive && (
              <path
                d="M775 300L926 300"
                stroke="#EBCC6C"
                strokeOpacity="0.3"
                strokeWidth="8"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
                vectorEffect="non-scaling-stroke"
                pointerEvents="none"
                className="transition-all duration-500 ease-in-out"
                style={{ filter: "blur(4px)" }}
              />
            )}
            <path
              d="M775 300L926 300"
              stroke={isOrangePathActive ? "#EBCC6C" : "#8D8D8D"}
              strokeOpacity={isOrangePathActive ? "1" : "0.43"}
              strokeWidth={isOrangePathActive ? "3.5" : "1.5"}
              strokeDasharray={isOrangePathActive ? "none" : "3 3"}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
              vectorEffect="non-scaling-stroke"
              pointerEvents="none"
              className="transition-all duration-500 ease-in-out"
            />

            {/* Bottom to Third from green circle - smooth upward curve from right edge to bottom edge of final circle */}
            {/* Green third layer path glow - underneath */}
            {isGreenPathActive && (
              <path
                d="M771 506C850 506 950 400 950 324"
                stroke="#9CBB8F"
                strokeOpacity="0.3"
                strokeWidth="8"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
                vectorEffect="non-scaling-stroke"
                pointerEvents="none"
                className="transition-all duration-500 ease-in-out"
                style={{ filter: "blur(4px)" }}
              />
            )}
            <path
              d="M771 506C850 506 950 400 950 324"
              stroke={isGreenPathActive ? "#9CBB8F" : "#8D8D8D"}
              strokeOpacity={isGreenPathActive ? "1" : "0.43"}
              strokeWidth={isGreenPathActive ? "3.5" : "1.5"}
              strokeDasharray={isGreenPathActive ? "none" : "3 3"}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
              vectorEffect="non-scaling-stroke"
              pointerEvents="none"
              className="transition-all duration-500 ease-in-out"
            />

            {/* Final circle - show pathway button when any path is active OR during animation, otherwise show base circle */}
            {isGreenPathActive ||
            isBluePathActive ||
            isOrangePathActive ||
            (isAnimating && animatedNode) ? (
              <>
                {/* Third layer circle background */}
                <circle
                  cx="950"
                  cy="300"
                  r="18"
                  stroke="#8D8D8D"
                  strokeOpacity="0.43"
                  strokeWidth="2"
                  fill="white"
                  opacity={isAnimating && animatedNode ? "0" : "0.3"}
                  className="transition-all duration-200 ease-in-out"
                />
                <foreignObject
                  x="922"
                  y="272"
                  width="56"
                  height="56"
                  style={{
                    zIndex: 20,
                    opacity: isAnimating && animatedNode ? "0" : "1",
                  }}
                >
                  <div className="w-14 h-14 flex items-center justify-center">
                    <Button
                      variant={
                        activeThirdLayerCard
                          ? activeThirdLayerCard === "green"
                            ? "pathway-green"
                            : activeThirdLayerCard === "blue"
                              ? "pathway-blue"
                              : activeThirdLayerCard === "orange"
                                ? "pathway-yellow"
                                : "pathway-green"
                          : isGreenPathActive
                            ? "pathway-green-white"
                            : isBluePathActive
                              ? "pathway-blue-white"
                              : isOrangePathActive
                                ? "pathway-yellow-white"
                                : "pathway-green-white"
                      }
                      className="w-12 h-12 rounded-full cursor-pointer"
                      onClick={handleThirdLayerClick}
                    />
                  </div>
                </foreignObject>
              </>
            ) : (
              <circle
                cx="950"
                cy="300"
                r="24"
                stroke="#8D8D8D"
                strokeOpacity="0.43"
                strokeWidth="3"
                fill="white"
                opacity="0.4"
                className="transition-all duration-500 ease-in-out"
              />
            )}

            {/* Blue second layer role card - positioned next to blue second layer node (top), horizontally aligned */}
            {activeSecondLayerCard === "blue" && (
              <foreignObject
                x="696"
                y="-90"
                width="422"
                height="230"
                style={{ zIndex: 50, pointerEvents: "none" }}
              >
                <div
                  className="relative scale-65 origin-bottom-center"
                  style={{ pointerEvents: "auto" }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <Card
                    variant="role"
                    roleTitle="Department Head Nurse"
                    salaryAmount="98"
                    matchPercent={89}
                    certificate="MSN Required"
                    completedYears={5}
                    totalYears={7}
                    roleColor="blue"
                    // onCompare={() =>
                    //    console.log("Compare blue second layer role")
                    // }
                    onSeeDetails={() =>
                      handleSeeDetails({
                        roleTitle: "Department Head Nurse",
                        salaryAmount: "98",
                        matchPercent: 89,
                        certificate: "MSN Required",
                        completedYears: 5,
                        totalYears: 7,
                        color: "blue",
                      })
                    }
                    onExplore={() => handleExplore("blue", "second")}
                  />
                </div>
              </foreignObject>
            )}

            {/* Orange second layer role card - positioned next to orange second layer node, same as third layer */}
            {activeSecondLayerCard === "orange" && (
              <foreignObject
                x="700"
                y="130"
                width="422"
                height="230"
                style={{ zIndex: 50, pointerEvents: "none" }}
              >
                <div
                  className="relative scale-65 origin-bottom-center"
                  style={{ pointerEvents: "auto" }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <Card
                    variant="role"
                    roleTitle="Advanced Practice Nurse"
                    salaryAmount="92"
                    matchPercent={85}
                    certificate="DNP Preferred"
                    completedYears={3}
                    totalYears={5}
                    roleColor="orange"
                    // onCompare={() =>
                    //   console.log("Compare orange second layer role")
                    // }
                    onSeeDetails={() =>
                      handleSeeDetails({
                        roleTitle: "Advanced Practice Nurse",
                        salaryAmount: "92",
                        matchPercent: 85,
                        certificate: "DNP Preferred",
                        completedYears: 3,
                        totalYears: 5,
                        color: "orange",
                      })
                    }
                    onExplore={() => handleExplore("orange", "second")}
                  />
                </div>
              </foreignObject>
            )}

            {/* Third Layer Role Cards - positioned side-by-side with the final node, pushed up */}
            {/* Green third layer role card - positioned side-by-side with final node, pushed up */}
            {activeThirdLayerCard === "green" && (
              <foreignObject
                x="900"
                y="130"
                width="422"
                height="230"
                style={{ zIndex: 50, pointerEvents: "none" }}
              >
                <div
                  className="relative scale-65 origin-bottom-center"
                  style={{ pointerEvents: "auto" }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <Card
                    variant="role"
                    roleTitle="Chief Nursing Officer"
                    salaryAmount="125"
                    matchPercent={95}
                    certificate="Executive Leadership"
                    completedYears={6}
                    totalYears={8}
                    roleColor="green"
                    // onCompare={() =>
                    //   console.log("Compare green third layer role")
                    // }
                    onSeeDetails={() =>
                      handleSeeDetails({
                        roleTitle: "Chief Nursing Officer",
                        salaryAmount: "125",
                        matchPercent: 95,
                        certificate: "Executive Leadership",
                        completedYears: 6,
                        totalYears: 8,
                        color: "green",
                      })
                    }
                    onExplore={() => handleExplore("green", "third")}
                  />
                </div>
              </foreignObject>
            )}

            {/* Blue third layer role card - positioned side-by-side with final node, pushed up */}
            {activeThirdLayerCard === "blue" && (
              <foreignObject
                x="900"
                y="130"
                width="422"
                height="230"
                style={{ zIndex: 50, pointerEvents: "none" }}
              >
                <div
                  className="relative scale-65 origin-bottom-center"
                  style={{ pointerEvents: "auto" }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <Card
                    variant="role"
                    roleTitle="Director of Nursing"
                    salaryAmount="118"
                    matchPercent={93}
                    certificate="MBA Healthcare"
                    completedYears={7}
                    totalYears={9}
                    roleColor="blue"
                    // onCompare={() =>
                    //   console.log("Compare blue third layer role")
                    // }
                    onSeeDetails={() =>
                      handleSeeDetails({
                        roleTitle: "Director of Nursing",
                        salaryAmount: "118",
                        matchPercent: 93,
                        certificate: "MBA Healthcare",
                        completedYears: 7,
                        totalYears: 9,
                        color: "blue",
                      })
                    }
                    onExplore={() => handleExplore("blue", "third")}
                  />
                </div>
              </foreignObject>
            )}

            {/* Orange third layer role card - positioned side-by-side with final node, pushed up */}
            {activeThirdLayerCard === "orange" && (
              <foreignObject
                x="900"
                y="130"
                width="422"
                height="230"
                style={{ zIndex: 50, pointerEvents: "none" }}
              >
                <div
                  className="relative scale-65 origin-bottom-center"
                  style={{ pointerEvents: "auto" }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <Card
                    variant="role"
                    roleTitle="VP of Clinical Education"
                    salaryAmount="115"
                    matchPercent={88}
                    certificate="PhD Nursing"
                    completedYears={5}
                    totalYears={7}
                    roleColor="orange"
                    // onCompare={() =>
                    //   console.log("Compare orange third layer role")
                    // }
                    onSeeDetails={() =>
                      handleSeeDetails({
                        roleTitle: "VP of Clinical Education",
                        salaryAmount: "115",
                        matchPercent: 88,
                        certificate: "PhD Nursing",
                        completedYears: 5,
                        totalYears: 7,
                        color: "orange",
                      })
                    }
                    onExplore={() => handleExplore("orange", "third")}
                  />
                </div>
              </foreignObject>
            )}

            {/* Role Cards within SVG - positioned next to their respective clicked nodes */}
            {/* Green role card - positioned next to green first layer node */}
            {activeRoleCard === "green" && (
              <foreignObject
                x="500"
                y="-30"
                width="422"
                height="230"
                style={{ zIndex: 50, pointerEvents: "none" }}
              >
                <div
                  className="relative scale-65 origin-bottom-center"
                  style={{ pointerEvents: "auto" }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <Card
                    variant="role"
                    roleTitle="Senior Nurse Practitioner"
                    salaryAmount="95"
                    matchPercent={87}
                    certificate="RN License"
                    completedYears={3}
                    totalYears={5}
                    roleColor="green"
                    // onCompare={() => console.log("Compare green role")}
                    onSeeDetails={() =>
                      handleSeeDetails({
                        roleTitle: "Senior Nurse Practitioner",
                        salaryAmount: "95",
                        matchPercent: 87,
                        certificate: "RN License",
                        completedYears: 3,
                        totalYears: 5,
                        color: "green",
                      })
                    }
                  />
                </div>
              </foreignObject>
            )}

            {/* Blue role card - positioned next to blue first layer node, same as third layer */}
            {activeRoleCard === "blue" && (
              <foreignObject
                x="497"
                y="130"
                width="422"
                height="230"
                style={{ zIndex: 50, pointerEvents: "none" }}
              >
                <div
                  className="relative scale-65 origin-bottom-center"
                  style={{ pointerEvents: "auto" }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <Card
                    variant="role"
                    roleTitle="Clinical Nurse Manager"
                    salaryAmount="88"
                    matchPercent={92}
                    certificate="BSN Required"
                    completedYears={4}
                    totalYears={6}
                    roleColor="blue"
                    // onCompare={() => console.log("Compare blue role")}
                    onSeeDetails={() =>
                      handleSeeDetails({
                        roleTitle: "Clinical Nurse Manager",
                        salaryAmount: "88",
                        matchPercent: 92,
                        certificate: "BSN Required",
                        completedYears: 4,
                        totalYears: 6,
                        color: "blue",
                      })
                    }
                  />
                </div>
              </foreignObject>
            )}

            {/* Orange role card - positioned next to orange first layer node */}
            {activeRoleCard === "orange" && (
              <foreignObject
                x="501"
                y="297"
                width="422"
                height="230"
                style={{ zIndex: 50, pointerEvents: "none" }}
              >
                <div
                  className="relative scale-65 origin-bottom-center"
                  style={{ pointerEvents: "auto" }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <Card
                    variant="role"
                    roleTitle="Nurse Educator"
                    salaryAmount="82"
                    matchPercent={78}
                    certificate="MSN Preferred"
                    completedYears={2}
                    totalYears={4}
                    roleColor="orange"
                    // onCompare={() => console.log("Compare orange role")}
                    onSeeDetails={() =>
                      handleSeeDetails({
                        roleTitle: "Nurse Educator",
                        salaryAmount: "82",
                        matchPercent: 78,
                        certificate: "MSN Preferred",
                        completedYears: 2,
                        totalYears: 4,
                        color: "orange",
                      })
                    }
                  />
                </div>
              </foreignObject>
            )}

            {/* Second Layer Role Cards - positioned next to their respective second layer nodes */}
            {/* Green second layer role card - positioned next to green second layer node (bottom), horizontally aligned */}
            {activeSecondLayerCard === "green" && (
              <foreignObject
                x="696"
                y="340"
                width="422"
                height="230"
                style={{ zIndex: 50, pointerEvents: "none" }}
              >
                <div
                  className="relative scale-65 origin-bottom-center"
                  style={{ pointerEvents: "auto" }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <Card
                    variant="role"
                    roleTitle="Senior Clinical Specialist"
                    salaryAmount="105"
                    matchPercent={91}
                    certificate="Advanced RN"
                    completedYears={4}
                    totalYears={6}
                    roleColor="green"
                    // onCompare={() =>
                    //   console.log("Compare green second layer role")
                    // }
                    onSeeDetails={() =>
                      handleSeeDetails({
                        roleTitle: "Senior Clinical Specialist",
                        salaryAmount: "105",
                        matchPercent: 91,
                        certificate: "Advanced RN",
                        completedYears: 4,
                        totalYears: 6,
                        color: "green",
                      })
                    }
                    onExplore={() => handleExplore("green", "second")}
                  />
                </div>
              </foreignObject>
            )}

            {/* Blue second layer role card - positioned next to blue second layer node (top), horizontally aligned */}
            {activeSecondLayerCard === "blue" && (
              <foreignObject
                x="696"
                y="-90"
                width="422"
                height="230"
                style={{ zIndex: 50, pointerEvents: "none" }}
              >
                <div
                  className="relative scale-65 origin-bottom-center"
                  style={{ pointerEvents: "auto" }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <Card
                    variant="role"
                    roleTitle="Department Head Nurse"
                    salaryAmount="98"
                    matchPercent={89}
                    certificate="MSN Required"
                    completedYears={5}
                    totalYears={7}
                    roleColor="blue"
                    // onCompare={() =>
                    //   console.log("Compare blue second layer role")
                    // }
                    onSeeDetails={() =>
                      handleSeeDetails({
                        roleTitle: "Department Head Nurse",
                        salaryAmount: "98",
                        matchPercent: 89,
                        certificate: "MSN Required",
                        completedYears: 5,
                        totalYears: 7,
                        color: "blue",
                      })
                    }
                    onExplore={() => handleExplore("blue", "second")}
                  />
                </div>
              </foreignObject>
            )}

            {/* Orange second layer role card - positioned next to orange second layer node, same as third layer */}
            {activeSecondLayerCard === "orange" && (
              <foreignObject
                x="700"
                y="130"
                width="422"
                height="230"
                style={{ zIndex: 50, pointerEvents: "none" }}
              >
                <div
                  className="relative scale-65 origin-bottom-center"
                  style={{ pointerEvents: "auto" }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <Card
                    variant="role"
                    roleTitle="Advanced Practice Nurse"
                    salaryAmount="92"
                    matchPercent={85}
                    certificate="DNP Preferred"
                    completedYears={3}
                    totalYears={5}
                    roleColor="orange"
                    // onCompare={() =>
                    //   console.log("Compare orange second layer role")
                    // }
                    onSeeDetails={() =>
                      handleSeeDetails({
                        roleTitle: "Advanced Practice Nurse",
                        salaryAmount: "92",
                        matchPercent: 85,
                        certificate: "DNP Preferred",
                        completedYears: 3,
                        totalYears: 5,
                        color: "orange",
                      })
                    }
                    onExplore={() => handleExplore("orange", "second")}
                  />
                </div>
              </foreignObject>
            )}

            {/* Third Layer Role Cards - positioned side-by-side with the final node, pushed up */}
            {/* Green third layer role card - positioned side-by-side with final node, pushed up */}
            {activeThirdLayerCard === "green" && (
              <foreignObject
                x="900"
                y="130"
                width="422"
                height="230"
                style={{ zIndex: 50, pointerEvents: "none" }}
              >
                <div
                  className="relative scale-65 origin-bottom-center"
                  style={{ pointerEvents: "auto" }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <Card
                    variant="role"
                    roleTitle="Chief Nursing Officer"
                    salaryAmount="125"
                    matchPercent={95}
                    certificate="Executive Leadership"
                    completedYears={6}
                    totalYears={8}
                    roleColor="green"
                    // onCompare={() =>
                    //   console.log("Compare green third layer role")
                    // }
                    onSeeDetails={() =>
                      handleSeeDetails({
                        roleTitle: "Chief Nursing Officer",
                        salaryAmount: "125",
                        matchPercent: 95,
                        certificate: "Executive Leadership",
                        completedYears: 6,
                        totalYears: 8,
                        color: "green",
                      })
                    }
                    onExplore={() => handleExplore("green", "third")}
                  />
                </div>
              </foreignObject>
            )}

            {/* Blue third layer role card - positioned side-by-side with final node, pushed up */}
            {activeThirdLayerCard === "blue" && (
              <foreignObject
                x="900"
                y="130"
                width="422"
                height="230"
                style={{ zIndex: 50, pointerEvents: "none" }}
              >
                <div
                  className="relative scale-65 origin-bottom-center"
                  style={{ pointerEvents: "auto" }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <Card
                    variant="role"
                    roleTitle="Director of Nursing"
                    salaryAmount="118"
                    matchPercent={93}
                    certificate="MBA Healthcare"
                    completedYears={7}
                    totalYears={9}
                    roleColor="blue"
                    // onCompare={() =>
                    //   console.log("Compare blue third layer role")
                    // }
                    onSeeDetails={() =>
                      handleSeeDetails({
                        roleTitle: "Director of Nursing",
                        salaryAmount: "118",
                        matchPercent: 93,
                        certificate: "MBA Healthcare",
                        completedYears: 7,
                        totalYears: 9,
                        color: "blue",
                      })
                    }
                    onExplore={() => handleExplore("blue", "third")}
                  />
                </div>
              </foreignObject>
            )}

            {/* Orange third layer role card - positioned side-by-side with final node, pushed up */}
            {activeThirdLayerCard === "orange" && (
              <foreignObject
                x="900"
                y="130"
                width="422"
                height="230"
                style={{ zIndex: 50, pointerEvents: "none" }}
              >
                <div
                  className="relative scale-65 origin-bottom-center"
                  style={{ pointerEvents: "auto" }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <Card
                    variant="role"
                    roleTitle="VP of Clinical Education"
                    salaryAmount="115"
                    matchPercent={88}
                    certificate="PhD Nursing"
                    completedYears={5}
                    totalYears={7}
                    roleColor="orange"
                    // onCompare={() =>
                    //   console.log("Compare orange third layer role")
                    // }
                    onSeeDetails={() =>
                      handleSeeDetails({
                        roleTitle: "VP of Clinical Education",
                        salaryAmount: "115",
                        matchPercent: 88,
                        certificate: "PhD Nursing",
                        completedYears: 5,
                        totalYears: 7,
                        color: "orange",
                      })
                    }
                    onExplore={() => handleExplore("orange", "third")}
                  />
                </div>
              </foreignObject>
            )}

            {/* Modal Overlay - shaded background within SVG */}
            {showExpandedCard && (
              <rect
                x="-250"
                y="-75"
                width="1700"
                height="750"
                fill="rgba(0, 0, 0, 0.25)"
                style={{ zIndex: 90, pointerEvents: "auto" }}
                onClick={handleCloseExpandedCard}
              />
            )}

            {/* Expanded Role Card - centered in SVG viewport */}
            {showExpandedCard && expandedCardData && (
              <foreignObject
                x="0"
                y="-100"
                width="1200"
                height="810"
                style={{ zIndex: 100, pointerEvents: "none" }}
              >
                <div
                  className="relative scale-80 origin-center"
                  style={{ pointerEvents: "auto" }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <Card
                    variant="roleExpanded"
                    roleTitle={expandedCardData.roleTitle}
                    salaryAmount={expandedCardData.salaryAmount}
                    matchPercent={expandedCardData.matchPercent}
                    certificate={expandedCardData.certificate}
                    completedYears={expandedCardData.completedYears}
                    totalYears={expandedCardData.totalYears}
                    roleColor={expandedCardData.color}
                    // onCompare={() => console.log("Compare expanded role")}
                    // onSeeDetails={() => console.log("Apply for expanded role")}
                    onExplore={() =>
                      handleExplore(expandedCardData.color, "first")
                    }
                    onClose={handleCloseExpandedCard}
                  />
                </div>
              </foreignObject>
            )}

            {/* Animated follower circle - looks like the actual node */}
            {followerPosition && (
              <g style={{ zIndex: 30 }}>
                {/* Background circle */}
                <circle
                  cx={followerPosition.x}
                  cy={followerPosition.y}
                  r="18"
                  stroke={
                    animatedNode === "green"
                      ? "#9CBB8F"
                      : animatedNode === "blue"
                        ? "#9BB7C5"
                        : "#EBCC6C"
                  }
                  strokeWidth="2"
                  fill="white"
                  opacity="0.3"
                />
                {/* Main node circle */}
                <circle
                  cx={followerPosition.x}
                  cy={followerPosition.y}
                  r="24"
                  stroke={
                    animatedNode === "green"
                      ? "#9CBB8F"
                      : animatedNode === "blue"
                        ? "#9BB7C5"
                        : "#EBCC6C"
                  }
                  strokeWidth="3"
                  fill="white"
                  opacity="0.4"
                />
              </g>
            )}

            {/* Button component for current role - appears on top of paths */}
            {showSecondGrayNode && (
              <foreignObject
                x="191"
                y="276"
                width="48"
                height="48"
                style={{ zIndex: 40 }}
              >
                <div className="flex justify-center items-center w-full h-full">
                  <Button
                    variant="back-gray-circle"
                    size="lg"
                    color="gray"
                    icon="chevron-left"
                    onClick={resetMap}
                    className="w-12 h-12"
                  />
                </div>
              </foreignObject>
            )}
          </svg>
        </div>
      </div>
    </div>
  );
}
