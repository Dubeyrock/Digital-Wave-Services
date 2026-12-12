import type { ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { BrandLogo } from "@/components/BrandLogo";
import { ContactForm } from "@/components/ContactForm";
import { Icon } from "@/components/Icon";
import { Navbar } from "@/components/Navbar";
import { SocialIcons } from "@/components/SocialIcons";
import {
  emailMarketingPackages,
  formatPrice,
  packages,
  ppcPackages,
  smoPackages,
  type MonthlyPackage,
} from "@/lib/packages";

const services = [
  { icon: "search" as const, id: "seo", number: "01", title: "Search that compounds", copy: "Technical SEO, honest content, and a search strategy built for the long game.", tags: ["SEO", "Content", "Organic growth"] },
  { icon: "target" as const, id: "google-ads", number: "02", title: "Google Ads, made precise", copy: "Search and display campaigns that make every click work harder and every dollar accountable.", tags: ["Google Ads", "PPC", "Conversion"] },
  { icon: "social" as const, id: "smo", number: "03", title: "Social with substance", copy: "A thoughtful SMO strategy and consistent creative that turn an audience into a community.", tags: ["SMO", "Social strategy", "Community"] },
  { icon: "code" as const, number: "04", title: "Websites built to move", copy: "Fast, accessible digital experiences that feel considered and convert naturally.", tags: ["Web design", "Development", "E-commerce"] },
  { icon: "pen" as const, id: "email-marketing", number: "05", title: "Email that earns attention", copy: "Useful newsletters and lifecycle journeys that bring people back without adding noise.", tags: ["Email strategy", "Automation", "Retention"] },
];

const aboutOfferings = [
  {
    icon: "search" as const,
    number: "01",
    title: "SEO",
    description: "Plans cover 10–120 target keywords, technical and on-page SEO, content support, and monthly reporting.",
    packageInfo: `Basic to Platinum · from ${formatPrice(packages[0].price)}/month · six-month minimum.`,
    href: "#seo-packages",
    link: "Explore SEO plans",
  },
  {
    icon: "social" as const,
    number: "02",
    title: "Social media marketing",
    description: "Depending on the plan: 15–120 social posts each month, profile optimisation, content planning, and reporting.",
    packageInfo: `Bronze to Titanium · from ${formatPrice(smoPackages[0].price)}/month.`,
    href: "#smo-packages",
    link: "Explore SMO plans",
  },
  {
    icon: "target" as const,
    number: "03",
    title: "Google Ads / PPC",
    description: "Keyword-targeted Google campaigns with setup, conversion tracking, optimisation, and monthly reporting.",
    packageInfo: `Management from ${formatPrice(ppcPackages[0].minimumFee)}/month or 12% of ad spend, whichever is higher. Ad spend is separate.`,
    href: "#ppc-packages",
    link: "Explore PPC plans",
  },
  {
    icon: "pen" as const,
    number: "04",
    title: "Email marketing",
    description: "Packages include 2–8 campaigns each month; segmentation, automation, and reporting vary by plan.",
    packageInfo: `Starter to Scale · from ${formatPrice(emailMarketingPackages[0].price)}/month.`,
    href: "#email-packages",
    link: "Explore email plans",
  },
  {
    icon: "code" as const,
    number: "05",
    title: "Website development",
    description: "Responsive websites and landing pages built with speed, accessibility, and the customer journey in mind.",
    packageInfo: "Custom project scope and quote; website work is not a monthly package.",
    href: "#contact",
    link: "Discuss a website project",
  },
];

const steps = [
  { number: "01", title: "Get curious", copy: "We listen before we prescribe. Your business, your audience, your ambition." },
  { number: "02", title: "Find the signal", copy: "We turn the research into a focused plan, with clear priorities and measures." },
  { number: "03", title: "Make it matter", copy: "Our strategists and makers get to work, with you in the room and in the loop." },
  { number: "04", title: "Keep getting better", copy: "We learn from what happens, improve what works, and keep moving forward." },
];

const officeAddress = "3rd Floor, Gali Number 3, Sector 44, Dadri Main Road, Noida, Gautambuddha Nagar, Uttar Pradesh 201303";
const contactEmail = "admin@digitalwaveservices.net";

function SectionHeading({ eyebrow, title, copy, light = false }: { eyebrow: string; title: ReactNode; copy?: string; light?: boolean }) {
  return (
    <div className={`section-heading${light ? " section-heading-light" : ""}`}>
      <span className="eyebrow">{eyebrow}</span>
      <h2>{title}</h2>
      {copy && <p>{copy}</p>}
    </div>
  );
}

function MonthlyPackageCards({
  plans,
  category,
  checkout = false,
}: {
  plans: readonly MonthlyPackage[];
  category: string;
  checkout?: boolean;
}) {
  return (
    <div className="pricing-grid">
      {plans.map((plan) => (
        <article className={`price-card${plan.featured ? " price-featured" : ""}`} key={plan.id}>
          {plan.featured && <span className="popular-label">RECOMMENDED</span>}
          <span className="price-focus">{category}</span>
          <span className="price-name">{plan.name}</span>
          <p>{plan.description}</p>
          <div className="price-amount">{formatPrice(plan.price)}<small> / {plan.cadence}</small></div>
          <div className="price-divider" />
          <ul>{plan.features.map((feature) => <li key={feature}><Icon name="check" size={16} />{feature}</li>)}</ul>
          <Link
            className={plan.featured ? "button button-coral price-cta" : "button button-outline price-cta"}
            href={checkout ? `/pay-now?package=${plan.id}` : "#contact"}
          >
            {checkout ? `Choose ${plan.name}` : `Request ${plan.name} plan`} <Icon name="arrowUpRight" size={16} />
          </Link>
        </article>
      ))}
    </div>
  );
}

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <section className="hero" id="top">
          <div className="hero-grid container">
            <div className="hero-copy">
              <div className="eyebrow"><span className="status-dot" /> Independent digital growth studio</div>
              <h1>Make your next<br />move <em>matter.</em></h1>
              <p className="hero-intro">We bring strategy, creative, and performance together to help ambitious brands get seen, chosen, and remembered.</p>
              <div className="hero-actions">
                <a className="button button-dark" href="#contact">Start a conversation <Icon name="arrow" size={17} /></a>
                <a className="text-link" href="#work">See how we think <span>↓</span></a>
              </div>
              <div className="hero-proof">
                <div className="avatar-stack" aria-hidden="true">
                  <span>AM</span><span>JK</span><span>RS</span><span>+</span>
                </div>
                <p><strong>Good people. Clear thinking.</strong><br />A small team, fully in your corner.</p>
              </div>
            </div>
            <div className="hero-art hero-photo">
              <Image
                className="hero-photo-image"
                src="/digital-wave-team.png"
                alt="A marketing team collaborating on campaign strategy in a modern office"
                fill
                priority
                unoptimized
                sizes="(max-width: 760px) calc(100vw - 32px), (max-width: 1100px) 50vw, 600px"
              />
              <div className="hero-photo-shade" aria-hidden="true" />
              <div className="hero-photo-label">STRATEGY <i /> CREATIVE <i /> PERFORMANCE</div>
              <div className="hero-photo-caption">
                <span>GOOD WORK STARTS WITH GOOD PEOPLE</span>
                <strong>Ideas move further, together.</strong>
              </div>
            </div>
          </div>
          <div className="hero-bottom container">
            <span>DIGITAL MARKETING</span>
            <nav className="trust-list" aria-label="Digital marketing services">
              <a href="#seo">Search Engine Optimization</a>
              <a href="#smo">Social Media Optimization</a>
              <a href="#google-ads">Google Ads / PPC</a>
              <a href="#email-marketing">Email Marketing</a>
            </nav>
          </div>
        </section>

        <section className="intro-section section-pad" id="about">
          <div className="container about-content">
            <header className="about-overview">
              <div>
                <span className="eyebrow">ABOUT DIGITAL WAVE SERVICES</span>
                <h2>Digital marketing made clear, practical, and accountable.</h2>
              </div>
              <div className="about-overview-copy">
                <p>Based in Noida, Digital Wave Services helps businesses build their online presence through SEO, social media marketing, Google Ads/PPC, email marketing, and custom website projects. Choose a defined monthly package where available, understand what it includes, and get clear reporting on the work. We focus on agreed deliverables—not promises of guaranteed rankings or leads.</p>
                <a className="text-link" href="#pricing">Compare packages and pricing <Icon name="arrowUpRight" size={15} /></a>
              </div>
            </header>
            <div className="about-offerings-grid">
              {aboutOfferings.map((offering) => (
                <article className="about-offering-card" key={offering.number}>
                  <div className="about-offering-top">
                    <span className="about-offering-icon"><Icon name={offering.icon} size={20} /></span>
                    <span>{offering.number}</span>
                  </div>
                  <h3>{offering.title}</h3>
                  <p>{offering.description}</p>
                  <p className="about-offering-package">{offering.packageInfo}</p>
                  <a href={offering.href}>{offering.link} <Icon name="arrowUpRight" size={14} /></a>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="services-section section-pad" id="services">
          <div className="container">
            <SectionHeading eyebrow="WHAT WE DO / WHAT WE BELIEVE" title={<>Many disciplines.<br /><em>One direction.</em></>} copy="Every channel is more useful when it talks to the next. We build connected growth systems, not disconnected deliverables." />
            <div className="service-grid">
              {services.map((service) => (
                <article className="service-card" id={"id" in service ? service.id : undefined} key={service.number}>
                  <div className="service-card-top"><span className="service-icon"><Icon name={service.icon} size={22} /></span><span>{service.number}</span></div>
                  <h3>{service.title}</h3><p>{service.copy}</p>
                  <div className="service-tags">{service.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="work-section section-pad" id="work">
          <div className="container">
            <div className="work-heading"><SectionHeading eyebrow="A FEW THINGS WE'VE MOVED" title={<>Good work.<br /><em>Real momentum.</em></>} /><p>We measure the work by what changes for the people behind it.</p></div>
            <div className="case-grid">
              <article className="case-card case-large">
                <div className="case-art case-art-one"><span className="case-stamp">FIELD<br />NOTES</span><span className="case-art-caption">GOOD THINGS<br />GROW WILD</span><span className="case-plant">✳</span></div>
                <div className="case-info"><div><span className="case-type">BRAND STRATEGY · E-COMMERCE</span><h3>Making room for the slow-made.</h3></div><span className="case-result">+218% <small>online revenue</small></span></div>
              </article>
              <article className="case-card">
                <div className="case-art case-art-two"><span className="case-orbit">COMMON<br /><i>GROUND</i></span><span className="case-art-caption">A BETTER KIND<br />OF DAILY</span></div>
                <div className="case-info"><div><span className="case-type">PAID MEDIA · SEO</span><h3>Finding the people who were already looking.</h3></div><span className="case-result">4.2× <small>return on ad spend</small></span></div>
              </article>
            </div>
            <div className="case-disclaimer">Illustrative examples for presentation — replace with verified client case studies before publication.</div>
          </div>
        </section>

        <section className="approach-section section-pad" id="approach">
          <div className="container approach-layout">
            <div className="approach-intro"><span className="eyebrow">HOW WE MAKE IT WORK</span><h2>Small team.<br /><em>Big on purpose.</em></h2><p>No hand-offs to strangers. No mystery metrics. The people you meet are the people doing the work.</p><a className="button button-outline" href="#contact">Meet your next partner <Icon name="arrowUpRight" size={16} /></a></div>
            <div className="steps-list">{steps.map((step) => <article className="step" key={step.number}><span className="step-number">{step.number}</span><div><h3>{step.title}</h3><p>{step.copy}</p></div><span className="step-plus">↗</span></article>)}</div>
          </div>
          <div className="stats-strip container"><div><strong>01</strong><span>Senior team, every time</span></div><div><strong>100%</strong><span>Made for your actual goals</span></div><div><strong>0</strong><span>Vanity metrics, ever</span></div><div><strong>∞</strong><span>Room to grow together</span></div></div>
        </section>

        <section className="growth-section section-pad" aria-labelledby="growth-title">
          <div className="container">
            <header className="growth-heading">
              <div>
                <span className="eyebrow">YOUR GROWTH, CONNECTED</span>
                <h2 id="growth-title">From first discovery<br />to <em>lasting growth.</em></h2>
              </div>
              <p>Good marketing is more than a collection of channels. We connect each step so the next move makes sense.</p>
            </header>
            <div className="growth-grid">
              <article className="growth-card">
                <div className="growth-art growth-art-search" aria-hidden="true">
                  <div className="growth-art-label"><span>01 / BE FOUND</span><Icon name="search" size={16} /></div>
                  <div className="growth-search-window">
                    <div className="growth-window-bar"><i /><i /><i /><span>search</span></div>
                    <div className="growth-search-query"><span>⌕</span> the right people are looking</div>
                    <div className="growth-search-result"><b /><i /><i /></div>
                    <div className="growth-search-result growth-search-result-short"><b /><i /><i /></div>
                  </div>
                  <span className="growth-art-orbit" />
                </div>
                <div className="growth-card-copy"><span>DISCOVER</span><h3>Show up with purpose.</h3><p>Search and content that help the right people find you when it matters.</p></div>
              </article>
              <article className="growth-card">
                <div className="growth-art growth-art-social" aria-hidden="true">
                  <div className="growth-art-label"><span>02 / BUILD CONNECTION</span><Icon name="social" size={16} /></div>
                  <div className="growth-social-post">
                    <div className="growth-post-top"><span className="growth-post-avatar">D</span><span><b>your brand</b><i>Make it matter</i></span><b className="growth-post-dots">···</b></div>
                    <div className="growth-post-image"><span>IDEAS<br />IN MOTION</span><i /><b>W</b></div>
                    <div className="growth-post-actions"><span>♡ &nbsp; ◯ &nbsp; ↗</span><i /></div>
                  </div>
                  <span className="growth-social-spark">✳</span>
                </div>
                <div className="growth-card-copy"><span>CONNECT</span><h3>Give people a reason to care.</h3><p>Useful creative and consistent social content build a connection beyond the first click.</p></div>
              </article>
              <article className="growth-card">
                <div className="growth-art growth-art-insight" aria-hidden="true">
                  <div className="growth-art-label"><span>03 / LEARN & IMPROVE</span><Icon name="target" size={16} /></div>
                  <div className="growth-insight-window">
                    <div className="growth-insight-heading"><span>THE SIGNAL</span><i>↗</i></div>
                    <svg className="growth-chart" viewBox="0 0 300 116" fill="none" focusable="false">
                      <defs><linearGradient id="growth-area-fill" x1="150" y1="12" x2="150" y2="104" gradientUnits="userSpaceOnUse"><stop stopColor="#e7a085" stopOpacity=".35" /><stop offset="1" stopColor="#e7a085" stopOpacity="0" /></linearGradient></defs>
                      <path className="growth-chart-grid" d="M0 24.5h300M0 57.5h300M0 90.5h300" />
                      <path className="growth-chart-area" d="M4 93C25 84 32 87 49 74s25 7 44-1 19-28 41-18 25-8 43-5 24-19 42-11 20-20 38-15 24-17 39-12v92H4V93Z" />
                      <path className="growth-chart-line" d="M4 93C25 84 32 87 49 74s25 7 44-1 19-28 41-18 25-8 43-5 24-19 42-11 20-20 38-15 24-17 39-12" />
                      <circle cx="296" cy="12" r="4" className="growth-chart-dot" />
                    </svg>
                    <div className="growth-insight-legend"><i /><span>Measure what moves your goals</span></div>
                  </div>
                  <span className="growth-insight-badge"><Icon name="spark" size={14} /> Clear next steps</span>
                </div>
                <div className="growth-card-copy"><span>IMPROVE</span><h3>Make the next move smarter.</h3><p>Clear reporting turns what we learn into better decisions for the work ahead.</p></div>
              </article>
            </div>
            <div className="growth-footer"><span><i /> One joined-up strategy. No disconnected campaigns.</span><a href="#contact">Talk through your goals <Icon name="arrowUpRight" size={15} /></a></div>
          </div>
        </section>

        <section className="pricing-section section-pad" id="pricing">
          <div className="container">
            <SectionHeading eyebrow="CLEAR SCOPE. TRANSPARENT PRICING." title={<>Good work, clearly<br /><em>priced.</em></>} copy="Monthly plans across SEO, social, paid media, and email. Choose a package or talk with us about the right scope." />

            <div className="pricing-group" id="seo-packages">
              <div className="pricing-group-heading"><div><span className="eyebrow">SEO PLANS</span><h3>Search that compounds.</h3></div><p>All SEO plans include free campaign setup and a six-month minimum engagement.</p></div>
              <MonthlyPackageCards plans={packages} category="SEO PACKAGE" checkout />
            </div>

            <div className="pricing-group" id="smo-packages">
              <div className="pricing-group-heading"><div><span className="eyebrow">SMO PLANS</span><h3>Social, with substance.</h3></div><p>Monthly content and channel support, sized to your publishing rhythm.</p></div>
              <MonthlyPackageCards plans={smoPackages} category="SOCIAL MEDIA MARKETING" checkout />
              <p className="pricing-note">Post volumes are monthly maximums. Organic likes, views, and follower counts are not guaranteed; paid social advertising spend is separate.</p>
            </div>

            <div className="pricing-group" id="ppc-packages">
              <div className="pricing-group-heading"><div><span className="eyebrow">GOOGLE ADS / PPC PLANS</span><h3>Make every click count.</h3></div><p>Management fee is the listed minimum or 12% of monthly ad spend, whichever is higher. Advertising spend is billed separately.</p></div>
              <div className="pricing-grid">
                {ppcPackages.map((plan) => (
                  <article className="price-card" key={plan.id}>
                    <span className="price-focus">GOOGLE ADS / PPC</span>
                    <span className="price-name">{plan.name}</span>
                    <p>{plan.description}</p>
                    <div className="price-amount">{formatPrice(plan.minimumFee)}<small> minimum / month</small></div>
                    <p className="pricing-model-note">or 12% of monthly ad spend, whichever is higher.</p>
                    <div className="price-divider" />
                    <ul>{plan.features.map((feature) => <li key={feature}><Icon name="check" size={16} />{feature}</li>)}</ul>
                    <Link className="button button-outline price-cta" href={`/pay-now?package=${plan.id}`}>Choose {plan.name} <Icon name="arrowUpRight" size={16} /></Link>
                  </article>
                ))}
              </div>
            </div>

            <div className="pricing-group" id="email-packages">
              <div className="pricing-group-heading"><div><span className="eyebrow">EMAIL MARKETING PLANS</span><h3>Keep the conversation going.</h3></div><p>Suggested monthly plans for campaigns, automation, and customer retention.</p></div>
              <MonthlyPackageCards plans={emailMarketingPackages} category="EMAIL MARKETING" checkout />
              <p className="pricing-note">Email platform and sending fees are separate. Final scope may vary with audience size and sending volume.</p>
            </div>

            <p className="pricing-footnote">All prices are in USD per month, before applicable taxes. Monthly payments are not automatic renewals. SEO rankings are not guaranteed. <a href="#contact">Need a tailored scope? Let’s talk.</a></p>
          </div>
        </section>

        <section className="find-us-section section-pad" id="find-us">
          <div className="container">
            <div className="find-us-heading">
              <div><span className="eyebrow">FIND US!</span><h2>Visit us in <em>Noida.</em></h2></div>
              <p>Have a project in mind? Call us or stop by our office.</p>
            </div>
            <div className="find-us-grid">
              <article className="find-us-card">
                <span className="find-us-label">ADDRESS</span>
                <address>3rd Floor, Gali Number 3, Sector 44,<br />Dadri Main Road, Noida,<br />Gautambuddha Nagar,<br />Uttar Pradesh 201303</address>
                <a className="text-link" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(officeAddress)}`} target="_blank" rel="noreferrer">Get directions <Icon name="arrowUpRight" size={15} /></a>
              </article>
              <article className="find-us-card">
                <span className="find-us-label">PHONE NUMBER</span>
                <a className="find-us-phone" href="tel:+919910725743">9910725743</a>
                <p>Call us to talk about your digital marketing needs.</p>
              </article>
              <article className="find-us-card">
                <span className="find-us-label">EMAIL ADDRESS</span>
                <a className="find-us-email" href={`mailto:${contactEmail}`}>{contactEmail}</a>
                <p>Email us about your project or any questions.</p>
              </article>
            </div>
          </div>
        </section>

        <section className="contact-section section-pad" id="contact">
          <div className="container contact-layout">
            <div className="contact-copy"><span className="eyebrow">YOUR NEXT CHAPTER STARTS HERE</span><h2>Tell us what<br />you’re <em>thinking.</em></h2><p>Big plans, small questions, half-formed ideas. We’re good with all of them.</p><div className="contact-meta"><span>Usually back within one working day</span><a href="#find-us">Find our Noida office <Icon name="arrowUpRight" size={15} /></a></div></div>
            <div className="contact-form-wrap"><ContactForm /></div>
          </div>
        </section>
      </main>
      <footer className="site-footer">
        <div className="container footer-main">
          <div className="footer-brand"><Link className="wordmark" href="/"><BrandLogo /></Link><p>Independent by nature.<br />Invested in your next.</p></div>
          <div className="footer-column"><span>EXPLORE</span><a href="#work">Selected work</a><a href="#services">What we do</a><a href="#about">The studio</a><a href="#pricing">Pricing</a></div>
          <div className="footer-column"><span>SAY HELLO</span><a href="#contact">Send us a message</a><a href="#find-us">Find us in Noida</a><a href="tel:+919910725743">Call 9910725743</a><a href={`mailto:${contactEmail}`}>{contactEmail}</a><Link href="/pay-now">Pay an invoice</Link></div>
          <div className="footer-note"><Icon name="spark" size={23} /><p>For the brands<br />going somewhere.</p><SocialIcons /></div>
        </div>
        <div className="container footer-bottom">
          <span>© {new Date().getFullYear()} Digital Wave Services</span>
          <nav className="footer-legal" aria-label="Legal policies">
            <Link href="/privacy-policy">Privacy Policy</Link>
            <Link href="/refund-policy">Refund &amp; Cancellation Policy</Link>
            <Link href="/terms-and-conditions">Terms &amp; Conditions</Link>
          </nav>
          <Link href="/#top">Back to top ↑</Link>
        </div>
      </footer>
    </>
  );
}
