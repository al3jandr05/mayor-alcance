import type { Metadata } from "next";
import { ImagePanel } from "./components/ImagePanel";
import { LoginForm } from "./components/LoginForm";
import styles from "./login.module.css";

export const metadata: Metadata = {
  title: "Iniciar Sesión",
};

export default function LoginPage() {
  return (
    <main className={styles.page}>
      <ImagePanel />
      <LoginForm />
    </main>
  );
}
