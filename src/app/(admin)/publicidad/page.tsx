import type { Metadata } from "next";
import { PublicidadClient } from "./components/PublicidadClient";

export const metadata: Metadata = {
  title: "Publicidad",
};

export default function PublicidadPage() {
  return <PublicidadClient />;
}
