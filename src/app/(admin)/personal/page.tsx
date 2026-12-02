import type { Metadata } from "next";
import { PersonalClient } from "./components/PersonalClient";

export const metadata: Metadata = {
  title: "Personal",
};

export default function PersonalPage() {
  return <PersonalClient />;
}
