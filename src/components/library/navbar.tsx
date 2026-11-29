"use client";

import { authClient } from "@/lib/authClient";
import { House, PencilLineIcon } from "@phosphor-icons/react";
import { motion } from "motion/react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { OrbitingSpheres } from "../loader";

/** A single navigation link entry. */
export interface NavItem {
  label: string;
  href: string;
  /** React node rendered before the label (icon, SVG, Image, etc.). */
  icon?: React.ReactNode;
}

export interface NavbarProps {
  /**
   * Brand / logo item on the left.
   * @default { label: "Knot-ui", href: "/" }
   */
  logo?: NavItem;
  /**
   * Label for the login / CTA link on the right.
   * @default "Login"
   */
  loginLabel?: string;
  /**
   * href for the login / CTA link.
   * @default "/login"
   */
  loginHref?: string;
  /**
   * Width when at the top of the page (fully expanded).
   * @default "min(56rem, calc(100vw - 2rem))"
   */
  expandedWidth?: string;
  /**
   * Width after scrolling past `shrinkAfter`. Corners also animate to a full
   * pill shape at this point.
   * @default "min(18rem, calc(100vw - 2rem))"
   */
  collapsedWidth?: string;
  /**
   * Scroll distance in pixels before the navbar fully collapses.
   * @default 200
   */
  shrinkAfter?: number;
  className?: string;
}

export const Navbar = ({
  logo = {
    label: "Void",
    href: "/",
    icon: <img src="/void.png" width={25} height={25} alt="" />,
  },
  loginLabel = "Login",
  loginHref = "/login",
  expandedWidth = "min(56rem, calc(100vw - 2rem))",
  collapsedWidth = "min(18rem, calc(100vw - 2rem))",
  shrinkAfter = 200,
  className = "",
}: NavbarProps) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const { data: session, isPending } = authClient.useSession();

  useEffect(() => {
    const onScroll = () => setIsCollapsed(window.scrollY >= shrinkAfter);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [shrinkAfter]);

  if (isPending) {
    return (
      <div className="h-screen w-screen flex justify-center align-middle">
        <OrbitingSpheres size="lg" className="m-auto" />
      </div>
    );
  }

  return (
    <div
      className={`fixed top-0 left-1/2 -translate-x-1/2 mt-5 z-50 ${className}`}
    >
      <motion.nav
        animate={{
          width: isCollapsed ? collapsedWidth : expandedWidth,
        }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        aria-label="Site navigation"
        className="bg-gray-100 px-5 rounded-xl py-1 flex justify-between items-center shadow-sm overflow-hidden"
      >
        {/* Logo / brand */}
        <Link
          href={logo.href}
          className="inline-flex items-center gap-2 px-3 py-2 whitespace-nowrap"
        >
          {logo.icon && <span className="shrink-0">{logo.icon}</span>}
          <span className="text-base font-semibold text-neutral-900 tracking-tight">
            {logo.label}
          </span>
        </Link>

        {/* Login / CTA */}
        {!session && (
          <div>
            <Link
              href={loginHref}
              className="inline-flex items-center px-3 py-2 text-sm font-medium text-neutral-500 hover:text-neutral-950 transition-colors whitespace-nowrap"
            >
              {loginLabel}
            </Link>
            {!isCollapsed && (
              <Link
                href={"/signup"}
                className="inline-flex items-center px-3 py-2 text-sm font-medium text-neutral-500 hover:text-neutral-950 transition-colors whitespace-nowrap"
              >
                Sign Up
              </Link>
            )}
          </div>
        )}
        {session && (
          <div>
            <Link
              href={"/feeds"}
              className="inline-flex items-center px-3 py-2 text-sm font-medium text-neutral-500 hover:text-neutral-950 transition-colors whitespace-nowrap"
            >
              <House size={20} className="mr-2" />
              Home
            </Link>
            {!isCollapsed && (
              <Link
                href={"/write"}
                className="inline-flex items-center px-3 py-2 text-sm font-medium text-neutral-500 hover:text-neutral-950 transition-colors whitespace-nowrap"
              >
                <PencilLineIcon size={20} className="mr-2" />
                Write
              </Link>
            )}
          </div>
        )}
      </motion.nav>
    </div>
  );
};

Navbar.displayName = "Navbar";
