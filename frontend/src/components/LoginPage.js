const LoginPage = {
  data() {
    return {
      role: "trekker",
      email: "",
      password: "",
      error: "",
      loading: false,
    };
  },
  template: `
  <div class="auth-shell">
    <div class="auth-art d-none d-md-flex">
      <div class="art-copy">
        <div class="d-flex align-items-center mb-4">
          <div class="brand-mark" style="background:rgba(255,255,255,0.18);">
            <i class="bi bi-signpost-split-fill"></i>
          </div>
          <span class="fw-bold fs-5">Trekking Management</span>
        </div>
        <h2 class="text-white fw-bold" style="font-size:2rem;">Plan the trail.<br>Track every trekker.</h2>
        <p class="text-white-50 mt-2">One system for admins, trek staff, and trekkers — routes, slots, and bookings, all in sync.</p>
      </div>
      <svg viewBox="0 0 500 220" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
        <polygon points="0,220 0,140 90,60 160,130 220,90 300,180 300,220" fill="rgba(255,255,255,0.10)"/>
        <polygon points="120,220 120,110 230,20 330,120 420,70 500,150 500,220" fill="rgba(255,255,255,0.16)"/>
        <path d="M0,190 C80,160 140,200 220,150 C300,100 360,170 500,120" stroke="rgba(255,255,255,0.55)" stroke-width="2" stroke-dasharray="6,7" fill="none"/>
        <circle cx="230" cy="20" r="5" fill="#fff"/>
      </svg>
    </div>

    <div class="auth-form-side">
      <div class="auth-card">
        <div class="d-flex align-items-center mb-3 d-md-none">
          <div class="brand-mark"><i class="bi bi-signpost-split-fill"></i></div>
          <span class="fw-bold fs-5">Trekking Management</span>
        </div>
        <h4 class="mb-1">Welcome back</h4>
        <p class="text-muted small mb-3">Log in to your account</p>

        <div class="mb-3">
          <label class="form-label">Role</label>
          <div class="btn-group w-100" role="group">
            <input type="radio" class="btn-check" id="role-admin" value="admin" v-model="role">
            <label class="btn btn-outline-primary btn-sm" for="role-admin"><i class="bi bi-shield-lock me-1"></i>Admin</label>

            <input type="radio" class="btn-check" id="role-staff" value="staff" v-model="role">
            <label class="btn btn-outline-primary btn-sm" for="role-staff"><i class="bi bi-person-badge me-1"></i>Trek Staff</label>

            <input type="radio" class="btn-check" id="role-trekker" value="trekker" v-model="role">
            <label class="btn btn-outline-primary btn-sm" for="role-trekker"><i class="bi bi-backpack2 me-1"></i>User</label>
          </div>
        </div>

        <form @submit.prevent="login">
          <div class="mb-3">
            <label class="form-label">Email address</label>
            <input type="email" class="form-control" v-model="email" required autofocus>
          </div>
          <div class="mb-3">
            <label class="form-label">Password</label>
            <input type="password" class="form-control" v-model="password" required>
          </div>
          <div v-if="error" class="alert alert-danger py-2 small">{{ error }}</div>
          <button class="btn btn-primary w-100" :disabled="loading">
            {{ loading ? "Logging in..." : "Login" }}
          </button>
        </form>

        <div class="mt-3 small" v-if="role === 'trekker'">
          Don't have an account? <router-link to="/register">Register as User (Trekker)</router-link>
        </div>
        <div class="mt-3 small text-muted" v-else>
          <i class="bi bi-info-circle me-1"></i>
          {{ role === 'admin' ? 'The Admin account is pre-created — no self-registration.' : 'Trek Staff accounts are created by an Admin.' }}
        </div>
      </div>
    </div>
  </div>
  `,
  methods: {
    async login() {
      this.error = "";
      this.loading = true;
      try {
        const res = await api.post("/auth/login", {
          email: this.email,
          password: this.password,
        });
        const { token, user } = res.data;
        if (user.role !== this.role) {
          this.error = `This account is registered as '${user.role}', not '${this.role}'. Select the correct role.`;
          this.loading = false;
          return;
        }
        store.setSession(token, user);
        this.$router.push(`/${user.role}/dashboard`);
      } catch (err) {
        this.error = (err.response && err.response.data && err.response.data.error) || "Login failed";
      } finally {
        this.loading = false;
      }
    },
  },
};
