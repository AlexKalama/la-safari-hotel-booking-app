export const TOPICS = ["Reservation", "Special request", "Event or wedding", "Corporate stay", "Feedback", "Something else"] as const;
export type ContactValues = { name: string; email: string; phone: string; message: string };
export type ContactState = { ok: boolean; error?: string; name?: string; values?: ContactValues };

// The hotel's public contact details, in one place. Update these to the real numbers.
export const HOTEL = {
  phone: "+254 123 456 789",
  phoneHref: "tel:+254123456789",
  whatsapp: "https://wa.me/254123456789",
  reservations: "reservations@lasafarihotel.com",
  business: "business@lasafarihotel.com",
  city: "Mombasa",
  region: "Swahili Coast, Kenya",
  coords: "4°03′S · 39°40′E",
  maps: "https://www.google.com/maps/search/?api=1&query=-4.05,39.6667",
};
