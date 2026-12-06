export const SITE = {
  name: "FutureLoop",
  tagline: "Give Your Products a Second Life.",
  description:
    "FutureLoop helps you decide whether to sell, repair, donate, recycle, upcycle or rent the products you no longer use, and keeps a digital Passport for each one.",
  contactEmail: "hello@futureloop.app",
};

export function pageHead(title: string, description: string) {
  const full = `${title} · ${SITE.name}`;
  return {
    meta: [
      { title: full },
      { name: "description", content: description },
      { property: "og:title", content: full },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  };
}
