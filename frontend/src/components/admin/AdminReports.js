const AdminReports = {
  data() {
    return {
      stats: { treks_by_status: {}, popular_treks: [] },
      charts: [],
    };
  },
  async mounted() {
    const res = await api.get("/admin/reports/stats");
    this.stats = res.data;
    this.$nextTick(() => this.renderCharts());
  },
  beforeUnmount() {
    this.charts.forEach((c) => c.destroy());
  },
  methods: {
    renderCharts() {
      const statusCtx = this.$refs.statusChart.getContext("2d");
      const statusLabels = Object.keys(this.stats.treks_by_status);
      const statusData = Object.values(this.stats.treks_by_status);
      const statusColors = ["#8A94A6", "#2C93C9", "#1C9A6C", "#C98A2E", "#4A5063"];

      this.charts.push(new Chart(statusCtx, {
        type: "doughnut",
        data: {
          labels: statusLabels,
          datasets: [{ data: statusData, backgroundColor: statusColors, borderWidth: 0 }],
        },
        options: {
          plugins: { legend: { position: "bottom", labels: { boxWidth: 12, font: { family: "Inter" } } } },
        },
      }));

      const popCtx = this.$refs.popularChart.getContext("2d");
      this.charts.push(new Chart(popCtx, {
        type: "bar",
        data: {
          labels: this.stats.popular_treks.map((t) => t.name),
          datasets: [{ label: "Bookings", data: this.stats.popular_treks.map((t) => t.bookings), backgroundColor: "#2A5FE0", borderRadius: 6 }],
        },
        options: {
          plugins: { legend: { display: false } },
          scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } },
        },
      }));
    },
  },
  template: `
  <div>
    <h4 class="mb-3">Reports & Statistics</h4>
    <div class="row g-3">
      <div class="col-md-5">
        <div class="card p-3 h-100">
          <div class="fw-bold mb-2"><i class="bi bi-pie-chart me-1"></i>Treks by Status</div>
          <canvas ref="statusChart" height="220"></canvas>
        </div>
      </div>
      <div class="col-md-7">
        <div class="card p-3 h-100">
          <div class="fw-bold mb-2"><i class="bi bi-bar-chart me-1"></i>Most Popular Treks</div>
          <canvas ref="popularChart" height="220"></canvas>
          <p class="text-muted small mt-2 mb-0" v-if="!stats.popular_treks.length">No bookings yet — this chart fills in once trekkers start booking.</p>
        </div>
      </div>
    </div>
  </div>
  `,
};
