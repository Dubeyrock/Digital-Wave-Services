import { Icon } from "@/components/Icon";

const whatsappMessage = encodeURIComponent(
  "Hi Digital Wave Services, I would like to know more about your services.",
);

export function QuickContactActions() {
  return (
    <nav className="quick-contact" aria-label="Quick contact">
      <a
        className="quick-contact-button quick-contact-call"
        href="tel:+919910725743"
        aria-label="Call Digital Wave Services at +91 99107 25743"
        title="Call us"
      >
        <Icon name="phone" size={21} />
      </a>
      <a
        className="quick-contact-button quick-contact-whatsapp"
        href={`https://wa.me/919910725743?text=${whatsappMessage}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Message Digital Wave Services on WhatsApp"
        title="Chat on WhatsApp"
      >
        <Icon name="whatsapp" size={22} />
      </a>
    </nav>
  );
}
