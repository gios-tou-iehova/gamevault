"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  EDITORIAL_PLATES,
  type EditorialPlate,
} from "@/data/vault-data";
import {
  AUTH_EVENT,
  getStoredMember,
  getStoredToken,
  logoutMember,
  verifyMemberSession,
  type VaultMember,
} from "@/lib/auth";
import { MagazineHeader } from "./MagazineHeader";
import { HeroStage } from "./HeroStage";
import { SlidingGameReels } from "./SlidingGameReels";
import { VaultCatalog } from "./VaultCatalog";
import {
  PlateDossierModal,
  VaultDrawer,
  type BagLineItem,
} from "./VaultDrawer";
import { MagazineFooter } from "./MagazineFooter";

export function GameVaultLanding() {
  const router = useRouter();

  const [bagItems, setBagItems] = useState<BagLineItem[]>([]);
  const [isBagOpen, setIsBagOpen] = useState(false);
  const [inspectedPlate, setInspectedPlate] = useState<EditorialPlate | null>(
    null
  );
  const [activeHeroIndex, setActiveHeroIndex] = useState(0);
  const [member, setMember] = useState<VaultMember | null>(null);

  useEffect(() => {
    const syncAuth = () => {
      const token = getStoredToken();
      if (!token) {
        setMember(null);
        return;
      }
      setMember(getStoredMember());
      verifyMemberSession().then((verified) => {
        setMember(verified);
      });
    };

    syncAuth();
    window.addEventListener(AUTH_EVENT, syncAuth);
    window.addEventListener("storage", syncAuth);
    return () => {
      window.removeEventListener(AUTH_EVENT, syncAuth);
      window.removeEventListener("storage", syncAuth);
    };
  }, []);

  const requireMember = useCallback(
    (intent: string, nextPath: string, onAuthorized: () => void) => {
      const token = getStoredToken();
      if (!token) {
        router.push(
          `/register?next=${encodeURIComponent(nextPath)}&intent=${encodeURIComponent(intent)}`
        );
        return;
      }
      onAuthorized();
    },
    [router]
  );

  const bagCount = bagItems.reduce((sum, entry) => sum + entry.quantity, 0);
  const activeHeroPlate = EDITORIAL_PLATES[activeHeroIndex];

  const handleOpenBag = () => {
    requireMember("Vault Bag & Checkout", "/#catalog", () => {
      setIsBagOpen(true);
    });
  };

  const handleInspectPlate = (plate: EditorialPlate) => {
    requireMember(`${plate.title} Drop`, plate.targetHref || "/marketplace/digital", () => {
      setInspectedPlate(plate);
    });
  };

  const handleUpdateQty = (sku: string, delta: number) => {
    setBagItems((prev) =>
      prev
        .map((entry) =>
          entry.item.sku === sku
            ? { ...entry, quantity: entry.quantity + delta }
            : entry
        )
        .filter((entry) => entry.quantity > 0)
    );
  };

  const handleRemove = (sku: string) => {
    setBagItems((prev) => prev.filter((entry) => entry.item.sku !== sku));
  };

  const handleLogout = async () => {
    await logoutMember();
    setMember(null);
    setBagItems([]);
    setIsBagOpen(false);
    setInspectedPlate(null);
  };

  return (
    <div className="min-h-screen bg-[#fff7ed] text-[#1a0a00]">
      <MagazineHeader
        bagCount={bagCount}
        onOpenBag={handleOpenBag}
        activeTheme={activeHeroPlate.theme}
        member={member}
        onLogout={handleLogout}
      />

      <main>
        <HeroStage
          activeIndex={activeHeroIndex}
          onActiveIndexChange={setActiveHeroIndex}
          onInspectPlate={handleInspectPlate}
        />
        <SlidingGameReels onInspectPlate={handleInspectPlate} />
        <VaultCatalog />
      </main>

      <MagazineFooter />

      <VaultDrawer
        isOpen={isBagOpen}
        onClose={() => setIsBagOpen(false)}
        items={bagItems}
        onUpdateQty={handleUpdateQty}
        onRemove={handleRemove}
        onClear={() => setBagItems([])}
      />

      <PlateDossierModal
        plate={inspectedPlate}
        onClose={() => setInspectedPlate(null)}
      />
    </div>
  );
}
