"use client";

import { DigitalPhysicalDivider } from "./DigitalPhysicalDivider";
import { MarketplaceSection } from "./MarketplaceSection";

export function VaultCatalog() {
  return (
    <div id="catalog">
      <MarketplaceSection type="digital" sectionId="digital-marketplace" />
      <DigitalPhysicalDivider />
      <MarketplaceSection type="physical" sectionId="physical-marketplace" />
    </div>
  );
}
