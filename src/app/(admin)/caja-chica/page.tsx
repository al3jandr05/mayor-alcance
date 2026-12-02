import type { Metadata } from "next";
import { CajaChicaClient } from "./components/CajaChicaClient";

export const metadata: Metadata = {
  title: "Caja Chica",
};

export default function CajaChicaPage() {
  return <CajaChicaClient />;
}
