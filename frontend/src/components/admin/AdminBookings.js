const AdminBookings = {
  data() {
    return { bookings: [], search: "" };
  },
  async mounted() {
    const res = await api.get("/admin/bookings");
    this.bookings = res.data;
  },
  computed: {
    filtered() {
      if (!this.search.trim()) return this.bookings;
      const q = this.search.toLowerCase();
      return this.bookings.filter(
        (b) =>
          (b.trek_name || "").toLowerCase().includes(q) ||
          String(b.user_id).includes(q) ||
          (b.status || "").toLowerCase().includes(q)
      );
    },
  },
  methods: {
    statusClass(status) {
      return { Booked: "bg-success", Cancelled: "bg-danger", Completed: "bg-secondary" }[status] || "bg-secondary";
    },
  },
  template: `
  <div>
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h4 class="mb-0"><i class="bi bi-journal-check me-2"></i>All Bookings</h4>
      <input class="form-control" style="max-width:280px" placeholder="Search by trek, user ID, status..." v-model="search">
    </div>
    <div class="card">
      <table class="table mb-0 align-middle">
        <thead><tr><th>Booking ID</th><th>User ID</th><th>Trek</th><th>Location</th><th>Booking Date</th><th>Status</th><th>Payment</th></tr></thead>
        <tbody>
          <tr v-for="b in filtered" :key="b.id">
            <td>{{ b.id }}</td>
            <td>{{ b.user_id }}</td>
            <td>{{ b.trek_name }}</td>
            <td>{{ b.trek_location }}</td>
            <td>{{ b.booking_date?.slice(0,10) }}</td>
            <td><span class="badge" :class="statusClass(b.status)">{{ b.status }}</span></td>
            <td>{{ b.payment_status }}</td>
          </tr>
          <tr v-if="!filtered.length"><td colspan="7" class="text-center text-muted py-4">No bookings found.</td></tr>
        </tbody>
      </table>
    </div>
  </div>
  `,
};
