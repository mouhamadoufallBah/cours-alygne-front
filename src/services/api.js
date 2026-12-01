import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: { "Content-Type": "application/json" },
});

// 1. Ajoute le token à chaque requête
api.interceptors.request.use((config) => {
  const session = JSON.parse(sessionStorage.getItem("session") || "{}");
  if (session.access_token) {
    config.headers.Authorization = `Bearer ${session.access_token}`;
  }
  return config;
});

// 2. Si le token expire (401), on le rafraîchit et on rejoue la requête
api.interceptors.response.use(
  (res) => res,
  async (error) => {
    if (error.response?.status === 401 && !error.config._retry) {
      error.config._retry = true;
      const session = JSON.parse(sessionStorage.getItem("session") || "{}");

      const { data } = await axios.post(
        `${import.meta.env.VITE_API_URL}/auth/refresh`,
        { refresh_token: session.refresh_token }
      );

      const newToken = data.data?.access_token || data.access_token;
      
      // Sauvegarde du nouveau token
      sessionStorage.setItem("session", JSON.stringify({ ...session, access_token: newToken }));
      
      // Relance la requête initiale
      error.config.headers.Authorization = `Bearer ${newToken}`;
      return api(error.config);
    }
    return Promise.reject(error);
  }
);

export default api;