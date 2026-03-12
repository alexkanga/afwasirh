"use client"

import * as React from "react"
import { Pie, PieChart, Cell, Bar, BarChart, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Label } from "recharts"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { Skeleton } from "@/components/ui/skeleton"
import type { DistributionData } from "@/services/dashboard-service"

interface DistributionChartsProps {
  genderData: DistributionData[] | null
  departmentData: DistributionData[] | null
  countryData: DistributionData[] | null
  categoryData: DistributionData[] | null
  loading?: boolean
}

const genderChartConfig = {
  Male: { label: "Male", color: "#3b82f6" },
  Female: { label: "Female", color: "#ec4899" },
  Other: { label: "Other", color: "#8b5cf6" },
} satisfies ChartConfig

const categoryChartConfig = {
  PERMANENT: { label: "Permanent", color: "#f97316" },
  TEMPORARY: { label: "Temporary", color: "#22c55e" },
  CONSULTANT: { label: "Consultant", color: "#06b6d4" },
  INTERN: { label: "Intern", color: "#eab308" },
  VOLUNTEER: { label: "Volunteer", color: "#a855f7" },
} satisfies ChartConfig

export function DistributionCharts({
  genderData,
  departmentData,
  countryData,
  categoryData,
  loading,
}: DistributionChartsProps) {
  if (loading) {
    return (
      <div className="grid gap-4 md:grid-cols-2">
        {Array.from({ length: 2 }).map((_, i) => (
          <Card key={i}>
            <CardHeader>
              <Skeleton className="h-6 w-40" />
              <Skeleton className="h-4 w-60" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-[250px] w-full" />
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {/* Gender Distribution - Pie Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Gender Distribution</CardTitle>
          <CardDescription>Workforce breakdown by gender</CardDescription>
        </CardHeader>
        <CardContent>
          {genderData && genderData.length > 0 ? (
            <ChartContainer config={genderChartConfig} className="h-[250px]">
              <PieChart>
                <Pie
                  data={genderData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={2}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  labelLine={false}
                >
                  {genderData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <ChartTooltip content={<ChartTooltipContent />} />
                <ChartLegend content={<ChartLegendContent nameKey="name" />} />
              </PieChart>
            </ChartContainer>
          ) : (
            <div className="h-[250px] flex items-center justify-center text-muted-foreground">
              No data available
            </div>
          )}
        </CardContent>
      </Card>

      {/* Employment Category - Donut Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Employment Category</CardTitle>
          <CardDescription>Workforce breakdown by contract type</CardDescription>
        </CardHeader>
        <CardContent>
          {categoryData && categoryData.length > 0 ? (
            <ChartContainer config={categoryChartConfig} className="h-[250px]">
              <PieChart>
                <Pie
                  data={categoryData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={2}
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                  <Label
                    position="center"
                    content={({ viewBox }) => {
                      if (viewBox && "cx" in viewBox && "cy" in viewBox) {
                        const total = categoryData.reduce((sum, item) => sum + item.value, 0)
                        return (
                          <text
                            x={viewBox.cx}
                            y={viewBox.cy}
                            textAnchor="middle"
                            dominantBaseline="middle"
                          >
                            <tspan
                              x={viewBox.cx}
                              y={viewBox.cy}
                              className="fill-foreground text-2xl font-bold"
                            >
                              {total}
                            </tspan>
                            <tspan
                              x={viewBox.cx}
                              y={viewBox.cy + 20}
                              className="fill-muted-foreground text-xs"
                            >
                              Total
                            </tspan>
                          </text>
                        )
                      }
                      return null
                    }}
                  />
                </Pie>
                <ChartTooltip content={<ChartTooltipContent />} />
                <ChartLegend content={<ChartLegendContent nameKey="name" />} />
              </PieChart>
            </ChartContainer>
          ) : (
            <div className="h-[250px] flex items-center justify-center text-muted-foreground">
              No data available
            </div>
          )}
        </CardContent>
      </Card>

      {/* Department Distribution - Bar Chart */}
      <Card className="md:col-span-2">
        <CardHeader>
          <CardTitle>Employees by Department</CardTitle>
          <CardDescription>Top 5 departments by headcount</CardDescription>
        </CardHeader>
        <CardContent>
          {departmentData && departmentData.length > 0 ? (
            <ChartContainer config={{}} className="h-[250px]">
              <BarChart data={departmentData} layout="vertical" margin={{ top: 0, right: 0, left: 80, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" horizontal={false} />
                <XAxis type="number" tickLine={false} axisLine={false} className="text-xs" />
                <YAxis
                  type="category"
                  dataKey="name"
                  tickLine={false}
                  axisLine={false}
                  className="text-xs"
                  width={70}
                />
                <ChartTooltip
                  content={<ChartTooltipContent />}
                  cursor={{ fill: "hsl(var(--muted))" }}
                />
                <Bar dataKey="value" radius={4}>
                  {departmentData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ChartContainer>
          ) : (
            <div className="h-[250px] flex items-center justify-center text-muted-foreground">
              No data available
            </div>
          )}
        </CardContent>
      </Card>

      {/* Country Distribution - Bar Chart */}
      <Card className="md:col-span-2">
        <CardHeader>
          <CardTitle>Employees by Country</CardTitle>
          <CardDescription>Geographic distribution of workforce</CardDescription>
        </CardHeader>
        <CardContent>
          {countryData && countryData.length > 0 ? (
            <ChartContainer config={{}} className="h-[250px]">
              <BarChart data={countryData} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" vertical={false} />
                <XAxis
                  dataKey="name"
                  tickLine={false}
                  axisLine={false}
                  className="text-xs"
                  angle={-45}
                  textAnchor="end"
                  height={60}
                />
                <YAxis tickLine={false} axisLine={false} className="text-xs" />
                <ChartTooltip
                  content={<ChartTooltipContent />}
                  cursor={{ fill: "hsl(var(--muted))" }}
                />
                <Bar dataKey="value" radius={4}>
                  {countryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ChartContainer>
          ) : (
            <div className="h-[250px] flex items-center justify-center text-muted-foreground">
              No data available
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
