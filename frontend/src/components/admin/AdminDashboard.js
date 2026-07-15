const AdminDashboard = {
  data() {
    return {
      stats: { total_treks: 0, total_users: 0, total_staff: 0, total_bookings: 0, recent_bookings: [] },
    };
  },
  async mounted() {
    const res = await api.get("/admin/dashboard");
    this.stats = res.data;
  },
  template: `
  <div>
    <h4 class="mb-3"><i class="bi bi-speedometer2 me-2"></i>Dashboard</h4>
    <div class="row g-3 mb-4">
      <div class="col-md-3">
        <div class="card stat-card p-3">
          <div class="text-muted small"><i class="bi bi-signpost-split me-1"></i>Total Treks</div>
          <div class="fs-3 fw-bold">{{ stats.total_treks }}</div>
        </div>
      </div>
      <div class="col-md-3">
        <div class="card stat-card p-3">
          <div class="text-muted small"><i class="bi bi-people me-1"></i>Total Users (Trekkers)</div>
          <div class="fs-3 fw-bold">{{ stats.total_users }}</div>
        </div>
      </div>
      <div class="col-md-3">
        <div class="card stat-card p-3">
          <div class="text-muted small"><i class="bi bi-person-badge me-1"></i>Total Trek Staff</div>
          <div class="fs-3 fw-bold">{{ stats.total_staff }}</div>
        </div>
      </div>
      <div class="col-md-3">
        <div class="card stat-card p-3">
          <div class="text-muted small"><i class="bi bi-journal-check me-1"></i>Total Bookings</div>
          <div class="fs-3 fw-bold">{{ stats.total_bookings }}</div>
        </div>
      </div>
    </div>

    <div class="card">
      <div class="card-header d-flex justify-content-between align-items-center">
        <span><i class="bi bi-clock-history me-1"></i>Recent Bookings</span>
        <router-link to="/admin/bookings" class="small">View All Bookings <i class="bi bi-arrow-right"></i></router-link>
      </div>
      <div class="card-body p-0">
        <table class="table mb-0">
          <thead><tr><th>Booking ID</th><th>User ID</th><th>Trek</th><th>Booking Date</th><th>Status</th></tr></thead>
          <tbody>
            <tr v-for="b in stats.recent_bookings" :key="b.id">
              <td>{{ b.id }}</td><td>{{ b.user_id }}</td><td>{{ b.trek_name }}</td>
              <td>{{ b.booking_date?.slice(0,10) }}</td>
              <td><span class="badge" :class="b.status==='Booked' ? 'bg-success' : (b.status==='Cancelled' ? 'bg-danger' : 'bg-secondary')">{{ b.status }}</span></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
  `,
};
