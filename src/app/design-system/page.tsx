"use client";

import { useState } from "react";
import Button from "@components/ui/Button";
import Input from "@components/ui/Input";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@components/ui/Card";
import Badge from "@components/ui/Badge";
import Avatar from "@components/ui/Avatar";
import { Animated } from "@components/ui/Animated";
import { Icon } from "@components/ui/Icon";
import { SkillTag } from "@components/ui/Tag";

export default function DesignSystemPage() {
  const [activeTab, setActiveTab] = useState("foundations");

  const tabs = [
    { id: "foundations", label: "Foundations" },
    { id: "atoms", label: "Atoms" },
    { id: "molecules", label: "Molecules" },
    { id: "organisms", label: "Organisms" },
  ];

  return (
    <div className="min-h-screen bg-background-primary">
      {/* Header */}
      <div className="border-b border-neutral-200 bg-white">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <h1 className="text-display-2 text-text-primary mb-4">
            Design System
          </h1>
          <p className="text-body-lg text-text-secondary">
            Complete component library with exact colors, typography, and
            interactions from Figma
          </p>
        </div>
      </div>

      {/* Navigation */}
      <div className="border-b border-neutral-200 bg-white sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6">
          <nav className="flex space-x-8">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === tab.id
                    ? "border-primary-teal text-primary-teal"
                    : "border-transparent text-text-secondary hover:text-text-primary"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        {activeTab === "foundations" && <FoundationsSection />}
        {activeTab === "atoms" && <AtomsSection />}
        {activeTab === "molecules" && <MoleculesSection />}
        {activeTab === "organisms" && <OrganismsSection />}
      </div>

      {/* Quick Links to New Components */}
      <div className="border-t border-neutral-200 bg-white">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <h2 className="text-h3 text-text-primary mb-6">New Components</h2>
          <div className="grid grid-cols-1 laptop:grid-cols-2 desktop:grid-cols-3 gap-6">
            <a
              href="/design-system/start-journey"
              className="block p-6 border border-neutral-200 rounded-lg hover:border-primary-teal hover:shadow-md transition-all"
            >
              <h3 className="text-h5 text-text-primary mb-2">
                Start Your Journey
              </h3>
              <p className="text-body text-text-secondary">
                Welcome screen component with desktop and laptop responsive
                layouts
              </p>
            </a>
            <a
              href="/design-system/forms"
              className="block p-6 border border-neutral-200 rounded-lg hover:border-primary-teal hover:shadow-md transition-all"
            >
              <h3 className="text-h5 text-text-primary mb-2">Forms</h3>
              <p className="text-body text-text-secondary">
                Complete form components with desktop and laptop responsive
                layouts
              </p>
            </a>
            <a
              href="/design-system/nav"
              className="block p-6 border border-neutral-200 rounded-lg hover:border-primary-teal hover:shadow-md transition-all"
            >
              <h3 className="text-h5 text-text-primary mb-2">Navigation Bar</h3>
              <p className="text-body text-text-secondary">
                Collapsible navigation bar with active states and hover effects
              </p>
            </a>
            <a
              href="/design-system/prompt"
              className="block p-6 border border-neutral-200 rounded-lg hover:border-primary-teal hover:shadow-md transition-all"
            >
              <h3 className="text-h5 text-text-primary mb-2">Prompt Bar</h3>
              <p className="text-body text-text-secondary">
                Interactive prompt bar with pathway selection and feedback
                states
              </p>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

function FoundationsSection() {
  return (
    <div className="space-y-16">
      {/* Colors */}
      <section>
        <h2 className="text-h3 text-text-primary mb-8">Colors</h2>
        <div className="grid grid-cols-1 laptop:grid-cols-2 desktop:grid-cols-3 gap-8">
          {/* Primary Colors */}
          <div className="space-y-4">
            <h3 className="text-h5 text-text-primary">Primary Colors</h3>
            <div className="space-y-3">
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 rounded-lg bg-primary-teal"></div>
                <div>
                  <p className="font-medium text-text-primary">Teal</p>
                  <p className="text-sm text-text-tertiary">#46E9D9</p>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 rounded-lg bg-primary-navy"></div>
                <div>
                  <p className="font-medium text-text-primary">Navy</p>
                  <p className="text-sm text-text-tertiary">#001A32</p>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 rounded-lg bg-primary-mustard"></div>
                <div>
                  <p className="font-medium text-text-primary">Mustard</p>
                  <p className="text-sm text-text-tertiary">#EBCC6C</p>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 rounded-lg bg-primary-glacier"></div>
                <div>
                  <p className="font-medium text-text-primary">Glacier</p>
                  <p className="text-sm text-text-tertiary">#9BB7C5</p>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 rounded-lg bg-primary-quiet-green"></div>
                <div>
                  <p className="font-medium text-text-primary">Quiet Green</p>
                  <p className="text-sm text-text-tertiary">#9CBB8F</p>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 rounded-lg bg-primary-off-white"></div>
                <div>
                  <p className="font-medium text-text-primary">Off White</p>
                  <p className="text-sm text-text-tertiary">#FCFCFC</p>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 rounded-lg bg-primary-medium-slate-blue"></div>
                <div>
                  <p className="font-medium text-text-primary">
                    Medium Slate Blue
                  </p>
                  <p className="text-sm text-text-tertiary">#8C72FF</p>
                </div>
              </div>
            </div>
          </div>

          {/* CTA Colors */}
          <div className="space-y-4">
            <h3 className="text-h5 text-text-primary">CTA Colors</h3>
            <div className="space-y-3">
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 rounded-lg bg-primary-fill-cta"></div>
                <div>
                  <p className="font-medium text-text-primary">
                    Primary Fill CTA
                  </p>
                  <p className="text-sm text-text-tertiary">#46E9D9</p>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 rounded-lg bg-primary-fill-cta-hover"></div>
                <div>
                  <p className="font-medium text-text-primary">
                    Primary Fill CTA Hover
                  </p>
                  <p className="text-sm text-text-tertiary">#CFF9F5</p>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 rounded-lg bg-primary-fill-cta-click"></div>
                <div>
                  <p className="font-medium text-text-primary">
                    Primary Fill CTA Click
                  </p>
                  <p className="text-sm text-text-tertiary">#6BEDE1</p>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 rounded-lg bg-secondary-cta-hover"></div>
                <div>
                  <p className="font-medium text-text-primary">
                    Secondary CTA Hover
                  </p>
                  <p className="text-sm text-text-tertiary">#ECFDFB</p>
                </div>
              </div>
            </div>
          </div>

          {/* Pathway Colors */}
          <div className="space-y-4">
            <h3 className="text-h5 text-text-primary">Pathway Colors</h3>
            <div className="space-y-3">
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 rounded-lg bg-vertical-pathway"></div>
                <div>
                  <p className="font-medium text-text-primary">
                    Vertical Pathway
                  </p>
                  <p className="text-sm text-text-tertiary">#9CBB8F</p>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 rounded-lg bg-alternate-pathway"></div>
                <div>
                  <p className="font-medium text-text-primary">
                    Alternate Pathway
                  </p>
                  <p className="text-sm text-text-tertiary">#F5CE56</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Typography */}
      <section>
        <h2 className="text-h3 text-text-primary mb-8">Typography</h2>
        <div className="space-y-8">
          {/* Display */}
          <div>
            <h3 className="text-h5 text-text-primary mb-4">Display</h3>
            <div className="space-y-4">
              <div>
                <p className="text-display-1 text-text-primary">
                  Display 1 - 127.88px
                </p>
                <p className="text-sm text-text-tertiary mt-2">
                  Lexend, 700 weight
                </p>
              </div>
              <div>
                <p className="text-display-2 text-text-primary">
                  Display 2 - 61.04px
                </p>
                <p className="text-sm text-text-tertiary mt-2">
                  Lexend, 700 weight
                </p>
              </div>
            </div>
          </div>

          {/* Headings */}
          <div>
            <h3 className="text-h5 text-text-primary mb-4">Headings</h3>
            <div className="space-y-4">
              <div>
                <p className="text-h1 text-text-primary">Heading 1 - 90.44px</p>
                <p className="text-sm text-text-tertiary mt-2">
                  Lexend, 600 weight
                </p>
              </div>
              <div>
                <p className="text-h2 text-text-primary">Heading 2 - 63.96px</p>
                <p className="text-sm text-text-tertiary mt-2">
                  Lexend, 600 weight
                </p>
              </div>
              <div>
                <p className="text-h3 text-text-primary">Heading 3 - 45.23px</p>
                <p className="text-sm text-text-tertiary mt-2">
                  Lexend, 600 weight
                </p>
              </div>
              <div>
                <p className="text-h4 text-text-primary">Heading 4 - 31.99px</p>
                <p className="text-sm text-text-tertiary mt-2">
                  Lexend, 600 weight
                </p>
              </div>
              <div>
                <p className="text-h5 text-text-primary">Heading 5 - 22.62px</p>
                <p className="text-sm text-text-tertiary mt-2">
                  Lexend, 600 weight
                </p>
              </div>
              <div>
                <p className="text-h6 text-text-primary">Heading 6 - 20px</p>
                <p className="text-sm text-text-tertiary mt-2">
                  Lexend, 600 weight
                </p>
              </div>
            </div>
          </div>

          {/* Body Text */}
          <div>
            <h3 className="text-h5 text-text-primary mb-4">Body Text</h3>
            <div className="space-y-4">
              <div>
                <p className="text-body-lg text-text-primary">
                  Body Large - 18px
                </p>
                <p className="text-sm text-text-tertiary mt-2">
                  Be Vietnam Pro, 400 weight
                </p>
              </div>
              <div>
                <p className="text-body text-text-primary">Body - 16px</p>
                <p className="text-sm text-text-tertiary mt-2">
                  Be Vietnam Pro, 400 weight
                </p>
              </div>
              <div>
                <p className="text-body-sm text-text-primary">
                  Body Small - 14px
                </p>
                <p className="text-sm text-text-tertiary mt-2">
                  Be Vietnam Pro, 400 weight
                </p>
              </div>
              <div>
                <p className="text-body-xs text-text-primary">
                  Body Extra Small - 12px
                </p>
                <p className="text-sm text-text-tertiary mt-2">
                  Be Vietnam Pro, 400 weight
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function AtomsSection() {
  return (
    <div className="space-y-16">
      {/* Buttons */}
      <section>
        <h2 className="text-h3 text-text-primary mb-8">Buttons</h2>

        {/* Small CTA */}
        <div className="mb-12">
          <h3 className="text-h5 text-text-primary mb-6">Small CTA</h3>
          <div className="flex flex-wrap gap-4">
            <Button size="xs" variant="primary">
              Save
            </Button>
            <Button size="xs" variant="secondary">
              Apply
            </Button>
            <Button size="xs" variant="outline">
              Remove
            </Button>
            <Button size="xs" variant="ghost">
              Edit
            </Button>
          </div>
        </div>

        {/* Default CTA */}
        <div className="mb-12">
          <h3 className="text-h5 text-text-primary mb-6">Default CTA</h3>
          <div className="flex flex-wrap gap-4">
            <Button size="md" variant="primary">
              Explore
            </Button>
            <Button size="md" variant="secondary">
              Compare
            </Button>
            <Button size="md" variant="outline">
              Add to Compare
            </Button>
            <Button size="md" variant="ghost">
              Preferences
            </Button>
          </div>
        </div>

        {/* Large CTA */}
        <div className="mb-12">
          <h3 className="text-h5 text-text-primary mb-6">Large CTA</h3>
          <div className="flex flex-wrap gap-4">
            <Button size="lg" variant="primary">
              Sign Up
            </Button>
            <Button size="lg" variant="secondary">
              Get Started
            </Button>
            <Button size="lg" variant="outline">
              Learn More
            </Button>
          </div>
        </div>
      </section>

      {/* Inputs */}
      <section>
        <h2 className="text-h3 text-text-primary mb-8">Inputs</h2>
        <div className="grid grid-cols-1 laptop:grid-cols-2 gap-8">
          <div className="space-y-4">
            <Input label="Email" placeholder="Enter your email" />
            <Input
              label="Password"
              type="password"
              placeholder="Enter your password"
            />
            <Input label="Search" icon="search" placeholder="Search..." />
          </div>
          <div className="space-y-4">
            <Input label="With Error" error="This field is required" />
            <Input label="With Helper Text" helperText="This is helper text" />
            <Input label="Disabled" disabled placeholder="Disabled input" />
          </div>
        </div>
      </section>

      {/* Badges */}
      <section>
        <h2 className="text-h3 text-text-primary mb-8">Badges</h2>
        <div className="flex flex-wrap gap-4">
          <Badge variant="default">Default</Badge>
          <Badge variant="secondary">Secondary</Badge>
          <Badge variant="success">Success</Badge>
          <Badge variant="warning">Warning</Badge>
          <Badge variant="error">Error</Badge>
        </div>
      </section>

      {/* Skill Tags */}
      <section>
        <h2 className="text-h3 text-text-primary mb-8">Skill Tags</h2>
        <p className="text-body text-text-secondary mb-6">
          Purple-themed tags for displaying skills with checkmarks. Used in
          resume profiles and skill sections.
        </p>

        {/* Small Size */}
        <div className="mb-8">
          <h3 className="text-h5 text-text-primary mb-4">
            Small (Work Experience)
          </h3>
          <p className="text-body-sm text-text-tertiary mb-4">
            Used for work experience transferable skills - 12px text, 12px
            checkmark circle
          </p>
          <div className="flex flex-wrap gap-2">
            <SkillTag skill="Leadership Skills" size="sm" />
            <SkillTag skill="Communication" size="sm" />
            <SkillTag skill="Analytical Thinking" size="sm" />
          </div>
        </div>

        {/* Large Size */}
        <div className="mb-8">
          <h3 className="text-h5 text-text-primary mb-4">Large (My Skills)</h3>
          <p className="text-body-sm text-text-tertiary mb-4">
            Used in My Skills section - 14px text, 20px checkmark circle, fixed
            232px width
          </p>
          <div className="flex flex-wrap gap-2.5">
            <SkillTag skill="Pediatric Assessment" size="lg" />
            <SkillTag skill="Child Communication" size="lg" />
            <SkillTag skill="Family-Centered Care" size="lg" />
            <SkillTag skill="Vital Signs Monitoring" size="lg" />
          </div>
        </div>

        {/* Without Checkmark */}
        <div>
          <h3 className="text-h5 text-text-primary mb-4">Without Checkmark</h3>
          <p className="text-body-sm text-text-tertiary mb-4">
            Optional: hide the checkmark icon
          </p>
          <div className="flex flex-wrap gap-2">
            <SkillTag skill="Leadership Skills" size="sm" showCheck={false} />
            <SkillTag skill="Analytical Thinking" size="lg" showCheck={false} />
          </div>
        </div>
      </section>

      {/* Avatars */}
      <section>
        <h2 className="text-h3 text-text-primary mb-8">Avatars</h2>
        <div className="flex flex-wrap gap-4">
          <Avatar size="sm" />
          <Avatar size="md" />
          <Avatar size="lg" />
          <Avatar size="xl" />
        </div>
      </section>

      {/* Icons */}
      <section>
        <h2 className="text-h3 text-text-primary mb-8">Icons</h2>
        <div className="grid grid-cols-8 gap-4">
          <Icon name="home" size="md" />
          <Icon name="user" size="md" />
          <Icon name="settings" size="md" />
          <Icon name="search" size="md" />
          <Icon name="heart" size="md" />
          <Icon name="star" size="md" />
          <Icon name="mail" size="md" />
          <Icon name="phone" size="md" />
        </div>
      </section>
    </div>
  );
}

function MoleculesSection() {
  return (
    <div className="space-y-16">
      {/* Cards */}
      <section>
        <h2 className="text-h3 text-text-primary mb-8">Cards</h2>
        <div className="grid grid-cols-1 laptop:grid-cols-2 desktop:grid-cols-3 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Card Title</CardTitle>
              <CardDescription>Card description goes here</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-body text-text-secondary">
                This is the card content. It can contain any information you
                need.
              </p>
            </CardContent>
          </Card>

          <Card variant="elevated">
            <CardHeader>
              <CardTitle>Elevated Card</CardTitle>
              <CardDescription>This card has elevation</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-body text-text-secondary">
                Elevated cards have more visual prominence.
              </p>
            </CardContent>
          </Card>

          <Card variant="outlined">
            <CardHeader>
              <CardTitle>Outlined Card</CardTitle>
              <CardDescription>This card has a border</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-body text-text-secondary">
                Outlined cards have a clear border definition.
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Form Components */}
      <section>
        <h2 className="text-h3 text-text-primary mb-8">Form Components</h2>
        <Card className="max-w-2xl">
          <CardHeader>
            <CardTitle>Contact Form</CardTitle>
            <CardDescription>
              Fill out the form below to get in touch
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 laptop:grid-cols-2 gap-4">
              <Input label="First Name" placeholder="John" />
              <Input label="Last Name" placeholder="Doe" />
            </div>
            <Input label="Email" type="email" placeholder="john@example.com" />
            <Input label="Message" placeholder="Your message here..." />
          </CardContent>
        </Card>
      </section>
    </div>
  );
}

function OrganismsSection() {
  return (
    <div className="space-y-16">
      {/* Navigation */}
      <section>
        <h2 className="text-h3 text-text-primary mb-8">Navigation</h2>
        <Card>
          <CardContent className="p-0">
            <nav className="flex items-center justify-between p-6 border-b border-neutral-200">
              <div className="flex items-center space-x-8">
                <h3 className="text-h6 text-text-primary">Brand</h3>
                <div className="flex space-x-6">
                  <a
                    href="#"
                    className="text-text-secondary hover:text-text-primary"
                  >
                    Home
                  </a>
                  <a
                    href="#"
                    className="text-text-secondary hover:text-text-primary"
                  >
                    About
                  </a>
                  <a
                    href="#"
                    className="text-text-secondary hover:text-text-primary"
                  >
                    Contact
                  </a>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <Button size="sm" variant="ghost">
                  Sign In
                </Button>
                <Button size="sm" variant="primary">
                  Sign Up
                </Button>
              </div>
            </nav>
          </CardContent>
        </Card>
      </section>

      {/* Data Display */}
      <section>
        <h2 className="text-h3 text-text-primary mb-8">Data Display</h2>
        <Card>
          <CardHeader>
            <CardTitle>User List</CardTitle>
            <CardDescription>Manage your team members</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="flex items-center justify-between p-4 border border-neutral-200 rounded-lg"
                >
                  <div className="flex items-center space-x-4">
                    <Avatar size="md" />
                    <div>
                      <p className="font-medium text-text-primary">User {i}</p>
                      <p className="text-sm text-text-secondary">
                        user{i}@example.com
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge variant="success">Active</Badge>
                    <Button size="sm" variant="ghost">
                      Edit
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Animations */}
      <section>
        <h2 className="text-h3 text-text-primary mb-8">Animations</h2>
        <div className="grid grid-cols-1 laptop:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Fade In Animation</CardTitle>
            </CardHeader>
            <CardContent>
              <Animated
                animation="fadeIn"
                className="p-4 bg-primary-teal/10 rounded-lg"
              >
                <p className="text-text-primary">This content fades in</p>
              </Animated>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Slide In Animation</CardTitle>
            </CardHeader>
            <CardContent>
              <Animated
                animation="slideIn"
                className="p-4 bg-primary-mustard/10 rounded-lg"
              >
                <p className="text-text-primary">This content slides in</p>
              </Animated>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}
