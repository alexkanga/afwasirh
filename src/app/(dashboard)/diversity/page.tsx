"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import {
  Users,
  UserCheck,
  UserX,
  TrendingUp,
  Briefcase,
  GraduationCap,
  Globe,
} from "lucide-react";

interface DiversityStats {
  totalEmployees: number;
  genderDistribution: { name: string; value: number }[];
  womenInLeadership: number;
  womenInTechnical: number;
  averageSalaryGap: number;
  promotionRateWomen: number;
  promotionRateMen: number;
  trainingAccessWomen: number;
  trainingAccessMen: number;
  byRegion: { name: string; men: number; women: number }[];
  byAgeGroup: { name: string; count: number }[];
  byNationality: { name: string; value: number }[];
}

const COLORS = ["#f97316", "#10b981", "#06b6d4", "#8b5cf6", "#ec4899"];

export default function DiversityPage() {
  const [stats, setStats] = useState<DiversityStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate API call - in production, this would fetch from /api/diversity
    setTimeout(() => {
      setStats({
        totalEmployees: 61,
        genderDistribution: [
          { name: "Women", value: 40 },
          { name: "Men", value: 21 },
        ],
        womenInLeadership: 45,
        womenInTechnical: 38,
        averageSalaryGap: 8,
        promotionRateWomen: 12,
        promotionRateMen: 15,
        trainingAccessWomen: 68,
        trainingAccessMen: 72,
        byRegion: [
          { name: "West Africa", men: 15, women: 18 },
          { name: "East Africa", men: 3, women: 8 },
          { name: "Central Africa", men: 2, women: 6 },
          { name: "North Africa", men: 1, women: 3 },
          { name: "Southern Africa", men: 0, women: 5 },
        ],
        byAgeGroup: [
          { name: "25-30", count: 12 },
          { name: "31-35", count: 18 },
          { name: "36-40", count: 15 },
          { name: "41-45", count: 8 },
          { name: "46-50", count: 5 },
          { name: "51+", count: 3 },
        ],
        byNationality: [
          { name: "Senegalese", value: 25 },
          { name: "Cameroonian", value: 12 },
          { name: "Kenyan", value: 10 },
          { name: "South African", value: 5 },
          { name: "Other", value: 9 },
        ],
      });
      setIsLoading(false);
    }, 500);
  }, []);

  if (isLoading) {
    return <DiversitySkeleton />;
  }

  if (!stats) return null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          Diversity & Inclusion
        </h1>
        <p className="text-muted-foreground">
          Gender equality and diversity metrics
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Women in Workforce
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {((stats.genderDistribution[0].value / stats.totalEmployees) * 100).toFixed(0)}%
            </div>
            <p className="text-xs text-muted-foreground">
              {stats.genderDistribution[0].value} of {stats.totalEmployees} employees
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Women in Leadership
            </CardTitle>
            <Briefcase className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.womenInLeadership}%</div>
            <Progress value={stats.womenInLeadership} className="mt-2" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Women in Technical Roles
            </CardTitle>
            <GraduationCap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.womenInTechnical}%</div>
            <Progress value={stats.womenInTechnical} className="mt-2" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Salary Gap (M-F)
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.averageSalaryGap}%</div>
            <p className="text-xs text-muted-foreground">
              Target: &lt;5%
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 1 */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Gender Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Gender Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats.genderDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                    label={({ name, percent }) =>
                      `${name}: ${(percent * 100).toFixed(0)}%`
                    }
                  >
                    {stats.genderDistribution.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={entry.name === "Women" ? "#ec4899" : "#3b82f6"}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* By Region */}
        <Card>
          <CardHeader>
            <CardTitle>Gender by African Region</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.byRegion}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" fontSize={12} />
                  <YAxis fontSize={12} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="women" name="Women" fill="#ec4899" />
                  <Bar dataKey="men" name="Men" fill="#3b82f6" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 2 */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Age Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Age Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.byAgeGroup}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" fontSize={12} />
                  <YAxis fontSize={12} />
                  <Tooltip />
                  <Bar dataKey="count" name="Employees" fill="#f97316" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Nationality */}
        <Card>
          <CardHeader>
            <CardTitle>Employee Nationalities</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats.byNationality}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    dataKey="value"
                    label={({ name, percent }) =>
                      `${name}: ${(percent * 100).toFixed(0)}%`
                    }
                  >
                    {stats.byNationality.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Equality Metrics */}
      <Card>
        <CardHeader>
          <CardTitle>Equality Indicators</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 md:grid-cols-3">
            <div className="space-y-4">
              <h4 className="font-medium flex items-center gap-2">
                <TrendingUp className="h-4 w-4" />
                Promotion Rates
              </h4>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Women</span>
                  <span className="font-medium">{stats.promotionRateWomen}%</span>
                </div>
                <Progress value={stats.promotionRateWomen} className="h-2" />
                <div className="flex justify-between text-sm">
                  <span>Men</span>
                  <span className="font-medium">{stats.promotionRateMen}%</span>
                </div>
                <Progress value={stats.promotionRateMen} className="h-2" />
              </div>
              <p className="text-xs text-muted-foreground">
                Gap: {Math.abs(stats.promotionRateWomen - stats.promotionRateMen)}%
              </p>
            </div>

            <div className="space-y-4">
              <h4 className="font-medium flex items-center gap-2">
                <GraduationCap className="h-4 w-4" />
                Training Access
              </h4>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Women</span>
                  <span className="font-medium">{stats.trainingAccessWomen}%</span>
                </div>
                <Progress value={stats.trainingAccessWomen} className="h-2" />
                <div className="flex justify-between text-sm">
                  <span>Men</span>
                  <span className="font-medium">{stats.trainingAccessMen}%</span>
                </div>
                <Progress value={stats.trainingAccessMen} className="h-2" />
              </div>
              <p className="text-xs text-muted-foreground">
                Gap: {Math.abs(stats.trainingAccessWomen - stats.trainingAccessMen)}%
              </p>
            </div>

            <div className="space-y-4">
              <h4 className="font-medium flex items-center gap-2">
                <Globe className="h-4 w-4" />
                International Staff
              </h4>
              <div className="grid grid-cols-2 gap-4 text-center">
                <div>
                  <div className="text-2xl font-bold">12</div>
                  <p className="text-xs text-muted-foreground">International</p>
                </div>
                <div>
                  <div className="text-2xl font-bold">49</div>
                  <p className="text-xs text-muted-foreground">National</p>
                </div>
              </div>
              <p className="text-xs text-muted-foreground">
                {((12 / 61) * 100).toFixed(0)}% international staff
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function DiversitySkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-10 w-48" />
      <div className="grid gap-4 md:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <Card key={i}>
            <CardContent className="pt-6">
              <Skeleton className="h-16 w-full" />
            </CardContent>
          </Card>
        ))}
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {[...Array(4)].map((_, i) => (
          <Card key={i}>
            <CardContent className="pt-6">
              <Skeleton className="h-64 w-full" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
