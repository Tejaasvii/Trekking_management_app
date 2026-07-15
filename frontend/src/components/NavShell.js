const ROLE_ICONS = {
  admin: "bi-shield-lock",
  staff: "bi-person-badge",
  trekker: "bi-backpack2",
};

const LINK_ICONS = {
  Dashboard: "bi-speedometer2",
  Treks: "bi-signpost-split",
  "Trekking Staff": "bi-person-badge",
  "Users (Trekkers)": "bi-people",
  Bookings: "bi-journal-check",
  Reports: "bi-bar-chart-line",
  "Browse Treks": "bi-compass",
  History: "bi-clock-history",
  Profile: "bi-person-circle",
};

const NavShell = {
  props: ["links"],
  setup() {
    return { store };
  },
  data() {
    return { ROLE_ICONS, LINK_ICONS };
  },
  template: `
  <div>
    <nav class="app-navbar d-flex align-items-center justify-content-between">
      <span class="navbar-brand">
        <span class="brand-mark"><i class="bi bi-signpost-split-fill"></i></span>
        Trekking Management Application
      </span>
      <div class="d-flex align-items-center gap-3">
        <span class="small text-muted d-none d-sm-inline">
          <i class="bi" :class="ROLE_ICONS[store.role()]"></i>
          {{ store.user?.full_name }} · {{ store.user?.role }}
        </span>
        <button class="btn btn-outline-danger btn-sm" @click="logout">
          <i class="bi bi-box-arrow-right me-1"></i>Logout
        </button>
      </div>
    </nav>
    <div class="d-flex">
      <div class="sidebar p-3">
        <ul class="nav nav-pills flex-column">
          <li class="nav-item" v-for="l in links" :key="l.to">
            <router-link class="nav-link" :to="l.to" active-class="active">
              <i class="bi" :class="LINK_ICONS[l.label] || 'bi-dot'"></i>{{ l.label }}
            </router-link>
          </li>
        </ul>
      </div>
      <div class="flex-grow-1 p-4">
        <router-view></router-view>
      </div>
    </div>
  </div>
  `,
  methods: {
    logout() {
      store.clearSession();
      this.$router.push("/login");
    },
  },
};
