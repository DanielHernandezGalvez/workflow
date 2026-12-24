"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/hoy", label: "Hoy" },
  { href: "/clientes", label: "Clientes" },
  { href: "/matriz", label: "Matriz" },
  { href: "/fechas", label: "Fechas" },
  { href: "/mas", label: "Más" },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 px-3 pb-3">
      <ul className="mx-auto grid max-w-xl grid-cols-5 rounded-[28px] bg-card px-2 py-2">
        {items.map((item) => {
          const active =
            pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                className={`flex min-h-12 items-center justify-center rounded-full text-sm font-semibold ${
                  active ? "bg-accent text-[#08343c]" : "text-muted"
                }`}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
