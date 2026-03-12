"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { CalendarDays, TrendingUp, AlertCircle } from "lucide-react";
import type { LeaveBalanceWithRelations } from "@/services/leave-service";

interface BalanceCardProps {
  balance: LeaveBalanceWithRelations;
  showEmployee?: boolean;
  className?: string;
}

export function BalanceCard({ balance, showEmployee = false, className }: BalanceCardProps) {
  const percentage = balance.entitled > 0 
    ? Math.min(100, (balance.used / balance.entitled) * 100) 
    : 0;
  
  const isLowBalance = balance.remaining <= 5 && balance.remaining > 0;
  const isExhausted = balance.remaining <= 0;

  return (
    <Card className={className}>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium">
            {balance.leaveType.name}
          </CardTitle>
          {isExhausted ? (
            <AlertCircle className="h-4 w-4 text-red-500" />
          ) : isLowBalance ? (
            <AlertCircle className="h-4 w-4 text-amber-500" />
          ) : (
            <CalendarDays className="h-4 w-4 text-muted-foreground" />
          )}
        </div>
        {showEmployee && (
          <p className="text-xs text-muted-foreground">
            {balance.employee.firstName} {balance.employee.lastName}
          </p>
        )}
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="grid grid-cols-3 gap-2 text-center">
          <div>
            <p className="text-2xl font-bold text-emerald-600">{balance.entitled}</p>
            <p className="text-xs text-muted-foreground">Entitled</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-orange-600">{balance.used}</p>
            <p className="text-xs text-muted-foreground">Used</p>
          </div>
          <div>
            <p className={`text-2xl font-bold ${isExhausted ? 'text-red-600' : isLowBalance ? 'text-amber-600' : 'text-green-600'}`}>
              {balance.remaining}
            </p>
            <p className="text-xs text-muted-foreground">Remaining</p>
          </div>
        </div>
        
        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Utilization</span>
            <span className="font-medium">{percentage.toFixed(0)}%</span>
          </div>
          <Progress 
            value={percentage} 
            className={`h-2 ${isExhausted ? 'bg-red-100' : isLowBalance ? 'bg-amber-100' : ''}`}
          />
        </div>
        
        {balance.carriedOver > 0 && (
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <TrendingUp className="h-3 w-3" />
            <span>{balance.carriedOver} days carried over from previous year</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

interface BalanceCardSkeletonProps {
  className?: string;
}

export function BalanceCardSkeleton({ className }: BalanceCardSkeletonProps) {
  return (
    <Card className={className}>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className="h-4 w-20 animate-pulse rounded bg-muted" />
          <div className="h-4 w-4 animate-pulse rounded bg-muted" />
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="grid grid-cols-3 gap-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="text-center">
              <div className="mx-auto h-8 w-8 animate-pulse rounded bg-muted" />
              <div className="mx-auto mt-1 h-3 w-12 animate-pulse rounded bg-muted" />
            </div>
          ))}
        </div>
        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <div className="h-3 w-16 animate-pulse rounded bg-muted" />
            <div className="h-3 w-8 animate-pulse rounded bg-muted" />
          </div>
          <div className="h-2 w-full animate-pulse rounded bg-muted" />
        </div>
      </CardContent>
    </Card>
  );
}
