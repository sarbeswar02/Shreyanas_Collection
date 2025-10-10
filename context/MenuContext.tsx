// context/MenuContext.tsx
import React, { createContext, useContext, useState, ReactNode } from "react";

type MenuContextType = {
  open: boolean;
  openMenu: () => void;
  closeMenu: () => void;
  toggleMenu: () => void;
};

const MenuContext = createContext<MenuContextType | undefined>(undefined);

export const MenuProvider = ({ children }: { children: ReactNode }) => {
  const [open, setOpen] = useState(false);

  const openMenu = () => {
    console.log("[MenuContext] openMenu called");
    setOpen(true);
  };
  const closeMenu = () => {
    console.log("[MenuContext] closeMenu called");
    setOpen(false);
  };
  const toggleMenu = () => {
    console.log("[MenuContext] toggleMenu called ->", !open);
    setOpen((s) => !s);
  };

  return (
    <MenuContext.Provider value={{ open, openMenu, closeMenu, toggleMenu }}>
      {children}
    </MenuContext.Provider>
  );
};

export const useMenu = () => {
  const ctx = useContext(MenuContext);
  if (!ctx) throw new Error("useMenu must be used inside MenuProvider");
  return ctx;
};
