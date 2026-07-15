// Axios instance for API requests
const api = axios.create({ baseURL: "/api" });

// Adds JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("tma_token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// Redirects to login if token is invalid
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem("tma_token");
      localStorage.removeItem("tma_user");

      if (window.location.hash !== "#/login") {
        window.location.hash = "#/login";
      }
    }

    return Promise.reject(error);
  }
);