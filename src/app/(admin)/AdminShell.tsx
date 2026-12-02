"use client";

import { Dialog, DialogBackdrop, DialogPanel } from "@headlessui/react";
import { Menu, X } from "lucide-react";
import { createContext, useContext, useState, type ReactNode } from "react";
import { Searchbar, Sidebar } from "@/components";
import styles from "./layout.module.css";

interface AdminSearchContextValue {
  query: string;
  setQuery: (value: string) => void;
}

const AdminSearchContext = createContext<AdminSearchContextValue>({
  query: "",
  setQuery: () => {},
});

export function useAdminSearch() {
  return useContext(AdminSearchContext);
}

export function AdminShell({ children }: { children: ReactNode }) {
  const [query, setQuery] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <AdminSearchContext.Provider value={{ query, setQuery }}>
      <div className={styles.shell}>
        <div className={styles.appFrame}>
          <div className={styles.desktopSidebar}>
            <Sidebar />
          </div>
          <div className={styles.workspace}>
            <div className={styles.topbar}>
              <button
                type="button"
                className={styles.mobileMenu}
                onClick={() => setSidebarOpen(true)}
                aria-label="Abrir menú de navegación"
              >
                <Menu size={18} />
              </button>
              <Searchbar value={query} onChange={setQuery} />
            </div>
            <main className={styles.content}>{children}</main>
          </div>
        </div>
        <Dialog
          open={sidebarOpen}
          onClose={setSidebarOpen}
          className={styles.mobileDialog}
          aria-label="Menú de navegación"
        >
          <DialogBackdrop className={styles.backdrop} />
          <div className={styles.dialogFrame}>
            <DialogPanel className={styles.dialogPanel}>
              <button
                type="button"
                className={styles.closeMenu}
                onClick={() => setSidebarOpen(false)}
                aria-label="Cerrar menú de navegación"
              >
                <X size={18} />
              </button>
              <Sidebar mode="drawer" onNavigate={() => setSidebarOpen(false)} />
            </DialogPanel>
          </div>
        </Dialog>
      </div>
    </AdminSearchContext.Provider>
  );
}
