import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import {
    Card,
    CardHeader,
    CardTitle,
    CardDescription,
    CardContent,
    CardFooter
} from "../ui/card";

import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { login } from "../../services/authService";

import { useAuth } from "../../contexts/AuthContext";

export default function Login() {
    const navigate = useNavigate();
    const { saveSession } = useAuth();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [errors, setErrors] = useState({});
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSubmit(event) {
        event.preventDefault();

        setErrors({});
        setError("");
        setLoading(true);

        try {
            const response = await login({
                email,
                password
            });

            // console.log(response.data.user);
            saveSession(response.data);
            const userRole = response.data.user.role;

            if (userRole === "teacher" || userRole === "admin") {
                navigate("/teacher");
            } else {
                navigate("/student");
            }

        } catch (error) {
            const apiError = error.response?.data?.error;

            if (apiError?.code === "VALIDATION_ERROR" &&
                apiError.details?.fieldErrors) {

                setErrors(apiError.details.fieldErrors);

            } else {
                setError(
                    apiError?.message || "Impossible de se connecter."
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
            <Card className="w-full max-w-md">
                <CardHeader>
                    <CardTitle>Connexion</CardTitle>
                    <CardDescription>
                        Connectez-vous à votre compte.
                    </CardDescription>
                </CardHeader>

                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-4">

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
                                placeholder="Votre mot de passe"
                            />

                            {renderErrors("password")}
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
                            {loading ? "Connexion en cours..." : "Se connecter"}
                        </Button>

                    </form>
                </CardContent>

                <CardFooter className="flex justify-center">
                    <p className="text-sm text-muted-foreground">
                        Vous n'avez pas de compte ?
                        <Link to="/register" className="underline">
                            Inscrivez-vous
                        </Link>
                    </p>
                </CardFooter>
            </Card>
        </div>
    );
}