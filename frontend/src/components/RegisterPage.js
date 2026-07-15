const RegisterPage = {
  data() {
    return {
      full_name: "",
      email: "",
      contact_number: "",
      password: "",
      confirm_password: "",
      error: "",
      success: "",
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
        <h2 class="text-white fw-bold" style="font-size:2rem;">Every trail starts<br>with one step.</h2>
        <p class="text-white-50 mt-2">Create your trekker account to browse routes, book slots, and track your history.</p>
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
        <h4 class="mb-1">Create your account</h4>
        <p class="text-muted small mb-3">Register as a Trekker</p>

        <form @submit.prevent="register">
          <div class="mb-2">
            <label class="form-label">Full Name</label>
            <input class="form-control" v-model="full_name" required>
          </div>
          <div class="mb-2">
            <label class="form-label">Email address</label>
            <input type="email" class="form-control" v-model="email" required>
          </div>
          <div class="mb-2">
            <label class="form-label">Contact Number</label>
            <input class="form-control" v-model="contact_number">
          </div>
          <div class="mb-2">
            <label class="form-label">Password</label>
            <input type="password" class="form-control" v-model="password" required minlength="6">
          </div>
          <div class="mb-3">
            <label class="form-label">Confirm Password</label>
            <input type="password" class="form-control" v-model="confirm_password" required>
          </div>

          <div v-if="error" class="alert alert-danger py-2 small">{{ error }}</div>
          <div v-if="success" class="alert alert-success py-2 small">{{ success }}</div>

          <button class="btn btn-primary w-100" :disabled="loading">
            {{ loading ? "Registering..." : "Register" }}
          </button>
        </form>

        <p class="text-center mt-3 mb-0 small">
          Already have an account? <router-link to="/login">Login here</router-link>
        </p>
        <div class="mt-3 small text-muted">
          <i class="bi bi-info-circle me-1"></i>Only Users (Trekkers) can register themselves. Trek Staff accounts are created by Admin.
        </div>
      </div>
    </div>
  </div>
  `,
  methods: {
    async register() {
      this.error = "";
      this.success = "";
      if (this.password !== this.confirm_password) {
        this.error = "Passwords do not match";
        return;
      }
      this.loading = true;
      try {
        await api.post("/auth/register", {
          full_name: this.full_name,
          email: this.email,
          contact_number: this.contact_number,
          password: this.password,
        });
        this.success = "Registered successfully! Redirecting to login...";
        setTimeout(() => this.$router.push("/login"), 1200);
      } catch (err) {
        this.error = (err.response && err.response.data && err.response.data.error) || "Registration failed";
      } finally {
        this.loading = false;
      }
    },
  },
};
