import { CartProvider } from "@/components/CartContext";
import CraftLedger from "@/components/CraftLedger";
import FlavourShowcase from "@/components/FlavourShowcase";
import GelatoHero from "@/components/GelatoHero";
import ParlourFooter from "@/components/ParlourFooter";
import SiteChrome from "@/components/SiteChrome";
import TastingBoxBuilder from "@/components/TastingBoxBuilder";

export default function HomePage() {
  return (
    <CartProvider>
      <SiteChrome />
      <main id="top">
        <GelatoHero />
        <FlavourShowcase />
        <CraftLedger />
        <TastingBoxBuilder />
        <ParlourFooter />
      </main>
    </CartProvider>
  );
}
