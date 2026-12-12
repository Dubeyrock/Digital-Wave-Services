"use client";

import Link from "next/link";
import { useState } from "react";
import { BrandLogo } from "./BrandLogo";
import { Icon } from "./Icon";
import { ThemeToggle } from "./ThemeToggle";

type DropdownName = "services" | "packages";

const serviceLinks = [
  ["SEO", "/#seo"],
  ["SMO", "/#smo"],
  ["Google Ads", "/#google-ads"],
  ["Email Marketing", "/#email-marketing"],
];

const packageLinks = [
  ["SEO Packages", "/#seo-packages"],
  ["SMO Packages", "/#smo-packages"],
  ["Google Ads / PPC Packages", "/#ppc-packages"],
  ["Email Marketing Packages", "/#email-packages"],
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<DropdownName | null>(null);

  function closeNavigation() {
    setOpen(false);
    setActiveDropdown(null);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLElement>) {
    if (event.key === "Escape") closeNavigation();
  }

  return (
    <header className="site-header">
      <nav className="nav-shell container" aria-label="Main navigation" onKeyDown={handleKeyDown}>
        <Link className="wordmark" href="/" aria-label="Digital Wave Services home" onClick={closeNavigation}>
          <BrandLogo priority />
        </Link>
        <div className={`nav-links${open ? " nav-links-open" : ""}`}>
          <a className="nav-link" href="#top" onClick={closeNavigation}>Home</a>
          <a className="nav-link" href="#about" onClick={closeNavigation}>About</a>
          <div className={`nav-item${activeDropdown === "services" ? " nav-item-open" : ""}`}>
            <button
              className="nav-trigger"
              type="button"
              aria-haspopup="true"
              aria-expanded={activeDropdown === "services"}
              aria-controls="services-menu"
              onClick={() => setActiveDropdown(activeDropdown === "services" ? null : "services")}
            >
              Services <span className="nav-chevron" aria-hidden="true" />
            </button>
            <div className="nav-dropdown" id="services-menu">
              <span className="nav-dropdown-label">OUR SERVICES</span>
              {serviceLinks.map(([label, href]) => (
                <a key={href} href={href} onClick={closeNavigation}>{label}</a>
              ))}
            </div>
          </div>
          <div className={`nav-item${activeDropdown === "packages" ? " nav-item-open" : ""}`}>
            <button
              className="nav-trigger"
              type="button"
              aria-haspopup="true"
              aria-expanded={activeDropdown === "packages"}
              aria-controls="packages-menu"
              onClick={() => setActiveDropdown(activeDropdown === "packages" ? null : "packages")}
            >
              Packages <span className="nav-chevron" aria-hidden="true" />
            </button>
            <div className="nav-dropdown nav-dropdown-packages" id="packages-menu">
              <span className="nav-dropdown-label">GROWTH PACKAGES</span>
              {packageLinks.map(([label, href]) => (
                <a key={href} href={href} onClick={closeNavigation}>{label}</a>
              ))}
            </div>
          </div>
          <a className="nav-link" href="#contact" onClick={closeNavigation}>Contact</a>
        </div>
        <Link className="button button-dark nav-cta" href="#contact">
          Get a quote <Icon name="arrowUpRight" size={16} />
        </Link>
        <ThemeToggle />
        <button
          className="menu-toggle"
          type="button"
          aria-label={open ? "Close navigation" : "Open navigation"}
          aria-expanded={open}
          onClick={() => {
            setOpen(!open);
            setActiveDropdown(null);
          }}
        >
          <Icon name="menu" />
        </button>
      </nav>
    </header>
  );
}
