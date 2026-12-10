"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter, usePathname } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { LogOut, Package, LayoutDashboard, ExternalLink, ShoppingBag, Tag, Sparkles, Palette, Gift, BarChart2 } from "lucide-react";

export default function AdminNav({ userEmail }: { userEmail: string }) {
  const router = useRouter();
  const pathname = usePathname();

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/admin/login");
    router.refresh();
  };

  const navItems = [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
    { href: "/admin/productos", label: "Productos", icon: Package },
    { href: "/admin/pedidos", label: "Pedidos", icon: ShoppingBag },
    { href: "/admin/categorias", label: "Categorías", icon: Tag },
    { href: "/admin/aromas", label: "Aromas", icon: Sparkles },
    { href: "/admin/listones", label: "Listones", icon: Gift },
    { href: "/admin/tarjetas", label: "Tarjetas", icon: Palette },
    { href: "/admin/reportes", label: "Reportes", icon: BarChart2 },
  ];

  return (
    <header className="bg-white border-b border-gray-100 sticky top-0 z-50">
      {/* Fila superior: logo + acciones */}
      <div className="max-w-6xl mx-auto px-4 h-12 flex items-center justify-between">
        <Link href="/admin" className="flex items-center gap-2">
          <Image src="/logo.png" alt="Linternita" width={26} height={26} className="rounded-full" />
          <div className="flex items-center gap-1.5">
            <span className="text-sm font-bold text-[#2C1810]">Linternita</span>
            <span className="text-[10px] bg-[#F9F0E6] text-[#8B6914] font-semibold px-1.5 py-0.5 rounded-md uppercase tracking-wide">Admin</span>
          </div>
        </Link>

        <div className="flex items-center gap-2">
          <a href="/" target="_blank" rel="noopener noreferrer"
            className="hidden sm:flex items-center gap-1 text-xs text-gray-400 hover:text-gray-700 transition-colors">
            <ExternalLink size={12} /> Ver tienda
          </a>
          <span className="text-xs text-gray-400 hidden md:block max-w-[160px] truncate">{userEmail}</span>
          <button onClick={handleLogout} title="Cerrar sesión"
            className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
            <LogOut size={15} />
          </button>
        </div>
      </div>

      {/* Fila de navegación — scroll horizontal en mobile */}
      <div className="border-t border-gray-50 overflow-x-auto scrollbar-none">
        <nav className="flex gap-0.5 px-3 py-1 max-w-6xl mx-auto min-w-max">
          {navItems.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || (href !== "/admin" && pathname.startsWith(href));
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors duration-150 ${
                  active
                    ? "bg-[#F9F0E6] text-[#8B6914]"
                    : "text-gray-500 hover:text-gray-900 hover:bg-gray-50"
                }`}
              >
                <Icon size={13} />
                {label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
