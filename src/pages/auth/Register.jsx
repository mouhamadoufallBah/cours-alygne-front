import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter
} from "@/components/ui/card";
import { Link } from "react-router-dom";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { register } from "@/services/authService";
import { ArrowLeft } from "lucide-react";

export default function Register() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");

  const [error, setError] = useState("");
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    setErrors({});
    setError("");
    setLoading(true);

    try {
      await register({
        name,
        email,
        password,
        password_confirmation: passwordConfirmation
      });

      navigate("/login");

    } catch (error) {
      const apiError = error.response?.data?.error;

      if (apiError?.code === "VALIDATION_ERROR" &&
        apiError.details?.fieldErrors) {

        setErrors(apiError.details.fieldErrors);

      } else if (apiError?.code === "EMAIL_ALREADY_USED") {

        setErrors({
          email: [apiError.message]
        });

      } else {
        setError(
          apiError?.message || "Impossible de créer le compte."
        );
      }

    } finally {
      setLoading(false);
    }
  }

  function renderErrors(field) {
    return errors[field]?.map((message, index) => (
      <p key={index} className="text-xs text-destructive">
        {message}
      </p>
    ));
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-3">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Retour à l&apos;accueil
        </Link>

        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Inscription</CardTitle>
            <CardDescription>
              Créez votre compte pour commencer.
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form noValidate onSubmit={handleSubmit} className="space-y-4">

              <div className="space-y-2">
                <Label htmlFor="name">Nom complet</Label>

                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  aria-invalid={!!errors.name}
                  placeholder="Votre nom complet"
                />

                {renderErrors("name")}
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Adresse email</Label>

                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  aria-invalid={!!errors.email}
                  placeholder="exemple@email.com"
                />

                {renderErrors("email")}
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Mot de passe</Label>

                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  aria-invalid={!!errors.password}
                  placeholder="**************"
                />

                {renderErrors("password")}
              </div>

              <div className="space-y-2">
                <Label htmlFor="password_confirmation">
                  Confirmer le mot de passe
                </Label>

                <Input
                  id="password_confirmation"
                  type="password"
                  value={passwordConfirmation}
                  onChange={(e) => setPasswordConfirmation(e.target.value)}
                  aria-invalid={!!errors.password_confirmation}
                  placeholder="**************"
                />

                {renderErrors("password_confirmation")}
              </div>

              {error && (
                <p className="text-sm text-destructive">
                  {error}
                </p>
              )}

              <Button
                type="submit"
                className="w-full"
                disabled={loading}
              >
                {loading ? "Inscription en cours..." : "Créer un compte"}
              </Button>

            </form>
          </CardContent>

          <CardFooter className="justify-center">
            <p className="text-sm text-muted-foreground">
              Vous avez déjà un compte ?
              <Link to="/login" className="underline">
                Connectez-vous
              </Link>
            </p>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}