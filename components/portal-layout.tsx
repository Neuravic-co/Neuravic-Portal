import { requireUser } from "@/lib/auth/session";

/** Every portal page needs a signed-in user; anyone else is sent to the login page. */
export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  await requireUser();
  return <main>{children}</main>;
}
