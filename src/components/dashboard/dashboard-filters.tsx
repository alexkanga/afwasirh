"use client"

import * as React from "react"
import { Calendar, MapPin, Building2, Layers, RefreshCw } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Calendar as CalendarComponent } from "@/components/ui/calendar"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { format, startOfMonth, endOfMonth, startOfYear, endOfYear, subMonths, subYears } from "date-fns"

export interface DashboardFilterValues {
  period: string
  periodStart?: Date
  periodEnd?: Date
  countryId?: string
  siteId?: string
  departmentId?: string
}

interface FilterOption {
  id: string
  name: string
  code?: string
}

interface DashboardFiltersProps {
  value: DashboardFilterValues
  onChange: (filters: DashboardFilterValues) => void
  onRefresh: () => void
  countries: FilterOption[]
  sites: FilterOption[]
  departments: FilterOption[]
  loading?: boolean
}

const periodOptions = [
  { value: "this_month", label: "This Month" },
  { value: "last_month", label: "Last Month" },
  { value: "this_quarter", label: "This Quarter" },
  { value: "last_quarter", label: "Last Quarter" },
  { value: "this_year", label: "This Year" },
  { value: "last_year", label: "Last Year" },
  { value: "custom", label: "Custom Range" },
]

export function DashboardFilters({
  value,
  onChange,
  onRefresh,
  countries,
  sites,
  departments,
  loading,
}: DashboardFiltersProps) {
  const [customDateStart, setCustomDateStart] = React.useState<Date>()
  const [customDateEnd, setCustomDateEnd] = React.useState<Date>()

  const handlePeriodChange = (period: string) => {
    const today = new Date()
    let periodStart: Date | undefined
    let periodEnd: Date | undefined

    switch (period) {
      case "this_month":
        periodStart = startOfMonth(today)
        periodEnd = endOfMonth(today)
        break
      case "last_month":
        const lastMonth = subMonths(today, 1)
        periodStart = startOfMonth(lastMonth)
        periodEnd = endOfMonth(lastMonth)
        break
      case "this_quarter":
        const quarterStart = new Date(today.getFullYear(), Math.floor(today.getMonth() / 3) * 3, 1)
        periodStart = quarterStart
        periodEnd = new Date(today.getFullYear(), quarterStart.getMonth() + 2, endOfMonth(quarterStart).getDate())
        break
      case "this_year":
        periodStart = startOfYear(today)
        periodEnd = endOfYear(today)
        break
      case "last_year":
        const lastYear = subYears(today, 1)
        periodStart = startOfYear(lastYear)
        periodEnd = endOfYear(lastYear)
        break
      case "custom":
        periodStart = customDateStart
        periodEnd = customDateEnd
        break
      default:
        break
    }

    onChange({
      ...value,
      period,
      periodStart,
      periodEnd,
    })
  }

  const activeFiltersCount = [
    value.countryId,
    value.siteId,
    value.departmentId,
  ].filter(Boolean).length

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex flex-wrap items-center gap-3">
          {/* Period Selector */}
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <Select
              value={value.period}
              onValueChange={handlePeriodChange}
              disabled={loading}
            >
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="Select period" />
              </SelectTrigger>
              <SelectContent>
                {periodOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Custom Date Range */}
          {value.period === "custom" && (
            <div className="flex items-center gap-2">
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" size="sm" className="w-[130px]">
                    {value.periodStart ? format(value.periodStart, "MMM d, yyyy") : "Start date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <CalendarComponent
                    mode="single"
                    selected={value.periodStart}
                    onSelect={(date) => {
                      setCustomDateStart(date)
                      onChange({ ...value, periodStart: date })
                    }}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              <span className="text-muted-foreground">to</span>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" size="sm" className="w-[130px]">
                    {value.periodEnd ? format(value.periodEnd, "MMM d, yyyy") : "End date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <CalendarComponent
                    mode="single"
                    selected={value.periodEnd}
                    onSelect={(date) => {
                      setCustomDateEnd(date)
                      onChange({ ...value, periodEnd: date })
                    }}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
          )}

          <div className="h-6 w-px bg-border" />

          {/* Country Filter */}
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-muted-foreground" />
            <Select
              value={value.countryId || "all"}
              onValueChange={(val) => 
                onChange({ ...value, countryId: val === "all" ? undefined : val })
              }
              disabled={loading}
            >
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="All Countries" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Countries</SelectItem>
                {countries.map((country) => (
                  <SelectItem key={country.id} value={country.id}>
                    {country.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Site Filter */}
          <div className="flex items-center gap-2">
            <Building2 className="h-4 w-4 text-muted-foreground" />
            <Select
              value={value.siteId || "all"}
              onValueChange={(val) => 
                onChange({ ...value, siteId: val === "all" ? undefined : val })
              }
              disabled={loading}
            >
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="All Sites" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Sites</SelectItem>
                {sites.map((site) => (
                  <SelectItem key={site.id} value={site.id}>
                    {site.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Department Filter */}
          <div className="flex items-center gap-2">
            <Layers className="h-4 w-4 text-muted-foreground" />
            <Select
              value={value.departmentId || "all"}
              onValueChange={(val) => 
                onChange({ ...value, departmentId: val === "all" ? undefined : val })
              }
              disabled={loading}
            >
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="All Departments" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Departments</SelectItem>
                {departments.map((dept) => (
                  <SelectItem key={dept.id} value={dept.id}>
                    {dept.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Active Filters Badge */}
          {activeFiltersCount > 0 && (
            <Badge variant="secondary" className="gap-1">
              {activeFiltersCount} filter{activeFiltersCount > 1 ? "s" : ""} active
            </Badge>
          )}

          {/* Refresh Button */}
          <Button
            variant="outline"
            size="icon"
            onClick={onRefresh}
            disabled={loading}
            className="ml-auto"
          >
            <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} />
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

// Export filter options type for use in other components
export type { FilterOption }
