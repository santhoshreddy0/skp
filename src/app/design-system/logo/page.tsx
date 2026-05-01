// src/app/design-system/logo/page.tsx
"use client";

import { Logo } from "@components/ui/Logo";

const SIZES = [24, 32, 40, 48, 56, 60, 80, 120];

export default function LogoPage() {
  return (
    <div className="min-h-screen bg-background-primary">
      {/* Header */}
      <div className="border-b border-neutral-200 bg-white">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <h1 className="text-display-2 text-text-primary mb-4">Logo</h1>
          <p className="text-body-lg text-text-secondary">
            Pivotor logo component with light and dark background variants
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-6 py-12 space-y-12">
        {/* Light Background Section */}
        <section>
          <h2 className="text-h3 text-text-primary mb-4">
            Light Background Variant
          </h2>
          <p className="text-body text-text-secondary mb-6">
            Use{" "}
            <code className="bg-neutral-100 px-2 py-1 rounded">
              variant=&quot;light&quot;
            </code>{" "}
            for light/white backgrounds
          </p>
          <div className="bg-white border border-neutral-200 rounded-xl p-8">
            <div className="flex flex-wrap items-end gap-8">
              {SIZES.map((size) => (
                <div key={size} className="flex flex-col items-center gap-2">
                  <Logo variant="light" size={size} />
                  <span className="text-body-xs text-text-tertiary">
                    {size}px
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Dark Background Section */}
        <section>
          <h2 className="text-h3 text-text-primary mb-4">
            Dark Background Variant
          </h2>
          <p className="text-body text-text-secondary mb-6">
            Use{" "}
            <code className="bg-neutral-100 px-2 py-1 rounded">
              variant=&quot;dark&quot;
            </code>{" "}
            for dark backgrounds
          </p>
          <div className="bg-[#001B34] border border-neutral-700 rounded-xl p-8">
            <div className="flex flex-wrap items-end gap-8">
              {SIZES.map((size) => (
                <div key={size} className="flex flex-col items-center gap-2">
                  <Logo variant="dark" size={size} />
                  <span className="text-body-xs text-white/60">{size}px</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Color Specs */}
        <section>
          <h2 className="text-h3 text-text-primary mb-4">
            Color Specifications
          </h2>
          <div className="grid laptop:grid-cols-2 gap-6">
            {/* Light variant colors */}
            <div className="bg-white border border-neutral-200 rounded-xl p-6">
              <h3 className="text-h5 text-text-primary mb-4">Light Variant</h3>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-lg border"
                    style={{ backgroundColor: "#001B34" }}
                  />
                  <div>
                    <p className="text-body-sm font-medium">Main Color</p>
                    <code className="text-body-xs text-text-tertiary">
                      #001B34
                    </code>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-lg border"
                    style={{ backgroundColor: "#37FAE5" }}
                  />
                  <div>
                    <p className="text-body-sm font-medium">
                      Accent Color (Eyes)
                    </p>
                    <code className="text-body-xs text-text-tertiary">
                      #37FAE5
                    </code>
                  </div>
                </div>
              </div>
            </div>

            {/* Dark variant colors */}
            <div className="bg-[#001B34] border border-neutral-700 rounded-xl p-6">
              <h3 className="text-h5 text-white mb-4">Dark Variant</h3>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-lg border border-white/20"
                    style={{ backgroundColor: "#37FAE5" }}
                  />
                  <div>
                    <p className="text-body-sm font-medium text-white">
                      Main Color
                    </p>
                    <code className="text-body-xs text-white/60">#37FAE5</code>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-lg border border-white/20"
                    style={{ backgroundColor: "#FFFFFF" }}
                  />
                  <div>
                    <p className="text-body-sm font-medium text-white">
                      Accent Color (Eyes)
                    </p>
                    <code className="text-body-xs text-white/60">#FFFFFF</code>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Usage Instructions */}
        <section className="p-6 bg-neutral-100 rounded-xl">
          <h3 className="text-h5 text-text-primary mb-4">Usage</h3>
          <div className="space-y-4">
            <div>
              <h4 className="text-body font-medium text-text-primary mb-2">
                Import
              </h4>
              <code className="block bg-white p-3 rounded border text-body-sm font-mono">
                {`import { Logo } from "@components/ui/Logo";`}
              </code>
            </div>
            <div>
              <h4 className="text-body font-medium text-text-primary mb-2">
                Basic Usage
              </h4>
              <code className="block bg-white p-3 rounded border text-body-sm font-mono whitespace-pre">
                {`// Light background (default)
<Logo variant="light" size={60} />

// Dark background
<Logo variant="dark" size={60} />

// Responsive with className
<Logo variant="light" className="w-10 h-10" />`}
              </code>
            </div>
            <div>
              <h4 className="text-body font-medium text-text-primary mb-2">
                Props
              </h4>
              <div className="bg-white p-3 rounded border overflow-x-auto">
                <table className="w-full text-body-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2 pr-4">Prop</th>
                      <th className="text-left py-2 pr-4">Type</th>
                      <th className="text-left py-2 pr-4">Default</th>
                      <th className="text-left py-2">Description</th>
                    </tr>
                  </thead>
                  <tbody className="text-text-secondary">
                    <tr className="border-b">
                      <td className="py-2 pr-4 font-mono">variant</td>
                      <td className="py-2 pr-4 font-mono">
                        &quot;light&quot; | &quot;dark&quot;
                      </td>
                      <td className="py-2 pr-4 font-mono">&quot;light&quot;</td>
                      <td className="py-2">Background type</td>
                    </tr>
                    <tr className="border-b">
                      <td className="py-2 pr-4 font-mono">size</td>
                      <td className="py-2 pr-4 font-mono">number</td>
                      <td className="py-2 pr-4">-</td>
                      <td className="py-2">Width & height in px</td>
                    </tr>
                    <tr>
                      <td className="py-2 pr-4 font-mono">...props</td>
                      <td className="py-2 pr-4 font-mono">SVGProps</td>
                      <td className="py-2 pr-4">-</td>
                      <td className="py-2">All SVG attributes</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
