import { useEffect, useState } from "react";
import { NavLink, Link } from "react-router-dom";
import { Menu, Search, X } from "lucide-react";
import styles from "./Navbar.module.css";

function Navbar({ onSearch }) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 24);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      onSearch?.(searchValue.trim());
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [searchValue, onSearch]);

  return (
    <header className={`${styles.navbar} ${isScrolled ? styles.scrolled : styles.transparent}`}>
      <div className={styles.inner}>
        <div className={styles.left}>
          <Link to="/" className={styles.logo}>
            Movie Times
          </Link>

          <nav className={`${styles.links} ${isMobileMenuOpen ? styles.linksOpen : ""}`}>
            <NavLink
              to="/"
              end
              className={({ isActive }) => `${styles.link} ${isActive ? styles.active : ""}`}
              onClick={() => setIsMobileMenuOpen(false)}
            >
              Home
            </NavLink>
            <NavLink
              to="/movies"
              className={({ isActive }) => `${styles.link} ${isActive ? styles.active : ""}`}
              onClick={() => setIsMobileMenuOpen(false)}
            >
              Movies
            </NavLink>
            <NavLink
              to="/tv-shows"
              className={({ isActive }) => `${styles.link} ${isActive ? styles.active : ""}`}
              onClick={() => setIsMobileMenuOpen(false)}
            >
              TV Shows
            </NavLink>
            <NavLink
              to="/favorites"
              className={({ isActive }) => `${styles.link} ${isActive ? styles.active : ""}`}
              onClick={() => setIsMobileMenuOpen(false)}
            >
              Favorites
            </NavLink>
          </nav>
        </div>

        <div className={styles.right}>
          <button
            type="button"
            className={styles.iconButton}
            onClick={() => {
              setIsSearchOpen((prev) => {
                const next = !prev;
                if (!next) setSearchValue("");
                return next;
              });
            }}
            aria-label="Toggle search"
          >
            <Search size={16} />
          </button>
          <input
            className={`${styles.search} ${isSearchOpen ? styles.searchOpen : ""}`}
            type="text"
            value={searchValue}
            onChange={(event) => setSearchValue(event.target.value)}
            placeholder="Search..."
            aria-label="Search movies"
          />
          <Link to="/login" className={styles.loginBtn}>
            Sign In
          </Link>

          <button
            type="button"
            className={`${styles.iconButton} ${styles.hamburger}`}
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle menu"
          >
            {isMobileMenuOpen ? <X size={16} /> : <Menu size={16} />}
          </button>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
