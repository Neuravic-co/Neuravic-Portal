import PortalLayout from "@/components/layout/portal-layout";
import { PimsHero } from "@/components/pims/pims-hero";
import { PimsTabs } from "@/components/pims/pims-tabs";

/** Every PIMS tab shares the profile hero and the tab chips. */
export default function PimsLayout({ children }: { children: React.ReactNode }) {
  return (
    <PortalLayout>
      <div className="col gap-20">
        <PimsHero />
        <PimsTabs />
        {children}
      </div>
    </PortalLayout>
  );
}
