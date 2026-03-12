"use client"

import * as React from "react"
import { Line, LineChart, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Area, AreaChart } from "recharts"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { Skeleton } from "@/components/ui/skeleton"
import type { HeadcountData } from "@/services/dashboard-service"

interface HeadcountChartProps {
  data: HeadcountData[] | null
  loading?: boolean
}

const chartConfig = {
  count: {
    label: "Employees",
    color: "#f97316",
  },
} satisfies ChartConfig

export function HeadcountChart({ data, loading }: HeadcountChartProps) {
  if (loading || !data) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-4 w-60" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-[300px] w-full" />
        </CardContent>
      </Card>
    )
  }

  // Calculate trend
  const firstValue = data[0]?.count || 0
  const lastValue = data[data.length - 1]?.count || 0
  const trend = lastValue - firstValue
  const trendPercent = firstValue > 0 ? ((trend / firstValue) * 100).toFixed(1) : "0"

  return (
    <Card>
      <CardHeader>
        <CardTitle>Headcount Evolution</CardTitle>
        <CardDescription>
          Workforce trend over the last 12 months
          {trend !== 0 && (
            <span className={`ml-2 ${trend > 0 ? "text-emerald-600" : "text-rose-600"}`}>
              ({trend > 0 ? "+" : ""}{trend} employees, {trend > 0 ? "+" : ""}{trendPercent}%)
            </span>
          )}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-[300px]">
          <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#f97316" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis
              dataKey="month"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              className="text-xs"
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              className="text-xs"
              tickFormatter={(value) => `${value}`}
            />
            <ChartTooltip
              content={<ChartTooltipContent />}
              labelFormatter={(value) => `Month: ${value}`}
            />
            <Area
              type="monotone"
              dataKey="count"
              stroke="#f97316"
              strokeWidth={2}
              fill="url(#colorCount)"
              dot={false}
              activeDot={{ r: 6, strokeWidth: 0 }}
            />
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
