// app/design-system/nav/page.tsx
"use client";

import { NavigationBar } from "@app/features/webapp/components/nav-bar";

export default function Page() {
  return (
    <div className="min-h-screen" style={{ background: "#FCFCFC" }}>
      {/* Real NavigationBar component */}
      <NavigationBar />

      {/* Content area */}
      <main className="pl-[96px] desktop:pl-[100px] pr-8 py-10">
        <div className="mx-auto max-w-4xl">
          <section>
            <h1 className="text-2xl font-semibold text-[#001A32]">
              Navigation Bar Demo
            </h1>
            <p className="mt-2 text-slate-600">
              This page displays the actual NavigationBar component from{" "}
              <code className="bg-slate-100 px-1.5 py-0.5 rounded text-sm">
                @app/features/webapp/components/nav-bar.tsx
              </code>
            </p>
            <p className="mt-4 text-slate-600">
              Hover over the navigation bar to see it expand. The logo uses the
              new Logo component with the dark variant.
            </p>
          </section>

          <div className="mt-10 p-6 rounded-xl border border-slate-200 bg-white">
            <h2 className="text-lg font-medium text-[#001A32] mb-4">
              Component Features
            </h2>
            <ul className="space-y-2 text-slate-600">
              <li>• Logo: 40x40px (desktop) / 32x32px (laptop)</li>
              <li>• Logo top padding: 24px (desktop) / 20px (laptop)</li>
              <li>• Collapsed width: 80px (desktop) / 64px (laptop)</li>
              <li>• Expanded width: 250px (desktop) / 210px (laptop)</li>
              <li>• Dark background with teal accents</li>
            </ul>
          </div>

          <div className="mt-6 h-[800px] rounded-xl border border-slate-200/60 bg-white/70" />
        </div>
      </main>
    </div>
  );
}
