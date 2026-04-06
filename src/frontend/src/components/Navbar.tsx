import { Button } from "@/components/ui/button";
import { Link, useLocation } from "@tanstack/react-router";
import { Menu, Settings, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useIsCallerAdmin } from "../hooks/useQueries";

const navLinks = [
  { label: "HOME", path: "/" },
  { label: "GALLERY", path: "/gallery" },
  { label: "COMMISSION", path: "/commission" },
  { label: "ABOUT", path: "/about" },
  { label: "CONTACT", path: "/contact" },
];

export function Navbar() {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { login, clear, identity, isLoggingIn } = useInternetIdentity();
  const { data: isAdmin } = useIsCallerAdmin();
  const isLoggedIn = !!identity;

  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b border-gold/20 bg-near-black/95 backdrop-blur-sm">
      <div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between">
        {/* Brand */}
        <Link
          to="/"
          className="font-serif text-xl font-bold text-gold tracking-widest"
          data-ocid="nav.link"
        >
          ArtExpress
        </Link>

        {/* Desktop Nav */}
        <nav
          className="hidden md:flex items-center gap-8"
          aria-label="Main navigation"
        >
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={`font-sans text-xs font-medium tracking-[0.2em] uppercase transition-colors hover:text-gold ${
                location.pathname === link.path
                  ? "text-gold"
                  : "text-muted-foreground"
              }`}
              data-ocid="nav.link"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Right Actions */}
        <div className="hidden md:flex items-center gap-3">
          {isLoggedIn ? (
            <button
              type="button"
              onClick={clear}
              className="text-xs text-muted-foreground hover:text-foreground tracking-wide transition-colors font-sans"
              data-ocid="nav.link"
            >
              Log Out
            </button>
          ) : (
            <button
              type="button"
              onClick={login}
              disabled={isLoggingIn}
              className="text-xs text-muted-foreground hover:text-gold tracking-wide transition-colors font-sans"
              data-ocid="nav.link"
            >
              {isLoggingIn ? "Connecting..." : "Log In"}
            </button>
          )}
          <Link to="/commission">
            <Button
              size="sm"
              className="bg-gold text-near-black hover:bg-gold-bright font-sans text-xs tracking-wider font-semibold px-4"
              data-ocid="nav.primary_button"
            >
              Request Access
            </Button>
          </Link>
          {isAdmin && (
            <Link to="/admin">
              <Button
                size="sm"
                variant="outline"
                className="border-gold/40 text-gold hover:bg-gold/10 font-sans text-xs tracking-wider"
                data-ocid="nav.link"
              >
                <Settings className="w-3 h-3 mr-1" />
                Admin
              </Button>
            </Link>
          )}
        </div>

        {/* Mobile Toggle */}
        <button
          type="button"
          className="md:hidden text-foreground hover:text-gold"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle menu"
          data-ocid="nav.toggle"
        >
          {mobileOpen ? (
            <X className="w-5 h-5" />
          ) : (
            <Menu className="w-5 h-5" />
          )}
        </button>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t border-gold/20 bg-near-black"
          >
            <div className="px-6 py-4 flex flex-col gap-4">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setMobileOpen(false)}
                  className={`text-xs font-medium tracking-[0.2em] uppercase transition-colors ${
                    location.pathname === link.path
                      ? "text-gold"
                      : "text-muted-foreground"
                  }`}
                  data-ocid="nav.link"
                >
                  {link.label}
                </Link>
              ))}
              <div className="flex items-center gap-3 pt-2 border-t border-gold/10">
                {isLoggedIn ? (
                  <button
                    type="button"
                    onClick={() => {
                      clear();
                      setMobileOpen(false);
                    }}
                    className="text-xs text-muted-foreground"
                    data-ocid="nav.link"
                  >
                    Log Out
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      login();
                      setMobileOpen(false);
                    }}
                    className="text-xs text-muted-foreground hover:text-gold"
                    data-ocid="nav.link"
                  >
                    Log In
                  </button>
                )}
                {isAdmin && (
                  <Link
                    to="/admin"
                    onClick={() => setMobileOpen(false)}
                    data-ocid="nav.link"
                  >
                    <Button
                      size="sm"
                      variant="outline"
                      className="border-gold/40 text-gold text-xs"
                    >
                      Admin Panel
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
