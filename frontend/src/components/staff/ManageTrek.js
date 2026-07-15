const ManageTrek = {
  data() {
    return { trek: null, participants: [] };
  },
  async mounted() {
    await this.load();
  },
  methods: {
    async load() {
      const trekId = this.$route.params.id;
      const dash = await api.get("/staff/dashboard");
      this.trek = dash.data.treks.find((t) => String(t.id) === String(trekId));
      const res = await api.get(`/staff/treks/${trekId}/participants`);
      this.participants = res.data;
    },
    async updateTrek() {
      await api.put(`/staff/treks/${this.trek.id}`, {
        total_slots: this.trek.total_slots,
        status: this.trek.status,
      });
      await this.load();
    },
    async markCompleted() {
      if (!confirm("Mark this trek as completed? This cannot be undone.")) return;
      await api.put(`/staff/treks/${this.trek.id}/complete`);
      await this.load();
    },
  },
  template: `
  <div v-if="trek">
    <button class="btn btn-link px-0 mb-2" @click="$router.push('/staff/dashboard')"><i class="bi bi-arrow-left me-1"></i>Back to My Treks</button>
    <div class="row g-4">
      <div class="col-md-5">
        <div class="card p-3">
          <h5>Trek Details</h5>
          <p class="mb-1"><b>{{ trek.name }}</b> — {{ trek.location }}</p>
          <p class="mb-1 text-muted small">Difficulty: {{ trek.difficulty }} · Duration: {{ trek.duration_days }} days</p>
          <p class="mb-1 text-muted small">{{ trek.start_date }} → {{ trek.end_date }}</p>

          <div class="mb-2 mt-3">
            <label class="form-label">Available Slots (total)</label>
            <input type="number" class="form-control" v-model.number="trek.total_slots">
          </div>
          <div class="mb-3">
            <label class="form-label">Status</label>
            <select class="form-select" v-model="trek.status">
              <option>Approved</option><option>Open</option><option>Closed</option>
            </select>
          </div>
          <button class="btn btn-primary mb-2" @click="updateTrek">Update Trek</button>
          <button class="btn btn-success" @click="markCompleted" :disabled="trek.status==='Completed'">Mark as Completed</button>
        </div>
      </div>
      <div class="col-md-7">
        <div class="card">
          <div class="card-header">Participants ({{ participants.length }})</div>
          <table class="table mb-0">
            <thead><tr><th>Name</th><th>Contact</th><th>Booking Date</th><th>Status</th></tr></thead>
            <tbody>
              <tr v-for="p in participants" :key="p.id">
                <td>{{ p.user_name }}</td><td>{{ p.user_contact }}</td>
                <td>{{ p.booking_date?.slice(0,10) }}</td>
                <td><span class="badge bg-secondary">{{ p.status }}</span></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
  `,
};
