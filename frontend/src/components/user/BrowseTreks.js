const BrowseTreks = {
  data() {
    return { treks: [], q: "", difficulty: "", location: "", message: "" };
  },
  async mounted() {
    await this.load();
  },
  methods: {
    async load() {
      const res = await api.get("/user/treks", {
        params: { q: this.q, difficulty: this.difficulty || undefined, location: this.location || undefined },
      });
      this.treks = res.data;
    },
    async book(trek) {
      this.message = "";
      try {
        await api.post(`/user/treks/${trek.id}/book`);
        this.message = `Booked "${trek.name}" successfully!`;
        await this.load();
      } catch (err) {
        this.message = (err.response && err.response.data && err.response.data.error) || "Booking failed";
      }
    },
  },
  template: `
  <div>
    <h4 class="mb-3"><i class="bi bi-compass me-2"></i>Available Treks</h4>
    <div class="d-flex gap-2 mb-3">
      <input class="form-control" placeholder="Search treks..." v-model="q" @keyup.enter="load">
      <select class="form-select" v-model="difficulty" @change="load" style="max-width:180px">
        <option value="">Difficulty: All</option>
        <option>Easy</option><option>Moderate</option><option>Hard</option>
      </select>
      <input class="form-control" placeholder="Location" v-model="location" @keyup.enter="load" style="max-width:200px">
    </div>

    <div v-if="message" class="alert alert-info py-2">{{ message }}</div>

    <div class="row g-3">
      <div class="col-md-4" v-for="t in treks" :key="t.id">
        <div class="card trek-card h-100">
          <div class="card-body">
            <h5 class="card-title">{{ t.name }}</h5>
            <p class="text-muted small mb-1">{{ t.location }}</p>
            <p class="mb-1"><span class="badge bg-secondary">{{ t.difficulty }}</span> · {{ t.duration_days }} Days</p>
            <p class="mb-2 small">Slots Left: {{ t.slots_available }}</p>
            <button class="btn btn-sm w-100" :class="t.slots_available > 0 ? 'btn-primary' : 'btn-outline-secondary'"
                    :disabled="t.slots_available <= 0" @click="book(t)">
              {{ t.slots_available > 0 ? 'Book Now' : 'Not Available' }}
            </button>
          </div>
        </div>
      </div>
      <div class="col-12" v-if="!treks.length">
        <p class="text-muted text-center py-4">No treks match your filters right now.</p>
      </div>
    </div>
  </div>
  `,
};
