const store = Vue.reactive({
  user: JSON.parse(localStorage.getItem("tma_user") || "null"),
  token: localStorage.getItem("tma_token") || null,

  setSession(token, user) {
    this.token = token;
    this.user = user;
    localStorage.setItem("tma_token", token);
    localStorage.setItem("tma_user", JSON.stringify(user));
  },

  clearSession() {
    this.token = null;
    this.user = null;
    localStorage.removeItem("tma_token");
    localStorage.removeItem("tma_user");
  },

  isLoggedIn() {
    return !!this.token;
  },

  role() {
    return this.user ? this.user.role : null;
  },
});
