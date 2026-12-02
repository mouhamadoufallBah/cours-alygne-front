import { useState, useEffect, useCallback } from "react";
import api from "@/services/api";
import { useAuth } from "@/contexts/AuthContext";

export function useProfile() {
  const { user, saveSession } = useAuth();

  const [profile, setProfile] = useState(user ?? null);
  const [loading, setLoading] = useState(!user);

  // Nom du profil (PATCH /auth/profile)
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState(null);
  const [profileFieldErrors, setProfileFieldErrors] = useState({});

  // Changement d'email (POST /auth/email/change)
  const [changingEmail, setChangingEmail] = useState(false);
  const [emailError, setEmailError] = useState(null);
  const [emailFieldErrors, setEmailFieldErrors] = useState({});

  // Changement de mot de passe (PATCH /auth/password)
  const [updatingPassword, setUpdatingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState(null);
  const [passwordFieldErrors, setPasswordFieldErrors] = useState({});

  useEffect(() => {
    let ignore = false;

    (async () => {
      setLoading(true);
      setProfileError(null);
      try {
        const res = await api.get("/auth/me");
        const fetchedUser = res?.data?.data ?? res?.data ?? user ?? null;
        if (!ignore) {
          setProfile(fetchedUser);
        }
      } catch {
        if (!ignore) {
          if (user) {
            setProfile(user);
          } else {
            setProfileError("Impossible de charger le profil.");
          }
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    })();

    return () => {
      ignore = true;
    };
  }, []);

  const updateProfile = useCallback(
    async ({ name }) => {
      setSavingProfile(true);
      setProfileError(null);
      setProfileFieldErrors({});

      try {
        const res = await api.patch("/auth/profile", { name });
        const updatedUser = res?.data?.data ?? {
          ...profile,
          name,
        };

        setProfile(updatedUser);
        if (typeof saveSession === "function") {
          saveSession({ user: updatedUser });
        }

        return { ok: true, data: updatedUser };
      } catch (err) {
        const apiError = err.response?.data?.error;
        if (
          apiError?.code === "VALIDATION_ERROR" &&
          apiError.details?.fieldErrors
        ) {
          setProfileFieldErrors(apiError.details.fieldErrors);
        } else {
          setProfileError(
            apiError?.message || "Impossible de modifier le nom du profil."
          );
        }
        return { ok: false };
      } finally {
        setSavingProfile(false);
      }
    },
    [profile, saveSession]
  );

  const changeEmail = useCallback(
    async (payload) => {
      setChangingEmail(true);
      setEmailError(null);
      setEmailFieldErrors({});

      try {
        const res = await api.post("/auth/email/change", payload);
        const updatedUser = res?.data?.data ?? {
          ...profile,
          email: payload.email,
          email_verified: false,
        };

        setProfile(updatedUser);
        if (typeof saveSession === "function") {
          saveSession({ user: updatedUser });
        }

        return { ok: true, data: updatedUser };
      } catch (err) {
        const apiError = err.response?.data?.error;
        if (
          apiError?.code === "VALIDATION_ERROR" &&
          apiError.details?.fieldErrors
        ) {
          setEmailFieldErrors(apiError.details.fieldErrors);
        } else {
          setEmailError(
            apiError?.message || "Impossible de changer l'adresse e-mail."
          );
        }
        return { ok: false };
      } finally {
        setChangingEmail(false);
      }
    },
    [profile, saveSession]
  );

  const updatePassword = useCallback(async (payload) => {
    setUpdatingPassword(true);
    setPasswordError(null);
    setPasswordFieldErrors({});

    try {
      await api.patch("/auth/password", payload);
      return { ok: true };
    } catch (err) {
      const apiError = err.response?.data?.error;
      if (
        apiError?.code === "VALIDATION_ERROR" &&
        apiError.details?.fieldErrors
      ) {
        setPasswordFieldErrors(apiError.details.fieldErrors);
      } else {
        setPasswordError(
          apiError?.message || "Impossible de modifier le mot de passe."
        );
      }
      return { ok: false };
    } finally {
      setUpdatingPassword(false);
    }
  }, []);

  return {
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
  };
}