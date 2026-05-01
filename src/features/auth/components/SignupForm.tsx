"use client";
import { useState } from "react";
import Input from "@components/ui/Input";
import Button from "@components/ui/Button";
export default function SignupForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  return (
    <form className="max-w-sm space-y-3" onSubmit={(e) => e.preventDefault()}>
      <Input
        label="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <Input
        label="Password"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <Button type="submit">Create account</Button>
    </form>
  );
}
