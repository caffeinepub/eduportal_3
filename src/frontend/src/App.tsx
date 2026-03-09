import { Toaster } from "@/components/ui/sonner";
import {
  Outlet,
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import Footer from "./components/Footer";
import Navbar from "./components/Navbar";
import AdminDashboard from "./pages/AdminDashboard";
import AdminLoginPage from "./pages/AdminLoginPage";
import ClassPage from "./pages/ClassPage";
import HomePage from "./pages/HomePage";
import SubjectPage from "./pages/SubjectPage";

// Root layout
const rootRoute = createRootRoute({
  component: () => (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Navbar />
      <Outlet />
      <Footer />
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: "oklch(0.155 0.022 265)",
            border: "1px solid oklch(0.28 0.03 265)",
            color: "oklch(0.96 0.006 265)",
          },
        }}
      />
    </div>
  ),
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: HomePage,
});

const classRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/class/$classLevel",
  component: ClassPage,
});

const subjectRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/subject/$subjectId",
  component: SubjectPage,
});

const adminLoginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/admin/login",
  component: AdminLoginPage,
});

const adminRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/admin",
  component: AdminDashboard,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  classRoute,
  subjectRoute,
  adminLoginRoute,
  adminRoute,
]);

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return <RouterProvider router={router} />;
}
