const ManageUsers = {
  data() {
    return { users: [], search: "" };
  },
  async mounted() {
    await this.load();
  },
  methods: {
    async load() {
      const res = await api.get("/admin/users", { params: { q: this.search } });
      this.users = res.data;
    },
    async toggleBlock(user) {
      await api.put(`/admin/users/${user.id}/toggle-block`);
      await this.load();
    },
  },
  template: `
  <div>
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h4 class="mb-0"><i class="bi bi-people me-2"></i>Users (Trekkers)</h4>
      <input class="form-control" style="max-width:280px" placeholder="Search users..." v-model="search" @keyup.enter="load">
    </div>

    <div class="card">
      <table class="table mb-0 align-middle">
        <thead><tr><th>ID</th><th>Name</th><th>Email</th><th>Contact</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>
          <tr v-for="u in users" :key="u.id">
            <td>{{ u.id }}</td><td>{{ u.full_name }}</td><td>{{ u.email }}</td><td>{{ u.contact_number }}</td>
            <td><span class="badge" :class="u.is_active ? 'bg-success' : 'bg-danger'">{{ u.is_active ? 'Active' : 'Blacklisted' }}</span></td>
            <td>
              <button class="btn btn-sm" :class="u.is_active ? 'btn-outline-danger' : 'btn-outline-success'" @click="toggleBlock(u)">
                {{ u.is_active ? 'Blacklist' : 'Whitelist' }}
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <div class="alert alert-secondary small mt-3">Blacklisted staff cannot login or access booked treks.</div>
  </div>
  `,
};
