import { Button } from "@/components/ui/button";
import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import { GraduationCap, LogOut, Menu, Shield, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { useAdminAuth } from "../hooks/useAdminAuth";

const CLASS_LEVELS = ["9", "10", "11"] as const;

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { isAdmin, logout } = useAdminAuth();

  const pathname = location.pathname;
  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(href);

  const handleLogout = () => {
    logout();
    void navigate({ to: "/" });
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 nav-glass">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link
            to="/"
            data-ocid="nav.link"
            className="flex items-center gap-2 group"
          >
            <div className="w-8 h-8 rounded-lg bg-primary/20 border border-primary/40 flex items-center justify-center glow-cyan">
              <GraduationCap className="w-5 h-5 text-primary" />
            </div>
            <span className="font-display font-bold text-xl text-gradient-cyan">
              EduPortal
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1">
            <Link
              to="/"
              data-ocid="nav.home.link"
              className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                pathname === "/"
                  ? "text-primary bg-primary/10"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
              }`}
            >
              Home
            </Link>
            {CLASS_LEVELS.map((cls) => (
              <Link
                key={cls}
                to="/class/$classLevel"
                params={{ classLevel: cls }}
                data-ocid={`nav.class${cls}.link`}
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  isActive(`/class/${cls}`)
                    ? "text-primary bg-primary/10"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                }`}
              >
                Class {cls}
              </Link>
            ))}
            {isAdmin && (
              <Link
                to="/admin"
                data-ocid="nav.admin.link"
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors flex items-center gap-1.5 ${
                  isActive("/admin")
                    ? "text-accent bg-accent/10"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                }`}
              >
                <Shield className="w-3.5 h-3.5" />
                Admin
              </Link>
            )}
          </nav>

          {/* Auth Actions */}
          <div className="hidden md:flex items-center gap-2">
            {isAdmin ? (
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground px-2 py-1 rounded-md bg-primary/10 text-primary font-medium">
                  Admin
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  data-ocid="nav.logout.button"
                  onClick={handleLogout}
                  className="border-border hover:border-destructive/60 hover:text-destructive text-xs gap-1.5"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Logout
                </Button>
              </div>
            ) : (
              <Link to="/admin/login" data-ocid="nav.admin.login.link">
                <Button
                  variant="outline"
                  size="sm"
                  className="border-primary/40 text-primary hover:bg-primary/10 text-xs"
                >
                  <Shield className="w-3.5 h-3.5 mr-1.5" />
                  Admin
                </Button>
              </Link>
            )}
          </div>

          {/* Mobile toggle */}
          <button
            type="button"
            className="md:hidden p-2 rounded-md text-muted-foreground hover:text-foreground"
            onClick={() => setMobileOpen(!mobileOpen)}
            data-ocid="nav.mobile.toggle"
            aria-label="Toggle menu"
          >
            {mobileOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t border-border bg-background/95 backdrop-blur-lg"
          >
            <div className="px-4 py-3 space-y-1">
              <Link
                to="/"
                data-ocid="nav.mobile.home.link"
                className="block px-3 py-2 rounded-md text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted/50"
                onClick={() => setMobileOpen(false)}
              >
                Home
              </Link>
              {CLASS_LEVELS.map((cls) => (
                <Link
                  key={cls}
                  to="/class/$classLevel"
                  params={{ classLevel: cls }}
                  data-ocid={`nav.mobile.class${cls}.link`}
                  className="block px-3 py-2 rounded-md text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted/50"
                  onClick={() => setMobileOpen(false)}
                >
                  Class {cls}
                </Link>
              ))}
              {isAdmin && (
                <Link
                  to="/admin"
                  data-ocid="nav.mobile.admin.link"
                  className="block px-3 py-2 rounded-md text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted/50"
                  onClick={() => setMobileOpen(false)}
                >
                  Admin Dashboard
                </Link>
              )}
              <div className="pt-2 border-t border-border">
                {isAdmin ? (
                  <Button
                    variant="outline"
                    size="sm"
                    data-ocid="nav.mobile.logout.button"
                    onClick={() => {
                      handleLogout();
                      setMobileOpen(false);
                    }}
                    className="w-full text-xs gap-1.5"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Logout
                  </Button>
                ) : (
                  <Link to="/admin/login" onClick={() => setMobileOpen(false)}>
                    <Button
                      variant="outline"
                      size="sm"
                      data-ocid="nav.mobile.admin.login.link"
                      className="w-full text-xs border-primary/40 text-primary"
                    >
                      Admin Login
                    </Button>
                  </Link>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
