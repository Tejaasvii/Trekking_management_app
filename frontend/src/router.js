const routes = [
  { path: "/", redirect: "/login" },
  { path: "/login", component: LoginPage },
  { path: "/register", component: RegisterPage },

  {
    path: "/admin",
    component: NavShell,
    props: {
      links: [
        { to: "/admin/dashboard", label: "Dashboard" },
        { to: "/admin/treks", label: "Treks" },
        { to: "/admin/staff", label: "Trekking Staff" },
        { to: "/admin/users", label: "Users (Trekkers)" },
        { to: "/admin/bookings", label: "Bookings" },
        { to: "/admin/reports", label: "Reports" },
      ],
    },
    meta: { role: "admin" },
    children: [
      { path: "dashboard", component: AdminDashboard },
      { path: "treks", component: ManageTreks },
      { path: "staff", component: ManageStaff },
      { path: "users", component: ManageUsers },
      { path: "bookings", component: AdminBookings },
      { path: "reports", component: AdminReports },
    ],
  },

  {
    path: "/staff",
    component: NavShell,
    props: {
      links: [
        { to: "/staff/dashboard", label: "Dashboard" },
      ],
    },
    meta: { role: "staff" },
    children: [
      { path: "dashboard", component: StaffDashboard },
      { path: "treks/:id", component: ManageTrek },
    ],
  },

  {
    path: "/trekker",
    component: NavShell,
    props: {
      links: [
        { to: "/trekker/dashboard", label: "Dashboard" },
        { to: "/trekker/browse", label: "Browse Treks" },
        { to: "/trekker/history", label: "History" },
        { to: "/trekker/profile", label: "Profile" },
      ],
    },
    meta: { role: "trekker" },
    children: [
      { path: "dashboard", component: UserDashboard },
      { path: "browse", component: BrowseTreks },
      { path: "history", component: TrekHistory },
      { path: "profile", component: Profile },
    ],
  },
];

const router = VueRouter.createRouter({
  history: VueRouter.createWebHashHistory(),
  routes,
});

router.beforeEach((to, from, next) => {
  const publicPaths = ["/login", "/register"];
  if (publicPaths.includes(to.path)) return next();

  if (!store.isLoggedIn()) return next("/login");

  const requiredRole = to.matched.find((r) => r.meta && r.meta.role)?.meta.role;
  if (requiredRole && store.role() !== requiredRole) {
    return next(`/${store.role()}/dashboard`);
  }
  next();
});
