import { useState } from "react";
import { Link } from "react-router-dom";
import { useProfile } from "@/hooks/useProfile";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import {
  ArrowLeft,
  Save,
  Mail,
  KeyRound,
  Loader2,
  CheckCircle2,
  ShieldCheck,
  MailCheck,
  Calendar,
} from "lucide-react";

function formatDate(isoString) {
  if (!isoString) return "—";
  return new Date(isoString).toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function renderFieldErrors(errorsObj, field) {
  return errorsObj?.[field]?.map((message, index) => (
    <p key={index} className="text-xs text-destructive">
      {message}
    </p>
  ));
}

function NameForm({
  profile,
  savingProfile,
  profileError,
  profileFieldErrors = {},
  updateProfile,
  onNamePreview,
  onSuccess,
}) {
  const [name, setName] = useState(profile?.name ?? "");

  function handleChange(event) {
    const nextName = event.target.value;
    setName(nextName);
    onNamePreview?.(nextName);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const result = await updateProfile({ name });
    if (result?.ok) {
      onSuccess?.();
    }
  }

  return (
    <form id="name-form" onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Nom complet</Label>
        <Input
          id="name"
          type="text"
          value={name}
          onChange={handleChange}
          aria-invalid={!!profileFieldErrors?.name}
          placeholder="Amadou Diallo"
          required
        />
        {renderFieldErrors(profileFieldErrors, "name")}
      </div>

      {profileError && (
        <p className="text-sm text-destructive font-medium">{profileError}</p>
      )}
    </form>
  );
}

function EmailForm({
  profile,
  changingEmail,
  emailError,
  emailFieldErrors = {},
  changeEmail,
  onEmailPreview,
  onSuccess,
}) {
  const [email, setEmail] = useState(profile?.email ?? "");
  const [currentPassword, setCurrentPassword] = useState("");

  function handleEmailChange(event) {
    const nextEmail = event.target.value;
    setEmail(nextEmail);
    onEmailPreview?.(nextEmail);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const result = await changeEmail({
      email,
      ...(currentPassword ? { current_password: currentPassword } : {}),
    });
    if (result?.ok) {
      setCurrentPassword("");
      onSuccess?.();
    }
  }

  return (
    <form id="email-form" onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="email">Nouvelle adresse e-mail</Label>
          <Input
            id="email"
            type="email"
            value={email}
            onChange={handleEmailChange}
            aria-invalid={!!emailFieldErrors?.email}
            placeholder="amadou.diallo@cours-alygne.test"
            required
          />
          {renderFieldErrors(emailFieldErrors, "email")}
        </div>

        <div className="space-y-2">
          <Label htmlFor="email_current_password">Mot de passe actuel</Label>
          <Input
            id="email_current_password"
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            aria-invalid={!!emailFieldErrors?.current_password}
            autoComplete="current-password"
          />
          {renderFieldErrors(emailFieldErrors, "current_password")}
        </div>
      </div>

      {emailError && (
        <p className="text-sm text-destructive font-medium">{emailError}</p>
      )}
    </form>
  );
}

function PasswordForm({
  updatingPassword,
  passwordError,
  passwordFieldErrors = {},
  updatePassword,
  onSuccess,
}) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    const result = await updatePassword({
      current_password: currentPassword,
      password,
      password_confirmation: passwordConfirmation,
    });
    if (result?.ok) {
      setCurrentPassword("");
      setPassword("");
      setPasswordConfirmation("");
      onSuccess?.();
    }
  }

  return (
    <form id="password-form" onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="current_password">Mot de passe actuel</Label>
        <Input
          id="current_password"
          type="password"
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          aria-invalid={!!passwordFieldErrors?.current_password}
          autoComplete="current-password"
          required
        />
        {renderFieldErrors(passwordFieldErrors, "current_password")}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="password">Nouveau mot de passe</Label>
          <Input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            aria-invalid={!!passwordFieldErrors?.password}
            autoComplete="new-password"
            required
          />
          {renderFieldErrors(passwordFieldErrors, "password")}
        </div>

        <div className="space-y-2">
          <Label htmlFor="password_confirmation">Confirmer le mot de passe</Label>
          <Input
            id="password_confirmation"
            type="password"
            value={passwordConfirmation}
            onChange={(e) => setPasswordConfirmation(e.target.value)}
            aria-invalid={!!passwordFieldErrors?.password_confirmation}
            autoComplete="new-password"
            required
          />
          {renderFieldErrors(passwordFieldErrors, "password_confirmation")}
        </div>
      </div>

      {passwordError && (
        <p className="text-sm text-destructive font-medium">{passwordError}</p>
      )}
    </form>
  );
}

