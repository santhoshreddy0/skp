"use client";

import { useState } from "react";
import Button from "@components/ui/Button";
import Input from "@components/ui/Input";
import {
  Form,
  FormField,
  Select,
  Textarea,
  Checkbox,
  Radio,
  Switch,
} from "@components/ui/Form";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@components/ui/Card";

export default function FormsDesignSystemPage() {
  const [viewMode, setViewMode] = useState<"desktop" | "laptop">("desktop");
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    country: "",
    message: "",
    newsletter: false,
    terms: false,
    notification: false,
    plan: "",
  });

  return (
    <div className="min-h-screen bg-background-primary">
      {/* Header */}
      <div className="border-b border-neutral-200 bg-white sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-display-2 text-text-primary mb-2">
                Forms Design System
              </h1>
              <p className="text-body-lg text-text-secondary">
                Form components and layouts for desktop and laptop viewports
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 bg-neutral-100 rounded-lg p-1">
                <button
                  onClick={() => setViewMode("desktop")}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    viewMode === "desktop"
                      ? "bg-white text-text-primary shadow-sm"
                      : "text-text-secondary hover:text-text-primary"
                  }`}
                >
                  Desktop (≥1920px)
                </button>
                <button
                  onClick={() => setViewMode("laptop")}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    viewMode === "laptop"
                      ? "bg-white text-text-primary shadow-sm"
                      : "text-text-secondary hover:text-text-primary"
                  }`}
                >
                  Laptop (≥1024px)
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="space-y-16">
          {/* Viewport Indicator */}
          <div className="bg-primary-teal/10 border border-primary-teal/20 rounded-lg p-4">
            <div className="flex items-center gap-3">
              <div className="h-3 w-3 rounded-full bg-primary-teal"></div>
              <p className="text-body text-text-primary">
                Current view:{" "}
                <strong>
                  {viewMode === "desktop"
                    ? "Desktop (≥1920px)"
                    : "Laptop (≥1024px)"}
                </strong>
              </p>
            </div>
          </div>

          {/* Basic Form Layout */}
          <section>
            <h2 className="text-h3 text-text-primary mb-4">
              Basic Form Layout
            </h2>
            <p className="text-body text-text-secondary mb-8">
              Standard form with single and multi-column layouts
            </p>
            <div
              className={`${
                viewMode === "desktop" ? "max-w-4xl" : "max-w-2xl"
              } mx-auto`}
            >
              <Card>
                <CardHeader>
                  <CardTitle>Contact Information</CardTitle>
                  <CardDescription>
                    Please fill out your contact details
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Form
                    onSubmit={(data) => {
                      console.log("Form submitted:", data);
                    }}
                  >
                    <div
                      className={`grid gap-6 ${
                        viewMode === "desktop" ? "grid-cols-2" : "grid-cols-1"
                      }`}
                    >
                      <FormField label="First Name" required>
                        <Input
                          name="firstName"
                          placeholder="John"
                          value={formData.firstName}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              firstName: e.target.value,
                            })
                          }
                        />
                      </FormField>
                      <FormField label="Last Name" required>
                        <Input
                          name="lastName"
                          placeholder="Doe"
                          value={formData.lastName}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              lastName: e.target.value,
                            })
                          }
                        />
                      </FormField>
                    </div>
                    <FormField label="Email" required>
                      <Input
                        name="email"
                        type="email"
                        placeholder="john@example.com"
                        value={formData.email}
                        onChange={(e) =>
                          setFormData({ ...formData, email: e.target.value })
                        }
                      />
                    </FormField>
                    <FormField label="Phone">
                      <Input
                        name="phone"
                        type="tel"
                        placeholder="+1 (555) 123-4567"
                        value={formData.phone}
                        onChange={(e) =>
                          setFormData({ ...formData, phone: e.target.value })
                        }
                      />
                    </FormField>
                    <div className="flex justify-end gap-4 pt-4">
                      <Button variant="outline" size="md">
                        Cancel
                      </Button>
                      <Button variant="primary" size="md" type="submit">
                        Submit
                      </Button>
                    </div>
                  </Form>
                </CardContent>
              </Card>
            </div>
          </section>

          {/* Form Components Showcase */}
          <section>
            <h2 className="text-h3 text-text-primary mb-4">Form Components</h2>
            <p className="text-body text-text-secondary mb-8">
              All available form input components
            </p>
            <div
              className={`${
                viewMode === "desktop" ? "max-w-5xl" : "max-w-3xl"
              } mx-auto`}
            >
              <div className="grid gap-8">
                {/* Input Variants */}
                <Card>
                  <CardHeader>
                    <CardTitle>Input Variants</CardTitle>
                    <CardDescription>
                      Different input styles and sizes
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div
                      className={`grid gap-6 ${
                        viewMode === "desktop" ? "grid-cols-2" : "grid-cols-1"
                      }`}
                    >
                      <Input
                        label="Default Input"
                        placeholder="Enter text"
                        variant="default"
                      />
                      <Input
                        label="Filled Input"
                        placeholder="Enter text"
                        variant="filled"
                      />
                      <Input
                        label="Outlined Input"
                        placeholder="Enter text"
                        variant="outlined"
                      />
                      <Input
                        label="With Icon"
                        icon="search"
                        placeholder="Search..."
                        iconPosition="left"
                      />
                    </div>
                    <div
                      className={`grid gap-6 ${
                        viewMode === "desktop" ? "grid-cols-3" : "grid-cols-1"
                      }`}
                    >
                      <Input
                        label="Small"
                        size="sm"
                        placeholder="Small input"
                      />
                      <Input
                        label="Medium (default)"
                        size="md"
                        placeholder="Medium input"
                      />
                      <Input
                        label="Large"
                        size="lg"
                        placeholder="Large input"
                      />
                    </div>
                    <div className="space-y-4">
                      <Input
                        label="With Error"
                        error="This field is required"
                        placeholder="Enter text"
                      />
                      <Input
                        label="With Helper Text"
                        helperText="This is helpful information"
                        placeholder="Enter text"
                      />
                      <Input
                        label="Disabled"
                        disabled
                        placeholder="Disabled input"
                      />
                    </div>
                  </CardContent>
                </Card>

                {/* Select Component */}
                <Card>
                  <CardHeader>
                    <CardTitle>Select Dropdown</CardTitle>
                    <CardDescription>
                      Single and multi-select options
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div
                      className={`grid gap-6 ${
                        viewMode === "desktop" ? "grid-cols-2" : "grid-cols-1"
                      }`}
                    >
                      <FormField label="Country" required>
                        <Select
                          name="country"
                          placeholder="Select a country"
                          options={[
                            { value: "us", label: "United States" },
                            { value: "ca", label: "Canada" },
                            { value: "uk", label: "United Kingdom" },
                            { value: "au", label: "Australia" },
                          ]}
                          value={formData.country}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              country: e.target.value,
                            })
                          }
                        />
                      </FormField>
                      <FormField label="Size">
                        <Select
                          name="size"
                          size="lg"
                          options={[
                            { value: "sm", label: "Small" },
                            { value: "md", label: "Medium" },
                            { value: "lg", label: "Large" },
                          ]}
                        />
                      </FormField>
                    </div>
                  </CardContent>
                </Card>

                {/* Textarea */}
                <Card>
                  <CardHeader>
                    <CardTitle>Textarea</CardTitle>
                    <CardDescription>Multi-line text input</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <FormField label="Message" required>
                      <Textarea
                        name="message"
                        placeholder="Enter your message here..."
                        rows={viewMode === "desktop" ? 6 : 4}
                        value={formData.message}
                        onChange={(e) =>
                          setFormData({ ...formData, message: e.target.value })
                        }
                      />
                    </FormField>
                  </CardContent>
                </Card>

                {/* Checkboxes and Radios */}
                <Card>
                  <CardHeader>
                    <CardTitle>Checkboxes & Radio Buttons</CardTitle>
                    <CardDescription>Selection components</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div
                      className={`grid gap-6 ${
                        viewMode === "desktop" ? "grid-cols-2" : "grid-cols-1"
                      }`}
                    >
                      <div className="space-y-4">
                        <h4 className="text-h6 text-text-primary">
                          Checkboxes
                        </h4>
                        <Checkbox
                          name="newsletter"
                          label="Subscribe to newsletter"
                          checked={formData.newsletter}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              newsletter: e.target.checked,
                            })
                          }
                        />
                        <Checkbox
                          name="terms"
                          label="I agree to the terms and conditions"
                          checked={formData.terms}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              terms: e.target.checked,
                            })
                          }
                        />
                      </div>
                      <div className="space-y-4">
                        <h4 className="text-h6 text-text-primary">
                          Radio Buttons
                        </h4>
                        <div className="space-y-3">
                          <Radio
                            name="plan"
                            label="Basic Plan"
                            value="basic"
                            checked={formData.plan === "basic"}
                            onChange={(e) =>
                              setFormData({ ...formData, plan: e.target.value })
                            }
                          />
                          <Radio
                            name="plan"
                            label="Pro Plan"
                            value="pro"
                            checked={formData.plan === "pro"}
                            onChange={(e) =>
                              setFormData({ ...formData, plan: e.target.value })
                            }
                          />
                          <Radio
                            name="plan"
                            label="Enterprise Plan"
                            value="enterprise"
                            checked={formData.plan === "enterprise"}
                            onChange={(e) =>
                              setFormData({ ...formData, plan: e.target.value })
                            }
                          />
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Switch */}
                <Card>
                  <CardHeader>
                    <CardTitle>Switch Toggle</CardTitle>
                    <CardDescription>On/off toggle switches</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <Switch
                        name="notification"
                        label="Enable notifications"
                        checked={formData.notification}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            notification: e.target.checked,
                          })
                        }
                      />
                      <Switch name="darkMode" label="Dark mode" size="lg" />
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </section>

          {/* Complex Form Example */}
          <section>
            <h2 className="text-h3 text-text-primary mb-4">
              Complex Form Example
            </h2>
            <p className="text-body text-text-secondary mb-8">
              Multi-section form with various input types
            </p>
            <div
              className={`${
                viewMode === "desktop" ? "max-w-5xl" : "max-w-3xl"
              } mx-auto`}
            >
              <Card>
                <CardHeader>
                  <CardTitle>Complete Profile</CardTitle>
                  <CardDescription>
                    Fill out all sections to complete your profile
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Form>
                    {/* Personal Information */}
                    <div className="mb-8">
                      <h3 className="text-h5 text-text-primary mb-4">
                        Personal Information
                      </h3>
                      <div
                        className={`grid gap-6 ${
                          viewMode === "desktop" ? "grid-cols-2" : "grid-cols-1"
                        }`}
                      >
                        <FormField label="First Name" required>
                          <Input name="firstName" placeholder="John" />
                        </FormField>
                        <FormField label="Last Name" required>
                          <Input name="lastName" placeholder="Doe" />
                        </FormField>
                        <FormField label="Email" required>
                          <Input
                            name="email"
                            type="email"
                            placeholder="john@example.com"
                          />
                        </FormField>
                        <FormField label="Phone">
                          <Input
                            name="phone"
                            type="tel"
                            placeholder="+1 (555) 123-4567"
                          />
                        </FormField>
                      </div>
                    </div>

                    {/* Address Information */}
                    <div className="mb-8">
                      <h3 className="text-h5 text-text-primary mb-4">
                        Address Information
                      </h3>
                      <div className="space-y-6">
                        <FormField label="Street Address">
                          <Input name="street" placeholder="123 Main Street" />
                        </FormField>
                        <div
                          className={`grid gap-6 ${
                            viewMode === "desktop"
                              ? "grid-cols-3"
                              : "grid-cols-1"
                          }`}
                        >
                          <FormField label="City">
                            <Input name="city" placeholder="New York" />
                          </FormField>
                          <FormField label="State">
                            <Select
                              name="state"
                              placeholder="Select state"
                              options={[
                                { value: "ny", label: "New York" },
                                { value: "ca", label: "California" },
                                { value: "tx", label: "Texas" },
                              ]}
                            />
                          </FormField>
                          <FormField label="ZIP Code">
                            <Input name="zip" placeholder="10001" />
                          </FormField>
                        </div>
                        <FormField label="Country">
                          <Select
                            name="country"
                            placeholder="Select country"
                            options={[
                              { value: "us", label: "United States" },
                              { value: "ca", label: "Canada" },
                              { value: "uk", label: "United Kingdom" },
                            ]}
                          />
                        </FormField>
                      </div>
                    </div>

                    {/* Preferences */}
                    <div className="mb-8">
                      <h3 className="text-h5 text-text-primary mb-4">
                        Preferences
                      </h3>
                      <div className="space-y-4">
                        <FormField>
                          <Checkbox
                            name="newsletter"
                            label="Subscribe to our newsletter"
                          />
                        </FormField>
                        <FormField>
                          <Checkbox
                            name="marketing"
                            label="Receive marketing communications"
                          />
                        </FormField>
                        <FormField>
                          <Switch
                            name="notifications"
                            label="Enable push notifications"
                          />
                        </FormField>
                      </div>
                    </div>

                    {/* Additional Information */}
                    <div className="mb-8">
                      <h3 className="text-h5 text-text-primary mb-4">
                        Additional Information
                      </h3>
                      <FormField label="Bio">
                        <Textarea
                          name="bio"
                          placeholder="Tell us about yourself..."
                          rows={viewMode === "desktop" ? 5 : 4}
                        />
                      </FormField>
                    </div>

                    {/* Form Actions */}
                    <div className="flex justify-end gap-4 pt-6 border-t border-neutral-200">
                      <Button variant="outline" size="md">
                        Cancel
                      </Button>
                      <Button variant="primary" size="md" type="submit">
                        Save Profile
                      </Button>
                    </div>
                  </Form>
                </CardContent>
              </Card>
            </div>
          </section>

          {/* Responsive Grid Examples */}
          <section>
            <h2 className="text-h3 text-text-primary mb-4">
              Responsive Grid Patterns
            </h2>
            <p className="text-body text-text-secondary mb-8">
              How form fields adapt to different viewport sizes
            </p>
            <div className="space-y-8">
              {/* 2-column on desktop, 1-column on laptop */}
              <Card>
                <CardHeader>
                  <CardTitle>2 Columns (Desktop) → 1 Column (Laptop)</CardTitle>
                </CardHeader>
                <CardContent>
                  <div
                    className={`grid gap-6 ${
                      viewMode === "desktop" ? "grid-cols-2" : "grid-cols-1"
                    }`}
                  >
                    <Input label="Field 1" placeholder="Desktop: 50% width" />
                    <Input label="Field 2" placeholder="Desktop: 50% width" />
                  </div>
                </CardContent>
              </Card>

              {/* 3-column on desktop, 1-column on laptop */}
              <Card>
                <CardHeader>
                  <CardTitle>3 Columns (Desktop) → 1 Column (Laptop)</CardTitle>
                </CardHeader>
                <CardContent>
                  <div
                    className={`grid gap-6 ${
                      viewMode === "desktop" ? "grid-cols-3" : "grid-cols-1"
                    }`}
                  >
                    <Input label="Field 1" placeholder="Desktop: 33% width" />
                    <Input label="Field 2" placeholder="Desktop: 33% width" />
                    <Input label="Field 3" placeholder="Desktop: 33% width" />
                  </div>
                </CardContent>
              </Card>

              {/* Mixed layout */}
              <Card>
                <CardHeader>
                  <CardTitle>Mixed Layout</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    <Input
                      label="Full Width Field"
                      placeholder="Always full width"
                    />
                    <div
                      className={`grid gap-6 ${
                        viewMode === "desktop" ? "grid-cols-2" : "grid-cols-1"
                      }`}
                    >
                      <Input label="Half 1" placeholder="Desktop: 50%" />
                      <Input label="Half 2" placeholder="Desktop: 50%" />
                    </div>
                    <div
                      className={`grid gap-6 ${
                        viewMode === "desktop" ? "grid-cols-3" : "grid-cols-1"
                      }`}
                    >
                      <Input label="Third 1" placeholder="Desktop: 33%" />
                      <Input label="Third 2" placeholder="Desktop: 33%" />
                      <Input label="Third 3" placeholder="Desktop: 33%" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
