import { createFileRoute } from "@tanstack/react-router";

import { LegalPage } from "@/components/fl/legal-page";
import { pageHead, SITE } from "@/lib/site";

export const Route = createFileRoute("/privacy")({
  head: () => pageHead("Privacy Policy", "How FutureLoop stores product details, photos and account information in guest mode and with an account."),
  component: () => (
    <LegalPage
      title="Privacy Policy"
      intro="What FutureLoop stores, where it is kept and who can see it."
      sections={[
        { heading: "Guest mode", body: <p>Products, photos and requests you add as a guest are kept in your browser on this device only. They are not sent to FutureLoop, and clearing your browser data removes them.</p> },
        { heading: "With an account", body: <p>Your email address, name, location, products, Passport records, listings and requests are stored securely and are readable only by you, except for what you choose to publish.</p> },
        { heading: "What others can see", body: <p>Marketplace listings you post show the listing details and your display name. A shared Product Passport shows product details and history only: never your name, email, location, prices or uploaded receipts. You can switch off public Passports in Profile and Settings.</p> },
        { heading: "Photos and receipts", body: <p>Product photos can be opened by anyone who has their link, because they appear on listings and shared Passports. Receipts and documents are private to your account.</p> },
        { heading: "Contact", body: <p>Privacy questions: <a className="text-primary underline" href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a>.</p> },
      ]}
    />
  ),
});
