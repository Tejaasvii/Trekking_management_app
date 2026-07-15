const StaffDashboard = {
  data() {
    return { data: { assigned_treks_count: 0, total_participants: 0, ongoing_treks: 0, treks: [] } };
  },
  async mounted() {
    const res = await api.get("/staff/dashboard");
    this.data = res.data;
  },
  template: `
  <div>
    <h4 class="mb-3"><i class="bi bi-speedometer2 me-2"></i>My Dashboard</h4>
    <div class="row g-3 mb-4">
      <div class="col-md-4">
        <div class="card stat-card p-3">
          <div class="text-muted small"><i class="bi bi-signpost-split me-1"></i>Assigned Treks</div>
          <div class="fs-3 fw-bold">{{ data.assigned_treks_count }}</div>
        </div>
      </div>
      <div class="col-md-4">
        <div class="card stat-card p-3">
          <div class="text-muted small"><i class="bi bi-people me-1"></i>Total Participants</div>
          <div class="fs-3 fw-bold">{{ data.total_participants }}</div>
        </div>
      </div>
      <div class="col-md-4">
        <div class="card stat-card p-3">
          <div class="text-muted small"><i class="bi bi-compass me-1"></i>Ongoing Treks</div>
          <div class="fs-3 fw-bold">{{ data.ongoing_treks }}</div>
        </div>
      </div>
    </div>

    <div class="card">
      <div class="card-header"><i class="bi bi-signpost-split me-1"></i>My Assigned Treks</div>
      <table class="table mb-0 align-middle">
        <thead><tr><th>Trek Name</th><th>Dates</th><th>Participants</th><th>Status</th><th>Action</th></tr></thead>
        <tbody>
          <tr v-for="t in data.treks" :key="t.id">
            <td>{{ t.name }}</td>
            <td>{{ t.start_date }} - {{ t.end_date }}</td>
            <td>{{ t.slots_booked }} / {{ t.total_slots }}</td>
            <td><span class="badge bg-info">{{ t.status }}</span></td>
            <td><router-link class="btn btn-sm btn-primary" :to="'/staff/treks/' + t.id">Manage</router-link></td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
  `,
};
