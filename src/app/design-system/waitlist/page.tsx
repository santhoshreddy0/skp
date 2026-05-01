"use client";

import * as React from "react";
import { WaitlistModal } from "./WaitlistModal";

export default function WaitlistPage() {
  const [isOpen, setIsOpen] = React.useState(false);

  const handleSubmit = async (data: {
    fullName: string;
    email: string;
    currentRole: string;
    dreamRole: string;
  }) => {
    console.log("Waitlist submission:", data);
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000));
    alert(`Thank you ${data.fullName}! We'll reach out to ${data.email} soon.`);
    setIsOpen(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">
          Waitlist Modal Component
        </h1>
        <p className="text-gray-600 mb-8">
          Click the button below to open the waitlist signup modal.
        </p>

        <button
          onClick={() => setIsOpen(true)}
          className="bg-[#46e9d9] hover:bg-[#3dd6c6] text-sky-950 font-medium px-6 py-3 rounded-xl transition-colors"
        >
          Open Waitlist Modal
        </button>

        <WaitlistModal
          isOpen={isOpen}
          onClose={() => setIsOpen(false)}
          onSubmit={handleSubmit}
        />
      </div>
    </div>
  );
}
