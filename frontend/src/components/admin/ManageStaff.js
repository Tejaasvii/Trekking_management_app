const ManageStaff = {
  data() {
    return {
      staffList: [],
      search: "",
      showModal: false,
      form: this.blankForm(),
      error: "",
    };
  },
  async mounted() {
    await this.load();
  },
  methods: {
    blankForm() {
      return { full_name: "", email: "", contact_number: "", password: "", experience_years: 0, specialization: "" };
    },
    async load() {
      const res = await api.get("/admin/staff", { params: { q: this.search } });
      this.staffList = res.data;
    },
    openCreate() {
      this.form = this.blankForm();
      this.error = "";
      this.showModal = true;
    },
    async save() {
      this.error = "";
      try {
        await api.post("/admin/staff", this.form);
        this.showModal = false;
        await this.load();
      } catch (err) {
        this.error = (err.response && err.response.data && err.response.data.error) || "Failed to create staff";
      }
    },
    async toggleBlock(staff) {
      await api.put(`/admin/users/${staff.id}/toggle-block`);
      await this.load();
    },
  },
  template: `
  <div>
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h4 class="mb-0"><i class="bi bi-person-badge me-2"></i>Trekking Staff</h4>
      <div class="d-flex gap-2">
        <input class="form-control" placeholder="Search staff..." v-model="search" @keyup.enter="load">
        <button class="btn btn-primary" @click="openCreate"><i class="bi bi-plus-lg me-1"></i>Create New Staff</button>
      </div>
    </div>

    <div class="card">
      <table class="table mb-0 align-middle">
        <thead><tr><th>ID</th><th>Name</th><th>Email</th><th>Contact</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>
          <tr v-for="s in staffList" :key="s.id">
            <td>{{ s.id }}</td><td>{{ s.full_name }}</td><td>{{ s.email }}</td><td>{{ s.contact_number }}</td>
            <td><span class="badge" :class="s.is_active ? 'bg-success' : 'bg-danger'">{{ s.is_active ? 'Active' : 'Blacklisted' }}</span></td>
            <td>
              <button class="btn btn-sm" :class="s.is_active ? 'btn-outline-danger' : 'btn-outline-success'" @click="toggleBlock(s)">
                {{ s.is_active ? 'Blacklist' : 'Whitelist' }}
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="modal d-block" tabindex="-1" v-if="showModal" style="background:rgba(0,0,0,.5)">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Create New Trekking Staff</h5>
            <button class="btn-close" @click="showModal=false"></button>
          </div>
          <div class="modal-body">
            <div class="mb-2"><label class="form-label">Full Name</label><input class="form-control" v-model="form.full_name"></div>
            <div class="mb-2"><label class="form-label">Email Address</label><input class="form-control" v-model="form.email"></div>
            <div class="mb-2"><label class="form-label">Contact Number</label><input class="form-control" v-model="form.contact_number"></div>
            <div class="mb-2"><label class="form-label">Password</label><input type="password" class="form-control" v-model="form.password"></div>
            <div class="row">
              <div class="col mb-2"><label class="form-label">Experience (years)</label><input type="number" class="form-control" v-model.number="form.experience_years"></div>
              <div class="col mb-2"><label class="form-label">Specialization</label><input class="form-control" v-model="form.specialization" placeholder="e.g. High Altitude Trek"></div>
            </div>
            <div v-if="error" class="alert alert-danger py-2">{{ error }}</div>
            <div class="alert alert-info py-2 small mb-0">The staff will receive email with login credentials.</div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" @click="showModal=false">Cancel</button>
            <button class="btn btn-primary" @click="save">Create Staff</button>
          </div>
        </div>
      </div>
    </div>
  </div>
  `,
};
