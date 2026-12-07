"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "İstasyon" },
  { href: "/envanter", label: "Envanter" },
  { href: "/semalar", label: "Şemalar" },
  { href: "/pazar", label: "Pazar" },
  { href: "/topluluk", label: "Topluluk" },
  { href: "/etki", label: "Etki" },
];

export function NavLinks() {
  const pathname = usePathname();

  return (
    <nav className="flex items-center gap-1 overflow-x-auto">
      {LINKS.map((link) => {
        const active = link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            className={`whitespace-nowrap rounded-sm px-3 py-1.5 text-sm font-medium transition-colors ${
              active ? "bg-copper text-pcb" : "text-silkscreen/70 hover:bg-flux hover:text-silkscreen"
            }`}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
