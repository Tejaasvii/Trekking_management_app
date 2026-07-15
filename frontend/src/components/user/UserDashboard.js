const UserDashboard = {
  data() {
    return { data: { available_treks_count: 0, my_bookings: [] } };
  },
  async mounted() {
    const res = await api.get("/user/dashboard");
    this.data = res.data;
  },
  template: `
  <div>
    <h4 class="mb-1"><i class="bi bi-emoji-sunglasses me-2"></i>Welcome, {{ store.user?.full_name }}</h4>
    <p class="text-muted mb-4">{{ data.available_treks_count }} treks currently open for booking</p>

    <div class="card mb-4">
      <div class="card-header d-flex justify-content-between">
        <span><i class="bi bi-journal-check me-1"></i>My Bookings</span>
        <router-link to="/trekker/history" class="small">View All Bookings <i class="bi bi-arrow-right"></i></router-link>
      </div>
      <table class="table mb-0">
        <thead><tr><th>Trek Name</th><th>Booking Date</th><th>Status</th></tr></thead>
        <tbody>
          <tr v-for="b in data.my_bookings" :key="b.id">
            <td>{{ b.trek_name }}</td>
            <td>{{ b.booking_date?.slice(0,10) }}</td>
            <td><span class="badge" :class="b.status==='Booked' ? 'bg-success' : (b.status==='Cancelled' ? 'bg-danger' : 'bg-secondary')">{{ b.status }}</span></td>
          </tr>
          <tr v-if="!data.my_bookings.length"><td colspan="3" class="text-muted text-center py-3">No bookings yet — browse treks to get started.</td></tr>
        </tbody>
      </table>
    </div>

    <router-link to="/trekker/browse" class="btn btn-primary"><i class="bi bi-compass me-1"></i>Browse Treks</router-link>
  </div>
  `,
  setup() {
    return { store };
  },
};
