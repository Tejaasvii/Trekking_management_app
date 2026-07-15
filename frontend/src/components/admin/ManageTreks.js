const ManageTreks = {
  data() {
    return {
      treks: [],
      staffList: [],
      search: "",
      showModal: false,
      editing: null,
      form: this.blankForm(),
    };
  },
  async mounted() {
    await this.loadTreks();
    const res = await api.get("/admin/staff");
    this.staffList = res.data;
  },
  methods: {
    blankForm() {
      return {
        name: "", location: "", difficulty: "Moderate", duration_days: 5,
        total_slots: 10, status: "Pending", start_date: "", end_date: "",
      };
    },
    async loadTreks() {
      const res = await api.get("/admin/treks", { params: { q: this.search } });
      this.treks = res.data;
    },
    openCreate() {
      this.editing = null;
      this.form = this.blankForm();
      this.showModal = true;
    },
    openEdit(trek) {
      this.editing = trek;
      this.form = { ...trek };
      this.showModal = true;
    },
    async save() {
      if (this.editing) {
        await api.put(`/admin/treks/${this.editing.id}`, this.form);
      } else {
        await api.post("/admin/treks", this.form);
      }
      this.showModal = false;
      await this.loadTreks();
    },
    async remove(trek) {
      if (!confirm(`Delete trek "${trek.name}"?`)) return;
      await api.delete(`/admin/treks/${trek.id}`);
      await this.loadTreks();
    },
    async assignStaff(trek, staffId) {
      if (!staffId) return;
      await api.put(`/admin/treks/${trek.id}/assign-staff`, { staff_id: staffId });
      await this.loadTreks();
    },
    statusClass(status) {
      return {
        Pending: "bg-secondary", Approved: "bg-info", Open: "bg-success",
        Closed: "bg-warning text-dark", Completed: "bg-dark",
      }[status] || "bg-secondary";
    },
  },
  template: `
  <div>
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h4 class="mb-0"><i class="bi bi-signpost-split me-2"></i>Treks</h4>
      <div class="d-flex gap-2">
        <input class="form-control" placeholder="Search treks..." v-model="search" @keyup.enter="loadTreks">
        <button class="btn btn-primary" @click="openCreate"><i class="bi bi-plus-lg me-1"></i>Add New Trek</button>
      </div>
    </div>

    <div class="card">
      <table class="table mb-0 align-middle">
        <thead><tr>
          <th>Trek Name</th><th>Location</th><th>Difficulty</th><th>Slots</th>
          <th>Status</th><th>Assigned Staff</th><th>Actions</th>
        </tr></thead>
        <tbody>
          <tr v-for="t in treks" :key="t.id">
            <td>{{ t.name }}</td>
            <td>{{ t.location }}</td>
            <td>{{ t.difficulty }}</td>
            <td>{{ t.slots_available }} / {{ t.total_slots }}</td>
            <td><span class="badge" :class="statusClass(t.status)">{{ t.status }}</span></td>
            <td>
              <select class="form-select form-select-sm" style="width:160px"
                      :value="t.assigned_staff_id || ''"
                      @change="assignStaff(t, $event.target.value)">
                <option value="" disabled>{{ t.assigned_staff_name || 'Unassigned' }}</option>
                <option v-for="s in staffList" :key="s.id" :value="s.id">{{ s.full_name }}</option>
              </select>
            </td>
            <td>
              <button class="btn btn-sm btn-outline-primary me-1" @click="openEdit(t)"><i class="bi bi-pencil"></i></button>
              <button class="btn btn-sm btn-outline-danger" @click="remove(t)"><i class="bi bi-trash"></i></button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="modal d-block" tabindex="-1" v-if="showModal" style="background:rgba(0,0,0,.5)">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">{{ editing ? 'Edit Trek' : 'Create New Trek' }}</h5>
            <button class="btn-close" @click="showModal=false"></button>
          </div>
          <div class="modal-body">
            <div class="mb-2"><label class="form-label">Name</label><input class="form-control" v-model="form.name"></div>
            <div class="mb-2"><label class="form-label">Location</label><input class="form-control" v-model="form.location"></div>
            <div class="row">
              <div class="col mb-2">
                <label class="form-label">Difficulty</label>
                <select class="form-select" v-model="form.difficulty">
                  <option>Easy</option><option>Moderate</option><option>Hard</option>
                </select>
              </div>
              <div class="col mb-2"><label class="form-label">Duration (days)</label><input type="number" class="form-control" v-model.number="form.duration_days"></div>
            </div>
            <div class="row">
              <div class="col mb-2"><label class="form-label">Total Slots</label><input type="number" class="form-control" v-model.number="form.total_slots"></div>
              <div class="col mb-2">
                <label class="form-label">Status</label>
                <select class="form-select" v-model="form.status">
                  <option>Pending</option><option>Approved</option><option>Open</option><option>Closed</option><option>Completed</option>
                </select>
              </div>
            </div>
            <div class="row">
              <div class="col mb-2"><label class="form-label">Start Date</label><input type="date" class="form-control" v-model="form.start_date"></div>
              <div class="col mb-2"><label class="form-label">End Date</label><input type="date" class="form-control" v-model="form.end_date"></div>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" @click="showModal=false">Cancel</button>
            <button class="btn btn-primary" @click="save">Save</button>
          </div>
        </div>
      </div>
    </div>
  </div>
  `,
};
