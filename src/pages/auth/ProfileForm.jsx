import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";


export function ProfileForm({
  profile,
  error,
  fieldErrors = {},
  updateProfile,
  onSuccess,
  onValuesChange,
}) {
  const [name, setName] = useState(profile?.name ?? "");
  const [email, setEmail] = useState(profile?.email ?? "");

  function handleNameChange(event) {
    const nextName = event.target.value;
    setName(nextName);
    onValuesChange?.({ name: nextName, email });
  }

  function handleEmailChange(event) {
    const nextEmail = event.target.value;
    setEmail(nextEmail);
    onValuesChange?.({ name, email: nextEmail });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const result = await updateProfile({ name, email });
    if (result?.ok) {
      onSuccess?.();
    }
  }

  function renderErrors(field) {
    return fieldErrors?.[field]?.map((message, index) => (
      <p key={index} className="text-xs text-destructive">
        {message}
      </p>
    ));
  }

  return (
    <form id="profile-form" onSubmit={handleSubmit} className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="name">Nom complet</Label>
          <Input
            id="name"
            type="text"
            value={name}
            onChange={handleNameChange}
            aria-invalid={!!fieldErrors?.name}
            placeholder="Amadou Diallo"
            required
          />
          {renderErrors("name")}
        </div>

        <div className="space-y-2">
          <Label htmlFor="email">Adresse email</Label>
          <Input
            id="email"
            type="email"
            value={email}
            onChange={handleEmailChange}
            aria-invalid={!!fieldErrors?.email}
            placeholder="amadou.diallo@cours-alygne.test"
            required
          />
          {renderErrors("email")}
        </div>
      </div>

      {error && (
        <p className="text-sm text-destructive font-medium">{error}</p>
      )}
    </form>
  );
}