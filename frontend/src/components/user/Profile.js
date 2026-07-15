const Profile = {
  data() {
    return {
      full_name: store.user?.full_name || "",
      contact_number: store.user?.contact_number || "",
      password: "",
      message: "",
    };
  },
  methods: {
    async save() {
      const payload = { full_name: this.full_name, contact_number: this.contact_number };
      if (this.password) payload.password = this.password;
      const res = await api.put("/user/profile", payload);
      store.setSession(store.token, res.data);
      this.password = "";
      this.message = "Profile updated successfully.";
    },
  },
  template: `
  <div style="max-width: 480px;">
    <h4 class="mb-3"><i class="bi bi-person-circle me-2"></i>My Profile</h4>
    <div class="card p-3">
      <div class="mb-2"><label class="form-label">Full Name</label><input class="form-control" v-model="full_name"></div>
      <div class="mb-2"><label class="form-label">Email (read-only)</label><input class="form-control" :value="store.user?.email" disabled></div>
      <div class="mb-2"><label class="form-label">Contact Number</label><input class="form-control" v-model="contact_number"></div>
      <div class="mb-3"><label class="form-label">New Password (optional)</label><input type="password" class="form-control" v-model="password"></div>
      <div v-if="message" class="alert alert-success py-2">{{ message }}</div>
      <button class="btn btn-primary" @click="save">Save Changes</button>
    </div>
  </div>
  `,
  setup() {
    return { store };
  },
};
