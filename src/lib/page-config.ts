export function defaultPageConfig(e: { name: string; description: string }) {
  const section = (type: string, title: string, enabled: boolean, data: object) => ({
    id: type, type, title, enabled, data,
  });
  return {
    template: "classic",
    theme: { primary: "#4f46e5", background: "#ffffff", text: "#111827", font: "inter" },
    hero: { heading: e.name, subheading: "" },
    sections: [
      section("about", "About the Event", true, { body: e.description, highlights: [] }),
      section("schedule", "Event Schedule", false, { items: [] }),
      section("speakers", "Speakers & Guests", false, { items: [] }),
      section("sponsors", "Sponsors", false, { items: [] }),
      section("venue", "Venue Details", true, { note: "" }),
      section("faqs", "FAQs", false, { items: [] }),
      section("contact", "Contact Information", true, {}),
    ],
  };
}