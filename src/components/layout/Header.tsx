import Link from "next/link";
export default function Header() {
  return (
    <header className="border-b">
      <nav className="mx-auto flex max-w-5xl items-center justify-between p-4">
        <Link href="/landing" className="font-bold">
          Talentix
        </Link>
        <div className="flex gap-4 text-sm">
          <Link href="/landing">Landing</Link>
          <Link href="/campaign">Campaigns</Link>
          <Link href="/webapp/dashboard">Dashboard</Link>
          <Link href="/login">Login</Link>
        </div>
      </nav>
    </header>
  );
}
