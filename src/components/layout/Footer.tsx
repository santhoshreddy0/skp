export default function Footer() {
  return (
    <footer className="border-t">
      <div className="mx-auto max-w-5xl p-4 text-xs opacity-60">
        © {new Date().getFullYear()} Talentix
      </div>
    </footer>
  );
}
