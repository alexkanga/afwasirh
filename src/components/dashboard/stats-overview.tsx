"use client"

import * as React from "react"
import { 
  Users, 
  UserCheck, 
  UserPlus, 
  UserMinus, 
  TrendingUp, 
  TrendingDown,
  DollarSign,
  Percent,
  GraduationCap,
  Briefcase,
  Heart
} from "lucide-react"
import { KPICard, KPICardSkeleton, type TrendType } from "./kpi-card"
import type { KPIData } from "@/services/dashboard-service"

interface StatsOverviewProps {
  kpis: KPIData | null
  loading?: boolean
}

function formatNumber(num: number): string {
  if (num >= 1000000) {
    return `${(num / 1000000).toFixed(1)}M`
  }
  if (num >= 1000) {
    return `${(num / 1000).toFixed(1)}K`
  }
  return num.toFixed(0)
}

function formatCurrency(num: number): string {
  if (num >= 1000000) {
    return `${(num / 1000000).toFixed(1)}M €`
  }
  if (num >= 1000) {
    return `${(num / 1000).toFixed(0)}K €`
  }
  return `${num.toFixed(0)} €`
}

function getTrendType(value: number): TrendType {
  if (value > 0) return "positive"
  if (value < 0) return "negative"
  return "neutral"
}

export function StatsOverview({ kpis, loading }: StatsOverviewProps) {
  if (loading || !kpis) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <KPICardSkeleton key={i} />
        ))}
      </div>
    )
  }

  const stats = [
    {
      title: "Total Workforce",
      value: formatNumber(kpis.effectifTotal),
      change: kpis.variationNette > 0 ? `+${kpis.variationNette}` : `${kpis.variationNette}`,
      changeType: getTrendType(kpis.variationNette),
      icon: Users,
      description: "vs last period",
    },
    {
      title: "Full-Time Equiv.",
      value: kpis.etp.toFixed(1),
      change: `${((kpis.etp / kpis.effectifTotal) * 100).toFixed(0)}%`,
      changeType: "neutral" as TrendType,
      icon: UserCheck,
      description: "FTE ratio",
    },
    {
      title: "New Hires",
      value: formatNumber(kpis.entrees),
      icon: UserPlus,
      changeType: kpis.entrees > 0 ? "positive" as TrendType : "neutral" as TrendType,
    },
    {
      title: "Departures",
      value: formatNumber(kpis.sorties),
      icon: UserMinus,
      changeType: kpis.sorties > 0 ? "negative" as TrendType : "neutral" as TrendType,
    },
    {
      title: "Turnover Rate",
      value: `${kpis.turnover.toFixed(1)}%`,
      change: kpis.turnover < 10 ? "Healthy" : kpis.turnover < 20 ? "Moderate" : "High",
      changeType: kpis.turnover < 10 ? "positive" as TrendType : kpis.turnover < 20 ? "neutral" as TrendType : "negative" as TrendType,
      icon: TrendingUp,
    },
    {
      title: "Women in Org",
      value: `${kpis.tauxFemmes.toFixed(1)}%`,
      change: `${kpis.tauxFemmesCadres.toFixed(0)}% leadership`,
      changeType: kpis.tauxFemmes >= 30 ? "positive" as TrendType : "neutral" as TrendType,
      icon: Heart,
    },
  ]

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
      {stats.map((stat) => (
        <KPICard key={stat.title} {...stat} />
      ))}
    </div>
  )
}

// Secondary stats row
export function SecondaryStats({ kpis, loading }: StatsOverviewProps) {
  if (loading || !kpis) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <KPICardSkeleton key={i} />
        ))}
      </div>
    )
  }

  const stats = [
    {
      title: "Payroll Mass",
      value: formatCurrency(kpis.masseSalariale),
      icon: DollarSign,
      changeType: "neutral" as TrendType,
    },
    {
      title: "Avg. Salary",
      value: formatCurrency(kpis.smpt),
      icon: DollarSign,
      changeType: "neutral" as TrendType,
    },
    {
      title: "Training Rate",
      value: `${kpis.tauxFormation.toFixed(1)}%`,
      change: "This year",
      changeType: kpis.tauxFormation >= 50 ? "positive" as TrendType : "neutral" as TrendType,
      icon: GraduationCap,
    },
    {
      title: "Open Positions",
      value: formatNumber(kpis.postesOuverts),
      icon: Briefcase,
      changeType: kpis.postesOuverts > 0 ? "neutral" as TrendType : "positive" as TrendType,
    },
  ]

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <KPICard key={stat.title} {...stat} />
      ))}
    </div>
  )
}
