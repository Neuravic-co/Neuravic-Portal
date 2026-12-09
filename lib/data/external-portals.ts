/** Who can sign in to an external portal. */
export type PortalAccess = "sso" | "admin" | "fin" | "hr";

export type ExternalPortal = { name: string; category: { en: string; ar: string }; access: PortalAccess; url: string };

/** Partner and vendor services we sign in to from outside the portal (Tools › External). */
export const EXTERNAL_PORTALS: ExternalPortal[] = [
  { name: "Google Cloud Console", category: { en: "Cloud hosting", ar: "استضافة سحابية" }, access: "sso", url: "https://console.cloud.google.com" },
  { name: "Vercel", category: { en: "Web deployments", ar: "نشر المواقع" }, access: "sso", url: "https://vercel.com" },
  { name: "Cloudflare", category: { en: "DNS & security", ar: "DNS والأمان" }, access: "admin", url: "https://dash.cloudflare.com" },
  { name: "Neon", category: { en: "Postgres database", ar: "قاعدة بيانات Postgres" }, access: "admin", url: "https://console.neon.tech" },
  { name: "DigitalOcean", category: { en: "Cloud servers", ar: "خوادم سحابية" }, access: "admin", url: "https://cloud.digitalocean.com" },
  { name: "Okta", category: { en: "Identity & sign-in", ar: "الهوية وتسجيل الدخول" }, access: "sso", url: "https://www.okta.com" },
  { name: "1Password", category: { en: "Password manager", ar: "مدير كلمات المرور" }, access: "sso", url: "https://1password.com" },
  { name: "Zoom", category: { en: "Video meetings", ar: "الاجتماعات المرئية" }, access: "sso", url: "https://zoom.us" },
  { name: "Stripe", category: { en: "Payments", ar: "المدفوعات" }, access: "fin", url: "https://dashboard.stripe.com" },
  { name: "Wise Business", category: { en: "Business transfers", ar: "التحويلات التجارية" }, access: "fin", url: "https://wise.com/business" },
  { name: "QuickBooks", category: { en: "Accounting", ar: "المحاسبة" }, access: "fin", url: "https://quickbooks.intuit.com" },
  { name: "Upwork", category: { en: "Freelancers", ar: "المستقلون" }, access: "hr", url: "https://www.upwork.com" },
];
