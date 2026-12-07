import { createFileRoute } from "@tanstack/react-router";

import { LegalPage } from "@/components/fl/legal-page";
import { pageHead } from "@/lib/site";

export const Route = createFileRoute("/terms")({
  head: () => pageHead("Terms and Conditions", "The terms for using the FutureLoop prototype, including how to read its scores, estimates and sample content."),
  component: () => (
    <LegalPage
      title="Terms and Conditions"
      intro="The basics of using FutureLoop."
      sections={[
        { heading: "Estimates, not guarantees", body: <p>FutureScores, recommendations, resale values and environmental figures are estimates based on the details you enter and on prototype assumptions shown in the app. They are not valuations, quotations or professional advice.</p> },
        { heading: "Sample content", body: <p>Listings, repair shops, donation centres and recyclers marked "Sample" are fictional examples. FutureLoop has not confirmed that any organisation accepts a particular item.</p> },
        { heading: "No payments or delivery", body: <p>FutureLoop does not process payments, hold money or arrange delivery. Offers and messages are recorded as a demonstration and are not delivered to sellers yet.</p> },
        { heading: "Your records", body: <p>You are responsible for the accuracy of what you enter. Records you add to a Product Passport are shown as user-entered and are not verified by FutureLoop.</p> },
        { heading: "Acceptable use", body: <p>Do not list illegal, unsafe or stolen items, and do not upload content you do not have the right to share.</p> },
      ]}
    />
  ),
});
