import { Link } from "@tanstack/react-router";
import { GraduationCap, Heart } from "lucide-react";

const CLASS_LEVELS = ["9", "10", "11"] as const;

export default function Footer() {
  const year = new Date().getFullYear();
  const hostname = encodeURIComponent(window.location.hostname);

  return (
    <footer className="border-t border-border bg-card/50 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-7 h-7 rounded-lg bg-primary/20 border border-primary/40 flex items-center justify-center">
                <GraduationCap className="w-4 h-4 text-primary" />
              </div>
              <span className="font-display font-bold text-lg text-gradient-cyan">
                EduPortal
              </span>
            </div>
            <p className="text-muted-foreground text-sm leading-relaxed">
              Free, high-quality educational content for classes 9th through
              11th. Learn anywhere, anytime.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-display font-semibold text-sm text-foreground mb-3 uppercase tracking-wider">
              Classes
            </h4>
            <ul className="space-y-2">
              {CLASS_LEVELS.map((cls) => (
                <li key={cls}>
                  <Link
                    to="/class/$classLevel"
                    params={{ classLevel: cls }}
                    data-ocid={`footer.class${cls}.link`}
                    className="text-sm text-muted-foreground hover:text-primary transition-colors"
                  >
                    Class {cls}th Standard
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Info */}
          <div>
            <h4 className="font-display font-semibold text-sm text-foreground mb-3 uppercase tracking-wider">
              Platform
            </h4>
            <ul className="space-y-2">
              <li>
                <span className="text-sm text-muted-foreground">
                  Free for all students
                </span>
              </li>
              <li>
                <span className="text-sm text-muted-foreground">
                  Multiple content formats
                </span>
              </li>
              <li>
                <Link
                  to="/admin/login"
                  data-ocid="footer.admin.link"
                  className="text-sm text-muted-foreground hover:text-primary transition-colors"
                >
                  Admin Portal
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-muted-foreground">
            © {year}. Built with{" "}
            <Heart className="w-3 h-3 inline text-destructive" /> using{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${hostname}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              caffeine.ai
            </a>
          </p>
          <p className="text-xs text-muted-foreground">
            Education is a right, not a privilege.
          </p>
        </div>
      </div>
    </footer>
  );
}
