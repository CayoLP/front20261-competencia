"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import Button from "@/components/Button";
import { clearSession, hasProfile } from "@/lib/auth";

export default function AppMenu({ user }) {
  const router = useRouter();
  const pathname = usePathname();

  const links = [
    {
      href: "/usuarios",
      label: "Usuários",
      visible: hasProfile(user, ["ADMIN", "PROFESSOR"]),
    },
    {
      href: "/locais",
      label: "Locais de apresentação",
      visible: true,
    },
  ];

  function handleLogout() {
    clearSession();
    router.replace("/login");
  }

  return (
    <header className="app-menu">
      <div>
        <strong>PIE Manager</strong>
        <span>{user?.username}</span>
      </div>
      <nav>
        {links
          .filter((link) => link.visible)
          .map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={pathname === link.href ? "active" : ""}
            >
              {link.label}
            </Link>
          ))}
      </nav>
      <Button variant="secondary" onClick={handleLogout}>
        Logout
      </Button>
    </header>
  );
}
