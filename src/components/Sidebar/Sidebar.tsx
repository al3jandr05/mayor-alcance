"use client";

import clsx from "clsx";
import {
  ChevronRight,
  Megaphone,
  UserRound,
  UsersRound,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./Sidebar.module.css";

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

interface SidebarProps {
  mode?: "default" | "drawer";
  onNavigate?: () => void;
}

const NAV_ITEMS: NavItem[] = [
  { href: "/caja-chica", label: "Caja Chica", icon: Wallet },
  { href: "/clientes", label: "Clientes", icon: UserRound },
  { href: "/publicidad", label: "Publicidad", icon: Megaphone },
  { href: "/personal", label: "Personal", icon: UsersRound },
];

export function Sidebar({ mode = "default", onNavigate }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside className={clsx(styles.sidebar, mode === "drawer" && styles.drawer)}>
      <div className={styles.brandBlock}>
        <Link href="/caja-chica" className={styles.brand} onClick={onNavigate}>
          <span className={styles.logo}>MA</span>
          <span className={styles.brandCopy}>
            <span className={styles.brandName}>Mayor Alcance</span>
            <span className={styles.brandSubtitle}>Panel de gestión</span>
          </span>
        </Link>
      </div>
      <nav aria-label="Navegación principal">
        <p className={styles.sectionLabel}>Módulos</p>
        <ul className={styles.nav}>
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            const Icon = item.icon;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={clsx(styles.link, active && styles.active)}
                  aria-current={active ? "page" : undefined}
                  onClick={onNavigate}
                >
                  <span className={styles.iconBox}>
                    <Icon className={styles.icon} size={16} strokeWidth={1.8} aria-hidden="true" />
                  </span>
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className={styles.sidebarFooter}>
        <div className={styles.profile}>
          <span className={styles.profileAvatar} aria-hidden="true">AD</span>
          <span className={styles.profileCopy}>
            <span className={styles.profileName}>Administrador</span>
            <span className={styles.profileSubtitle}>Cuenta del sistema</span>
          </span>
          <ChevronRight className={styles.profileChevron} size={16} aria-hidden="true" />
        </div>
      </div>
    </aside>
  );
}
