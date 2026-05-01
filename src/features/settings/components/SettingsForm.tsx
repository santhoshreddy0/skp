"use client";
import Input from "@components/ui/Input";
import Button from "@components/ui/Button";
export default function SettingsForm() {
  return (
    <form className="max-w-md space-y-3" onSubmit={(e) => e.preventDefault()}>
      <Input label="Workspace Name" placeholder="Talentix" />
      <Button type="submit">Save</Button>
    </form>
  );
}
