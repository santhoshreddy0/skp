"use client";

import Button from "@components/ui/Button";
import { PreferencesButton } from "@components/ui/preferences-button";
import React from "react";

export default function ButtonsPage() {
  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">
          Button Components
        </h1>

        {/* Small CTA Buttons */}
        <section className="mb-12">
          <h2 className="text-2xl font-semibold text-gray-800 mb-6">
            Small CTA Buttons
          </h2>
          <div className="grid grid-cols-1 laptop:grid-cols-2 desktop:grid-cols-3 desktop:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <h3 className="text-sm font-medium text-gray-600 mb-4">
                Save Button
              </h3>
              <div className="space-y-3">
                <Button variant="save" size="sm">
                  Save
                </Button>
                <Button variant="save" size="md">
                  Save
                </Button>
                <Button variant="save" size="lg">
                  Save
                </Button>
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <h3 className="text-sm font-medium text-gray-600 mb-4">
                Apply Button
              </h3>
              <div className="space-y-3">
                <Button variant="apply" size="sm">
                  Apply
                </Button>
                <Button variant="apply" size="md">
                  Apply
                </Button>
                <Button variant="apply" size="lg">
                  Apply
                </Button>
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <h3 className="text-sm font-medium text-gray-600 mb-4">
                Remove Button
              </h3>
              <div className="space-y-3">
                <Button variant="remove" size="sm">
                  Remove
                </Button>
                <Button variant="remove" size="md">
                  Remove
                </Button>
                <Button variant="remove" size="lg">
                  Remove
                </Button>
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <h3 className="text-sm font-medium text-gray-600 mb-4">
                Upload Button
              </h3>
              <div className="space-y-3">
                <Button variant="upload" size="sm">
                  Upload
                </Button>
                <Button variant="upload" size="md">
                  Upload
                </Button>
                <Button variant="upload" size="lg">
                  Upload
                </Button>
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <h3 className="text-sm font-medium text-gray-600 mb-4">
                Good Match Button
              </h3>
              <div className="space-y-3">
                <Button variant="good-match" size="sm">
                  Good Match
                </Button>
                <Button variant="good-match" size="md">
                  Good Match
                </Button>
                <Button variant="good-match" size="lg">
                  Good Match
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* Node Component Buttons - Exact Figma Specifications */}
        <section className="mb-12">
          <h2 className="text-2xl font-semibold text-gray-800 mb-6">
            Node Component Buttons (Figma Specifications)
          </h2>
          <div className="grid grid-cols-1 laptop:grid-cols-2 desktop:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <h3 className="text-sm font-medium text-gray-600 mb-4">
                Node Inactive (Gray)
              </h3>
              <div className="flex gap-4">
                <Button variant="node-inactive" />
                <Button variant="node-inactive" size="sm" />
                <Button variant="node-inactive" size="lg" />
              </div>
              <p className="text-xs text-gray-500 mt-2">
                Gray circle with white border
              </p>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <h3 className="text-sm font-medium text-gray-600 mb-4">
                Green Node (Vertical Pathway)
              </h3>
              <div className="flex gap-4">
                <Button
                  variant="node-hover"
                  color="green"
                  icon="arrow-up-right"
                />
                <Button
                  variant="node-hover"
                  color="green"
                  icon="arrow-up-right"
                  size="sm"
                />
                <Button
                  variant="node-hover"
                  color="green"
                  icon="arrow-up-right"
                  size="lg"
                />
              </div>
              <p className="text-xs text-gray-500 mt-2">
                Green circle with white border + arrow-up-right icon
              </p>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <h3 className="text-sm font-medium text-gray-600 mb-4">
                Blue Node (Lateral Pathway)
              </h3>
              <div className="flex gap-4">
                <Button
                  variant="node-hover"
                  color="blue"
                  icon="arrow-left-right"
                />
                <Button
                  variant="node-hover"
                  color="blue"
                  icon="arrow-left-right"
                  size="sm"
                />
                <Button
                  variant="node-hover"
                  color="blue"
                  icon="arrow-left-right"
                  size="lg"
                />
              </div>
              <p className="text-xs text-gray-500 mt-2">
                Blue circle with white border + arrow-left-right icon
              </p>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <h3 className="text-sm font-medium text-gray-600 mb-4">
                Orange Node (Alternate Pathway)
              </h3>
              <div className="flex gap-4">
                <Button variant="node-hover" color="orange" icon="shuffle" />
                <Button
                  variant="node-hover"
                  color="orange"
                  icon="shuffle"
                  size="sm"
                />
                <Button
                  variant="node-hover"
                  color="orange"
                  icon="shuffle"
                  size="lg"
                />
              </div>
              <p className="text-xs text-gray-500 mt-2">
                Orange circle with white border + shuffle icon
              </p>
            </div>
          </div>
        </section>

        {/* Node Component States */}
        <section className="mb-12">
          <h2 className="text-2xl font-semibold text-gray-800 mb-6">
            Node Component States
          </h2>
          <div className="grid grid-cols-1 laptop:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <h3 className="text-sm font-medium text-gray-600 mb-4">
                Inactive State
              </h3>
              <div className="flex gap-4 items-center">
                <Button variant="node-inactive" />
                <span className="text-sm text-gray-500">
                  Gray circle with white border
                </span>
              </div>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <h3 className="text-sm font-medium text-gray-600 mb-4">
                Hover State (Green)
              </h3>
              <div className="flex gap-4 items-center">
                <Button
                  variant="node-hover"
                  color="green"
                  icon="arrow-up-right"
                />
                <span className="text-sm text-gray-500">
                  Green circle with white border + arrow-up-right icon
                </span>
              </div>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <h3 className="text-sm font-medium text-gray-600 mb-4">
                Hover State (Blue)
              </h3>
              <div className="flex gap-4 items-center">
                <Button
                  variant="node-hover"
                  color="blue"
                  icon="arrow-left-right"
                />
                <span className="text-sm text-gray-500">
                  Blue circle with white border + arrow-left-right icon
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Back Buttons */}
        <section className="mb-12">
          <h2 className="text-2xl font-semibold text-gray-800 mb-6">
            Back Buttons
          </h2>
          <div className="grid grid-cols-1 laptop:grid-cols-2 desktop:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <h3 className="text-sm font-medium text-gray-600 mb-4">
                Back Button (Standard)
              </h3>
              <div className="flex gap-4">
                <Button variant="back">Back</Button>
                <Button variant="back" size="sm">
                  Back
                </Button>
                <Button variant="back" size="lg">
                  Back
                </Button>
              </div>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <h3 className="text-sm font-medium text-gray-600 mb-4">
                Back Button (Circle)
              </h3>
              <div className="flex gap-4">
                <Button variant="back-circle" />
                <Button variant="back-circle" size="sm" />
                <Button variant="back-circle" size="lg" />
              </div>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <h3 className="text-sm font-medium text-gray-600 mb-4">
                Back Button (Gray)
              </h3>
              <div className="flex gap-4">
                <Button variant="back-gray">Back</Button>
                <Button variant="back-gray" size="sm">
                  Back
                </Button>
                <Button variant="back-gray" size="lg">
                  Back
                </Button>
              </div>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <h3 className="text-sm font-medium text-gray-600 mb-4">
                Back Button (Gray Circle)
              </h3>
              <div className="flex gap-4">
                <Button variant="back-gray-circle" />
                <Button variant="back-gray-circle" size="sm" />
                <Button variant="back-gray-circle" size="lg" />
              </div>
            </div>
          </div>
        </section>

        {/* Pathway Buttons */}
        <section className="mb-12">
          <h2 className="text-2xl font-semibold text-gray-800 mb-6">
            Pathway Buttons
          </h2>
          <div className="grid grid-cols-1 laptop:grid-cols-2 desktop:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <h3 className="text-sm font-medium text-gray-600 mb-4">
                Green Pathway (Vertical)
              </h3>
              <div className="flex gap-4">
                <Button variant="pathway-green" />
                <Button variant="pathway-green" size="sm" />
                <Button variant="pathway-green" size="lg" />
              </div>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <h3 className="text-sm font-medium text-gray-600 mb-4">
                Blue Pathway (Horizontal)
              </h3>
              <div className="flex gap-4">
                <Button variant="pathway-blue" />
                <Button variant="pathway-blue" size="sm" />
                <Button variant="pathway-blue" size="lg" />
              </div>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <h3 className="text-sm font-medium text-gray-600 mb-4">
                Yellow Pathway (Alternate)
              </h3>
              <div className="flex gap-4">
                <Button variant="pathway-yellow" />
                <Button variant="pathway-yellow" size="sm" />
                <Button variant="pathway-yellow" size="lg" />
              </div>
            </div>
          </div>
        </section>

        {/* Pathway Buttons with White Borders */}
        <section className="mb-12">
          <h2 className="text-2xl font-semibold text-gray-800 mb-6">
            Pathway Buttons (White Borders)
          </h2>
          <div className="grid grid-cols-1 laptop:grid-cols-2 desktop:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <h3 className="text-sm font-medium text-gray-600 mb-4">
                Green Pathway (White Border)
              </h3>
              <div className="flex gap-4">
                <Button variant="pathway-green-white" />
                <Button variant="pathway-green-white" size="sm" />
                <Button variant="pathway-green-white" size="lg" />
              </div>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <h3 className="text-sm font-medium text-gray-600 mb-4">
                Blue Pathway (White Border)
              </h3>
              <div className="flex gap-4">
                <Button variant="pathway-blue-white" />
                <Button variant="pathway-blue-white" size="sm" />
                <Button variant="pathway-blue-white" size="lg" />
              </div>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <h3 className="text-sm font-medium text-gray-600 mb-4">
                Yellow Pathway (White Border)
              </h3>
              <div className="flex gap-4">
                <Button variant="pathway-yellow-white" />
                <Button variant="pathway-yellow-white" size="sm" />
                <Button variant="pathway-yellow-white" size="lg" />
              </div>
            </div>
          </div>
        </section>

        {/* White Border Buttons */}
        <section className="mb-12">
          <h2 className="text-2xl font-semibold text-gray-800 mb-6">
            White Border Buttons
          </h2>
          <div className="grid grid-cols-1 laptop:grid-cols-2 desktop:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <h3 className="text-sm font-medium text-gray-600 mb-4">
                Green White Border
              </h3>
              <div className="space-y-3">
                <Button variant="white-border-green" size="sm">
                  Green Button
                </Button>
                <Button variant="white-border-green" size="md">
                  Green Button
                </Button>
                <Button variant="white-border-green" size="lg">
                  Green Button
                </Button>
              </div>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <h3 className="text-sm font-medium text-gray-600 mb-4">
                Blue White Border
              </h3>
              <div className="space-y-3">
                <Button variant="white-border-blue" size="sm">
                  Blue Button
                </Button>
                <Button variant="white-border-blue" size="md">
                  Blue Button
                </Button>
                <Button variant="white-border-blue" size="lg">
                  Blue Button
                </Button>
              </div>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <h3 className="text-sm font-medium text-gray-600 mb-4">
                Orange White Border
              </h3>
              <div className="space-y-3">
                <Button variant="white-border-orange" size="sm">
                  Orange Button
                </Button>
                <Button variant="white-border-orange" size="md">
                  Orange Button
                </Button>
                <Button variant="white-border-orange" size="lg">
                  Orange Button
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* State Change Buttons */}
        <section className="mb-12">
          <h2 className="text-2xl font-semibold text-gray-800 mb-6">
            State Change Buttons
          </h2>
          <div className="grid grid-cols-1 laptop:grid-cols-2 desktop:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <h3 className="text-sm font-medium text-gray-600 mb-4">
                State Default
              </h3>
              <div className="space-y-3">
                <Button variant="state-default">Default State</Button>
                <Button variant="state-default">Another Option</Button>
                <Button variant="state-default">Third Option</Button>
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <h3 className="text-sm font-medium text-gray-600 mb-4">
                State Selected
              </h3>
              <div className="space-y-3">
                <Button variant="state-selected">Selected State</Button>
                <Button variant="state-default">Another Option</Button>
                <Button variant="state-default">Third Option</Button>
              </div>
            </div>
          </div>
        </section>

        {/* Skill Buttons */}
        <section className="mb-12">
          <h2 className="text-2xl font-semibold text-gray-800 mb-6">
            Skill Buttons
          </h2>
          <div className="grid grid-cols-1 laptop:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <h3 className="text-sm font-medium text-gray-600 mb-4">
                Skill Acquired
              </h3>
              <div className="flex flex-wrap gap-2">
                <Button variant="skill-acquired">React</Button>
                <Button variant="skill-acquired">TypeScript</Button>
                <Button variant="skill-acquired">Node.js</Button>
                <Button variant="skill-acquired">Python</Button>
                <Button variant="skill-acquired">AWS</Button>
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <h3 className="text-sm font-medium text-gray-600 mb-4">
                Skill Not Acquired
              </h3>
              <div className="flex flex-wrap gap-2">
                <Button variant="skill-not-acquired">Docker</Button>
                <Button variant="skill-not-acquired">Kubernetes</Button>
                <Button variant="skill-not-acquired">GraphQL</Button>
                <Button variant="skill-not-acquired">Machine Learning</Button>
                <Button variant="skill-not-acquired">Blockchain</Button>
              </div>
            </div>
          </div>
        </section>

        {/* Icon Buttons */}
        <section className="mb-12">
          <h2 className="text-2xl font-semibold text-gray-800 mb-6">
            Icon Buttons
          </h2>
          <div className="grid grid-cols-1 laptop:grid-cols-2 desktop:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <h3 className="text-sm font-medium text-gray-600 mb-4">
                Bookmark Button
              </h3>
              <div className="flex gap-4">
                <Button variant="bookmark" />
                <Button variant="bookmark" />
                <Button variant="bookmark" />
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <h3 className="text-sm font-medium text-gray-600 mb-4">
                Navigation Icons
              </h3>
              <div className="flex gap-4">
                <Button variant="node-hover" color="green" icon="home" />
                <Button variant="node-hover" color="blue" icon="search" />
                <Button variant="node-hover" color="orange" icon="settings" />
              </div>
            </div>
          </div>
        </section>

        {/* Large CTA Buttons */}
        <section className="mb-12">
          <h2 className="text-2xl font-semibold text-gray-800 mb-6">
            Large CTA Buttons
          </h2>
          <div className="grid grid-cols-1 laptop:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <h3 className="text-sm font-medium text-gray-600 mb-4">
                Sign Up Button
              </h3>
              <div className="space-y-4">
                <Button variant="sign-up" size="lg">
                  Sign Up Now
                </Button>
                <Button variant="sign-up" size="xl">
                  Get Started Today
                </Button>
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <h3 className="text-sm font-medium text-gray-600 mb-4">
                Standard Buttons
              </h3>
              <div className="space-y-4">
                <Button variant="primary" size="lg">
                  Primary Action
                </Button>
                <Button variant="secondary" size="lg">
                  Secondary Action
                </Button>
                <Button variant="outline" size="lg">
                  Outline Action
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* Button Sizes */}
        <section className="mb-12">
          <h2 className="text-2xl font-semibold text-gray-800 mb-6">
            Button Sizes
          </h2>
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <span className="w-20 text-sm text-gray-600">XS:</span>
                <Button variant="apply" size="xs">
                  Extra Small
                </Button>
              </div>
              <div className="flex items-center gap-4">
                <span className="w-20 text-sm text-gray-600">laptop:</span>
                <Button variant="apply" size="sm">
                  Small
                </Button>
              </div>
              <div className="flex items-center gap-4">
                <span className="w-20 text-sm text-gray-600">laptop:</span>
                <Button variant="apply" size="md">
                  Medium
                </Button>
              </div>
              <div className="flex items-center gap-4">
                <span className="w-20 text-sm text-gray-600">desktop:</span>
                <Button variant="apply" size="lg">
                  Large
                </Button>
              </div>
              <div className="flex items-center gap-4">
                <span className="w-20 text-sm text-gray-600">desktop:</span>
                <Button variant="apply" size="xl">
                  Extra Large
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* Button States */}
        <section className="mb-12">
          <h2 className="text-2xl font-semibold text-gray-800 mb-6">
            Button States
          </h2>
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <div className="grid grid-cols-1 laptop:grid-cols-2 desktop:grid-cols-4 gap-6">
              <div>
                <h3 className="text-sm font-medium text-gray-600 mb-3">
                  Normal
                </h3>
                <Button variant="apply">Normal State</Button>
              </div>
              <div>
                <h3 className="text-sm font-medium text-gray-600 mb-3">
                  Hover
                </h3>
                <Button variant="apply" className="hover:scale-105">
                  Hover State
                </Button>
              </div>
              <div>
                <h3 className="text-sm font-medium text-gray-600 mb-3">
                  Loading
                </h3>
                <Button variant="apply" loading>
                  Loading State
                </Button>
              </div>
              <div>
                <h3 className="text-sm font-medium text-gray-600 mb-3">
                  Disabled
                </h3>
                <Button variant="apply" disabled>
                  Disabled State
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* Button with Icons */}
        <section className="mb-12">
          <h2 className="text-2xl font-semibold text-gray-800 mb-6">
            Buttons with Icons
          </h2>
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <div className="grid grid-cols-1 laptop:grid-cols-2 desktop:grid-cols-3 gap-6">
              <div>
                <h3 className="text-sm font-medium text-gray-600 mb-3">
                  Icon Left
                </h3>
                <Button variant="apply" icon="download" iconPosition="left">
                  Download
                </Button>
              </div>
              <div>
                <h3 className="text-sm font-medium text-gray-600 mb-3">
                  Icon Right
                </h3>
                <Button variant="apply" icon="arrow-right" iconPosition="right">
                  Next
                </Button>
              </div>
              <div>
                <h3 className="text-sm font-medium text-gray-600 mb-3">
                  Icon Only
                </h3>
                <Button variant="node-hover" color="green" icon="heart" />
              </div>
            </div>
          </div>
        </section>

        {/* Preferences Button */}
        <section className="mb-12">
          <h2 className="text-2xl font-semibold text-gray-800 mb-6">
            Preferences Button
          </h2>
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <div className="grid grid-cols-1 laptop:grid-cols-2 gap-6">
              <div>
                <h3 className="text-sm font-medium text-gray-600 mb-4">
                  Normal State
                </h3>
                <PreferencesButton />
              </div>
              <div>
                <h3 className="text-sm font-medium text-gray-600 mb-4">
                  Hover State
                </h3>
                <PreferencesButton state="hover" />
              </div>
            </div>
            <div className="mt-6 pt-6 border-t border-gray-200">
              <h3 className="text-sm font-medium text-gray-600 mb-3">
                Specifications
              </h3>
              <ul className="text-xs text-gray-500 space-y-1">
                <li>• Background: #e8e3ff</li>
                <li>• Border: 1.5px solid #8c72ff</li>
                <li>• Border radius: 27.391px (pill shape)</li>
                <li>• Padding: 18px horizontal, 9px vertical</li>
                <li>• Gap: 10px between icon and text</li>
                <li>• Icon: Talena AI Icon (24px × 24px)</li>
                <li>
                  • Text: &quot;My Preferences&quot;, #8c72ff, 14px, medium,
                  Lexend font
                </li>
                <li>• Hover: Background changes to #ddd6ff</li>
              </ul>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
