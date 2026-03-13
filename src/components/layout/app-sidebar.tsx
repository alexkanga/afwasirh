"use client"

import * as React from "react"
import Link from "next/link"
import Image from "next/image"
import { usePathname } from "next/navigation"
import {
  Home,
  Users,
  FileText,
  Calendar,
  Shield,
  DollarSign,
  GraduationCap,
  TrendingUp,
  UserPlus,
  Folder,
  BarChart,
  Settings,
  ShieldCheck,
  ChevronDown,
  type LucideIcon,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar"
import type { UserRole } from "@prisma/client"
import { hasPermission, PERMISSIONS } from "@/lib/permissions"

interface NavItem {
  title: string
  href: string
  icon: LucideIcon
  adminOnly?: boolean
  requiredPermission?: (typeof PERMISSIONS)[keyof typeof PERMISSIONS]
  children?: NavItem[]
}

const mainNavItems: NavItem[] = [
  {
    title: "Dashboard",
    href: "/dashboard",
    icon: Home,
  },
  {
    title: "Employees",
    href: "/employees",
    icon: Users,
  },
  {
    title: "Contracts",
    href: "/contracts",
    icon: FileText,
  },
  {
    title: "Leave & Absences",
    href: "/absences",
    icon: Calendar,
  },
  {
    title: "Health & Safety",
    href: "/health-safety",
    icon: Shield,
  },
  {
    title: "Payroll",
    href: "/payroll",
    icon: DollarSign,
  },
  {
    title: "Training",
    href: "/training",
    icon: GraduationCap,
  },
  {
    title: "Performance",
    href: "/performance",
    icon: TrendingUp,
  },
  {
    title: "Recruitment",
    href: "/recruitment",
    icon: UserPlus,
  },
  {
    title: "Projects",
    href: "/projects",
    icon: Folder,
  },
  {
    title: "Reports",
    href: "/reports",
    icon: BarChart,
  },
]

const adminNavItems: NavItem[] = [
  {
    title: "Settings",
    href: "/settings",
    icon: Settings,
    adminOnly: true,
  },
  {
    title: "Admin",
    href: "/admin",
    icon: ShieldCheck,
    adminOnly: true,
    children: [
      {
        title: "Users",
        href: "/admin/users",
        icon: Users,
      },
      {
        title: "Roles",
        href: "/admin/roles",
        icon: Shield,
      },
      {
        title: "Reference Data",
        href: "/admin/reference-data",
        icon: Settings,
      },
    ],
  },
]

interface SidebarNavItemProps {
  item: NavItem
  isActive: boolean
  isCollapsed: boolean
}

function SidebarNavItem({ item, isActive, isCollapsed }: SidebarNavItemProps) {
  const [isOpen, setIsOpen] = React.useState(true)
  const pathname = usePathname()

  if (item.children) {
    const isParentActive = pathname.startsWith(item.href)
    
    return (
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <CollapsibleTrigger asChild>
          <SidebarMenuButton
            tooltip={item.title}
            className={cn(
              "w-full justify-between",
              isParentActive && "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
            )}
          >
            <span className="flex items-center gap-2">
              <item.icon className="size-4" />
              {!isCollapsed && <span>{item.title}</span>}
            </span>
            {!isCollapsed && (
              <ChevronDown
                className={cn(
                  "size-4 transition-transform duration-200",
                  isOpen && "rotate-180"
                )}
              />
            )}
          </SidebarMenuButton>
        </CollapsibleTrigger>
        {!isCollapsed && (
          <CollapsibleContent>
            <SidebarMenuSub>
              {item.children.map((child) => {
                const childIsActive = pathname === child.href
                return (
                  <SidebarMenuSubItem key={child.href}>
                    <SidebarMenuSubButton
                      asChild
                      isActive={childIsActive}
                    >
                      <Link href={child.href}>
                        <child.icon className="size-4" />
                        <span>{child.title}</span>
                      </Link>
                    </SidebarMenuSubButton>
                  </SidebarMenuSubItem>
                )
              })}
            </SidebarMenuSub>
          </CollapsibleContent>
        )}
      </Collapsible>
    )
  }

  return (
    <SidebarMenuButton
      asChild
      tooltip={item.title}
      isActive={isActive}
    >
      <Link href={item.href}>
        <item.icon className="size-4" />
        {!isCollapsed && <span>{item.title}</span>}
      </Link>
    </SidebarMenuButton>
  )
}

interface AppSidebarProps {
  isAdmin?: boolean
  userRole?: UserRole
}

export function AppSidebar({ isAdmin = false, userRole }: AppSidebarProps) {
  const pathname = usePathname()
  const { state } = useSidebar()
  const isCollapsed = state === "collapsed"

  // Filter navigation items based on user role and permissions
  const filterNavItems = (items: NavItem[]): NavItem[] => {
    return items.filter(item => {
      // If adminOnly, check if user is admin
      if (item.adminOnly && !isAdmin) {
        return false
      }
      
      // If specific permission is required, check if user has it
      if (item.requiredPermission && userRole) {
        return hasPermission(userRole, item.requiredPermission)
      }
      
      return true
    })
  }

  const visibleMainNavItems = filterNavItems(mainNavItems)
  const visibleAdminNavItems = isAdmin ? filterNavItems(adminNavItems) : []

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="border-b border-sidebar-border">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <Link href="/dashboard" className="flex items-center gap-3">
                <div className="flex aspect-square size-10 items-center justify-center rounded-xl overflow-hidden" style={{ backgroundColor: "#362981" }}>
                  <Image 
                    src="/logo.jpg" 
                    alt="SIRH Logo" 
                    width={40} 
                    height={40}
                    className="object-contain p-1"
                  />
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-bold" style={{ color: "#362981" }}>SIRH</span>
                  <span className="truncate text-xs text-muted-foreground">
                    HR Management
                  </span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <ScrollArea className="flex-1">
          {/* Main Navigation */}
          <SidebarGroup>
            <SidebarGroupContent>
              <SidebarMenu>
                {visibleMainNavItems.map((item) => (
                  <SidebarMenuItem key={item.href}>
                    <SidebarNavItem
                      item={item}
                      isActive={pathname === item.href}
                      isCollapsed={isCollapsed}
                    />
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>

          {/* Admin Navigation */}
          {visibleAdminNavItems.length > 0 && (
            <SidebarGroup>
              <SidebarGroupContent>
                <SidebarMenu>
                  {visibleAdminNavItems.map((item) => (
                    <SidebarMenuItem key={item.href}>
                      <SidebarNavItem
                        item={item}
                        isActive={pathname === item.href}
                        isCollapsed={isCollapsed}
                      />
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          )}
        </ScrollArea>
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="sm" tooltip="Help">
              <span className="text-xs text-muted-foreground">
                {isCollapsed ? "?" : "Need help? Contact support"}
              </span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
