import type { ReactNode } from "react";
import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";
import { ThemeToggle } from "@/components/ThemeToggle";

type PolicyPageProps = {
  title: string;
  summary: string;
  children: ReactNode;
};

export function PolicyPage({ title, summary, children }: PolicyPageProps) {
  return (
    <div className="policy-page">
      <header className="pay-header policy-header container">
        <Link className="wordmark" href="/">
          <BrandLogo />
        </Link>
        <div className="pay-header-actions">
          <ThemeToggle />
          <Link className="back-link" href="/#top">Back to website</Link>
        </div>
      </header>
      <main className="policy-main container">
        <article className="policy-document">
          <header className="policy-heading">
            <span className="eyebrow">DIGITAL WAVE SERVICES / POLICIES</span>
            <h1>{title}</h1>
            <p>{summary}</p>
            <time dateTime="2026-12-09">Last updated: December 9, 2026</time>
          </header>
          <div className="policy-content">{children}</div>
        </article>
      </main>
      <footer className="policy-footer container">
        <Link href="/#top">Digital Wave Services</Link>
        <Link href="/#contact">Questions? Contact us</Link>
      </footer>
    </div>
  );
}
