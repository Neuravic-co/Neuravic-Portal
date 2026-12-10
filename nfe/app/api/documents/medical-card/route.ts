import { currentUser } from "@nbe/auth/session";
import { escapeHtml as escape, shortDate } from "@nbe/utils/format";
import { getI18n } from "@nbe/i18n/server";
import { getPolicies } from "@nbe/services/insurance";


/** The person's medical insurance card as an SVG file, to save or show at a clinic. */
export async function GET() {
  const user = await currentUser();
  if (!user) return new Response("Sign in first.", { status: 401 });
  const { medical } = await getPolicies(user.id);
  if (!medical) return new Response("Not found.", { status: 404 });
  const { t, locale } = await getI18n();

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="856" height="540" viewBox="0 0 856 540" font-family="Arial, sans-serif">
<defs><radialGradient id="g" cx="90%" cy="0%" r="140%"><stop offset="0" stop-color="#12205E"/><stop offset=".55" stop-color="#0A1128"/><stop offset="1" stop-color="#070A12"/></radialGradient></defs>
<rect width="856" height="540" rx="40" fill="url(#g)"/>
<text x="56" y="90" fill="#6F8BFF" font-size="22" font-weight="700" letter-spacing="3">${escape(t.medicalL.toUpperCase())}</text>
<text x="56" y="230" fill="#FFFFFF" font-size="44" font-weight="700">${escape(user.full_name)}</text>
<text x="56" y="290" fill="#C5D2FF" font-size="30" font-family="monospace" letter-spacing="5">${escape(medical.card_number)}</text>
<text x="56" y="370" fill="#C5D2FF" font-size="22">${escape(medical.plan)} · ${escape(medical.policy_number)}</text>
<text x="56" y="480" fill="#C5D2FF" font-size="24">${escape(medical.provider)}</text>
<text x="800" y="480" fill="#C5D2FF" font-size="24" text-anchor="end">${escape(t.validL)} ${escape(shortDate(medical.valid_to, locale))}</text>
</svg>`;
  return new Response(svg, {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Content-Disposition": `attachment; filename="medical-card-${medical.card_number || user.id}.svg"`,
      "Cache-Control": "private, no-store",
    },
  });
}
