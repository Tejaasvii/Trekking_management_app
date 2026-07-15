const TrekHistory = {
  data() {
    return { bookings: [], exportMessage: "", exporting: false };
  },
  async mounted() {
    await this.load();
  },
  methods: {
    async load() {
      const res = await api.get("/user/history");
      this.bookings = res.data;
    },
    async cancel(b) {
      if (!confirm(`Cancel booking for "${b.trek_name}"?`)) return;
      await api.put(`/user/bookings/${b.id}/cancel`);
      await this.load();
    },
    async exportHistory() {
      this.exporting = true;
      this.exportMessage = "";
      try {
        const res = await api.post("/user/export-history");
        this.exportMessage = "Export started — you'll be alerted here once it's ready.";
        this.pollExport(res.data.task_id);
      } catch (err) {
        this.exportMessage = "Failed to start export";
        this.exporting = false;
      }
    },
    pollExport(taskId) {
      const interval = setInterval(async () => {
        const res = await api.get(`/user/export-history/${taskId}`);
        if (res.data.state === "SUCCESS") {
          clearInterval(interval);
          this.exporting = false;
          this.exportMessage = `Export ready: ${res.data.result.filename} (${res.data.result.rows} rows) — check backend/instance/exports/`;
        } else if (res.data.state === "FAILURE") {
          clearInterval(interval);
          this.exporting = false;
          this.exportMessage = "Export failed.";
        }
      }, 2000);
    },
  },
  template: `
  <div>
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h4 class="mb-0"><i class="bi bi-clock-history me-2"></i>Trekking History</h4>
      <button class="btn btn-outline-primary" @click="exportHistory" :disabled="exporting">
        <i class="bi" :class="exporting ? 'bi-hourglass-split' : 'bi-download'"></i>
        {{ exporting ? "Exporting..." : "Export as CSV" }}
      </button>
    </div>
    <div v-if="exportMessage" class="alert alert-info py-2">{{ exportMessage }}</div>

    <div class="card">
      <table class="table mb-0 align-middle">
        <thead><tr><th>Trek Name</th><th>Location</th><th>Booking Date</th><th>Status</th><th>Action</th></tr></thead>
        <tbody>
          <tr v-for="b in bookings" :key="b.id">
            <td>{{ b.trek_name }}</td><td>{{ b.trek_location }}</td>
            <td>{{ b.booking_date?.slice(0,10) }}</td>
            <td><span class="badge" :class="b.status==='Booked' ? 'bg-success' : (b.status==='Cancelled' ? 'bg-danger' : 'bg-secondary')">{{ b.status }}</span></td>
            <td>
              <button v-if="b.status==='Booked'" class="btn btn-sm btn-outline-danger" @click="cancel(b)">Cancel</button>
            </td>
          </tr>
          <tr v-if="!bookings.length"><td colspan="5" class="text-muted text-center py-3">No history yet.</td></tr>
        </tbody>
      </table>
    </div>
    <div class="alert alert-secondary small mt-3">History shows all completed and cancelled treks.</div>
  </div>
  `,
};
