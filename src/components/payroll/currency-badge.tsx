"use client"

import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

interface CurrencyBadgeProps {
  currency: string
  className?: string
}

const currencyColors: Record<string, string> = {
  EUR: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
  USD: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
  GBP: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300",
  XOF: "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300",
  XAF: "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300",
  MAD: "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-300",
  ZAR: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-300",
  NGN: "bg-teal-100 text-teal-800 dark:bg-teal-900 dark:text-teal-300",
  KES: "bg-cyan-100 text-cyan-800 dark:bg-cyan-900 dark:text-cyan-300",
  GHS: "bg-rose-100 text-rose-800 dark:bg-rose-900 dark:text-rose-300",
}

export function CurrencyBadge({ currency, className }: CurrencyBadgeProps) {
  const colorClass = currencyColors[currency] || "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300"

  return (
    <Badge variant="outline" className={cn(colorClass, "font-mono", className)}>
      {currency}
    </Badge>
  )
}
