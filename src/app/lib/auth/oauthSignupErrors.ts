/** Backend 409 or detail text for OAuth signup when email uses another provider. */
export function isOAuthSignupMethodConflictMessage(msg: string): boolean {
  const m = String(msg);
  return (
    m.startsWith("409::") || m.toLowerCase().includes("another sign-in method")
  );
}