export default function ProfilePage() {
  const {
    profile,
    loading,
    savingProfile,
    profileError,
    profileFieldErrors,
    updateProfile,
    changingEmail,
    emailError,
    emailFieldErrors,
    changeEmail,
    updatingPassword,
    passwordError,
    passwordFieldErrors,
    updatePassword,
  } = useProfile();

  const [previewName, setPreviewName] = useState(null);
  const [previewEmail, setPreviewEmail] = useState(null);
  const [nameSuccess, setNameSuccess] = useState("");
  const [emailSuccess, setEmailSuccess] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");
  const [emailResetKey, setEmailResetKey] = useState(0);
  const [passwordResetKey, setPasswordResetKey] = useState(0);

  const displayName = previewName ?? profile?.name ?? "";
  const displayEmail = previewEmail ?? profile?.email ?? "";

  const initials =
    (displayName || "U")
      .trim()
      .split(" ")
      .map((part) => part[0])
      .slice(0, 2)
      .join("")
      .toUpperCase() || "U";

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background text-foreground p-4">
        <p className="text-sm text-muted-foreground">Chargement du profil...</p>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background text-foreground p-4">
        <p className="text-sm text-destructive">
          {profileError || "Profil introuvable."}
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground px-4 sm:px-8 py-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex items-center justify-between gap-4">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Retour à l&apos;accueil
          </Link>

          {profile?.id && (
            <span className="hidden sm:inline text-xs font-mono text-muted-foreground truncate max-w-[280px]">
              ID : {profile.id}
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <Card className="lg:col-span-4 rounded-2xl">
            <CardHeader className="items-center text-center pb-3">
              <div className="h-16 w-16 rounded-2xl bg-accent text-accent-foreground border border-border flex items-center justify-center text-xl font-bold mb-2">
                {initials}
              </div>
              <CardTitle className="text-base">
                {displayName || "Utilisateur"}
              </CardTitle>
              <CardDescription className="text-xs break-all">
                {displayEmail}
              </CardDescription>
              <div className="flex flex-wrap items-center justify-center gap-1.5 pt-2">
                <Badge variant="secondary" className="capitalize">
                  {profile?.role || "member"}
                </Badge>
                <Badge
                  variant={profile?.is_active ? "default" : "outline"}
                  className="text-[11px]"
                >
                  {profile?.is_active ? "Actif" : "Inactif"}
                </Badge>
              </div>
            </CardHeader>

            <Separator />

            <CardContent className="pt-4 space-y-3 text-xs text-muted-foreground">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5">
                  <MailCheck className="h-3.5 w-3.5 text-primary" />
                  E-mail vérifié
                </span>
                <span className="font-medium text-foreground">
                  {profile?.email_verified ? "Oui" : "Non"}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-primary" />
                  Dernière connexion
                </span>
                <span className="text-right text-foreground">
                  {formatDate(profile?.last_login_at)}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-primary" />
                  Créé le
                </span>
                <span className="text-right text-foreground">
                  {formatDate(profile?.created_at)}
                </span>
              </div>
            </CardContent>
          </Card>

          <div className="lg:col-span-8 space-y-6">
            {/* 1. Nom du profil */}
            <Card className="rounded-2xl">
              <CardHeader>
                <CardTitle>Informations du profil</CardTitle>
                <CardDescription>
                  Modifiez votre nom complet affiché sur la plateforme.
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-4">
                <NameForm
                  key={`name-${profile?.id ?? "empty"}`}
                  profile={profile}
                  savingProfile={savingProfile}
                  profileError={profileError}
                  profileFieldErrors={profileFieldErrors}
                  updateProfile={updateProfile}
                  onNamePreview={(val) => {
                    setPreviewName(val);
                    if (nameSuccess) setNameSuccess("");
                  }}
                  onSuccess={() => setNameSuccess("Nom mis à jour avec succès.")}
                />

                {nameSuccess && (
                  <p className="text-sm text-primary font-medium flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    {nameSuccess}
                  </p>
                )}
              </CardContent>

              <CardFooter className="flex justify-end gap-2 border-t pt-4">
                <Button
                  type="submit"
                  form="name-form"
                  disabled={savingProfile}
                  className="gap-2"
                >
                  {savingProfile ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4" />
                  )}
                  {savingProfile ? "Enregistrement..." : "Enregistrer le nom"}
                </Button>
              </CardFooter>
            </Card>

            {/* 2. Adresse e-mail */}
            <Card className="rounded-2xl">
              <CardHeader>
                <CardTitle>Adresse e-mail</CardTitle>
                <CardDescription>
                  Changer l&apos;adresse e-mail révoque les sessions actives et demande une vérification.
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-4">
                <EmailForm
                  key={`email-${profile?.id ?? "empty"}-${emailResetKey}`}
                  profile={profile}
                  changingEmail={changingEmail}
                  emailError={emailError}
                  emailFieldErrors={emailFieldErrors}
                  changeEmail={changeEmail}
                  onEmailPreview={(val) => {
                    setPreviewEmail(val);
                    if (emailSuccess) setEmailSuccess("");
                  }}
                  onSuccess={() => {
                    setEmailSuccess(
                      "Demande enregistrée. Vérifiez votre nouvelle adresse e-mail."
                    );
                    setEmailResetKey((k) => k + 1);
                  }}
                />

                {emailSuccess && (
                  <p className="text-sm text-primary font-medium flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    {emailSuccess}
                  </p>
                )}
              </CardContent>

              <CardFooter className="flex justify-end gap-2 border-t pt-4">
                <Button
                  type="submit"
                  form="email-form"
                  disabled={changingEmail}
                  className="gap-2"
                >
                  {changingEmail ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Mail className="h-4 w-4" />
                  )}
                  {changingEmail ? "Mise à jour..." : "Changer l'e-mail"}
                </Button>
              </CardFooter>
            </Card>

            {/* 3. Mot de passe */}
            <Card className="rounded-2xl">
              <CardHeader>
                <CardTitle>Mot de passe</CardTitle>
                <CardDescription>
                  Modifier le mot de passe révoque toutes les sessions actives.
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-4">
                <PasswordForm
                  key={passwordResetKey}
                  updatingPassword={updatingPassword}
                  passwordError={passwordError}
                  passwordFieldErrors={passwordFieldErrors}
                  updatePassword={updatePassword}
                  onSuccess={() => {
                    setPasswordSuccess("Mot de passe mis à jour avec succès.");
                    setPasswordResetKey((k) => k + 1);
                  }}
                />

                {passwordSuccess && (
                  <p className="text-sm text-primary font-medium flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    {passwordSuccess}
                  </p>
                )}
              </CardContent>

              <CardFooter className="flex justify-end gap-2 border-t pt-4">
                <Button
                  type="submit"
                  form="password-form"
                  disabled={updatingPassword}
                  className="gap-2"
                >
                  {updatingPassword ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <KeyRound className="h-4 w-4" />
                  )}
                  {updatingPassword
                    ? "Mise à jour..."
                    : "Changer le mot de passe"}
                </Button>
              </CardFooter>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}