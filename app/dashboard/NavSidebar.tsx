"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  LayoutDashboard,
  Users,
  Building2,
  TrendingUp,
  Settings,
  LogOut,
} from "lucide-react"
import { createClient } from "@/lib/supabase"

interface NavSidebarProps {
  userEmail: string
}

const navLinks = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/contacts", label: "Contacts", icon: Users },
  { href: "/dashboard/companies", label: "Companies", icon: Building2 },
  { href: "/dashboard/deals", label: "Deals", icon: TrendingUp },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
]

export default function NavSidebar({ userEmail }: NavSidebarProps) {
  const pathname = usePathname()
  const router = useRouter()

  const handleLogout = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push("/")
  }

  const isActive = (href: string) => {
    if (href === "/dashboard") {
      return pathname === "/dashboard"
    }
    return pathname.startsWith(href)
  }

  const pageTitle = () => {
    const match = navLinks.find((link) => isActive(link.href))
    return match ? match.label : "Dashboard"
  }

  return (
    <>
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
        {/* Logo */}
        <div className="px-6 py-5 border-b border-gray-200">
          <span className="text-xl font-bold text-indigo-600 tracking-tight">
            Henry CRM
          </span>
        </div>

        {/* Nav Links */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          {navLinks.map(({ href, label, icon: Icon }) => {
            const active = isActive(href)
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? "bg-indigo-50 text-indigo-600"
                    : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                }`}
              >
                <Icon
                  className={`h-5 w-5 flex-shrink-0 ${active ? "text-indigo-600" : "text-gray-400"}`}
                />
                {label}
              </Link>
            )
          })}
        </nav>

        {/* User & Logout */}
        <div className="px-3 py-4 border-t border-gray-200">
          <div className="px-3 py-2 mb-1">
            <p className="text-xs text-gray-500 truncate">{userEmail}</p>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-red-50 hover:text-red-600 transition-colors"
          >
            <LogOut className="h-5 w-5 text-gray-400" />
            Logout
          </button>
        </div>
      </aside>

      {/* Top bar inside main — rendered as a sibling via layout pattern */}
      <div className="fixed top-0 left-64 right-0 z-10 bg-white border-b border-gray-200 px-8 py-4 flex items-center justify-between">
        <h1 className="text-lg font-semibold text-gray-900">{pageTitle()}</h1>
        <span className="text-sm text-gray-500">{userEmail}</span>
      </div>
    </>
  )
}
