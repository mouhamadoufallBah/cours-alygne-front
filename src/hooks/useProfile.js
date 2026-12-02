import { useState, useEffect, useCallback } from "react";
import api from "@/services/api";
import { useAuth } from "@/contexts/AuthContext";

function extractUser(payload, fallback) {
  const raw = payload?.data?.user ?? payload?.data ?? payload;
  if (!raw || typeof raw !== "object") {
    return fallback ?? null;
  }
  return {
    ...fallback,
    ...raw,
    role: raw?.role ?? fallback?.role,
  };
}

export function useProfile() {
  const { user, session, saveSession } = useAuth();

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
        const fetchedUser = extractUser(res?.data, user);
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

  const persistUser = useCallback(
    (updatedUser) => {
      setProfile(updatedUser);
      if (typeof saveSession === "function") {
        const currentStored = JSON.parse(
          sessionStorage.getItem("session") || "null"
        );
        const baseSession = currentStored ?? session;
        if (baseSession) {
          saveSession({
            ...baseSession,
            user: updatedUser,
          });
        }
      }
    },
    [session, saveSession]
  );

  const updateProfile = useCallback(
    async ({ name }) => {
      setSavingProfile(true);
      setProfileError(null);
      setProfileFieldErrors({});

      try {
        const res = await api.patch("/auth/profile", { name });
        const updatedUser = extractUser(res?.data, {
          ...profile,
          name,
        });

        persistUser(updatedUser);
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
    [profile, persistUser]
  );

  const changeEmail = useCallback(
    async (payload) => {
      setChangingEmail(true);
      setEmailError(null);
      setEmailFieldErrors({});

      try {
        const res = await api.post("/auth/email/change", payload);
        const responseData = res?.data?.data;
        const apiUser = responseData?.user ?? responseData;

        const updatedUser = {
          ...profile,
          ...(apiUser && typeof apiUser === "object" ? apiUser : {}),
          role: apiUser?.role ?? profile?.role,
          email: apiUser?.email ?? payload.email,
          email_verified: apiUser?.email_verified ?? false,
        };

        persistUser(updatedUser);

        return {
          ok: true,
          data: updatedUser,
          message: responseData?.message,
          verificationToken: responseData?.debug?.verification_token,
        };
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
    [profile, persistUser]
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