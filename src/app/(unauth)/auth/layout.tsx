import Logo from "@components/ui/Logo";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import React from "react";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <header className="w-sm flex items-center h-20 px-4 border-b border-gray-100 ">
        <Link href="/" className="w-8 h-8 flex-shrink-0">
          <ArrowLeft className="cursor-pointer" />
        </Link>
        <div className="flex-1 flex justify-center">
          <Logo variant="light" style={{ width: "130px", height: "40px" }} />
        </div>
        <div className="w-8" /> {/* spacer */}
      </header>
      {children}
    </>
  );
}
