import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

function notifySessionChange(nextSession) {
  window.dispatchEvent(
    new CustomEvent("auth:session-updated", { detail: nextSession })
  );
}

api.interceptors.request.use((config) => {
  const storedSession = sessionStorage.getItem("session");

  if (storedSession) {
    const session = JSON.parse(storedSession);
    const token = session?.access_token;

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }

  return config;
});

let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return api(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const storedSession = sessionStorage.getItem("session");
        const session = storedSession ? JSON.parse(storedSession) : null;

        if (!session?.refresh_token) {
          throw new Error("Pas de refresh token disponible");
        }

        const { data } = await axios.post(
          `${import.meta.env.VITE_API_URL}/auth/refresh`,
          { refresh_token: session.refresh_token }
        );

        const newAccessToken = data.data?.access_token || data.access_token;
        const newRefreshToken =
          data.data?.refresh_token || data.refresh_token || session.refresh_token;

        const updatedSession = {
          ...session,
          access_token: newAccessToken,
          refresh_token: newRefreshToken,
        };
        sessionStorage.setItem("session", JSON.stringify(updatedSession));
        notifySessionChange(updatedSession);

        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

        processQueue(null, newAccessToken);
        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        sessionStorage.removeItem("session");
        notifySessionChange(null);
        window.location.href = "/login";
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export default api;