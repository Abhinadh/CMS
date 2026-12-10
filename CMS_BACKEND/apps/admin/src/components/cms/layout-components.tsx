"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  AlertCircle, 
  Inbox, 
  Loader2, 
  RefreshCw 
} from "lucide-react";

/**
 * PageTitle component
 */
export function PageTitle({ className, children, ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h1
      data-slot="page-title"
      className={cn(
        "text-2xl font-bold tracking-tight text-foreground sm:text-3xl font-sans",
        className
      )}
      {...props}
    >
      {children}
    </h1>
  );
}

/**
 * PageHeader component
 */
interface PageHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string;
  description?: string;
  actions?: React.ReactNode;
}

export function PageHeader({ title, description, actions, className, children, ...props }: PageHeaderProps) {
  return (
    <div
      data-slot="page-header"
      className={cn(
        "flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-border pb-5 mb-6",
        className
      )}
      {...props}
    >
      <div className="space-y-1">
        <PageTitle>{title}</PageTitle>
        {description && (
          <p className="text-sm text-muted-foreground">{description}</p>
        )}
      </div>
      {actions && <div className="flex items-center gap-2 flex-wrap">{actions}</div>}
      {children}
    </div>
  );
}

/**
 * SectionHeader component
 */
interface SectionHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string;
  description?: string;
  actions?: React.ReactNode;
}

export function SectionHeader({ title, description, actions, className, ...props }: SectionHeaderProps) {
  return (
    <div
      data-slot="section-header"
      className={cn(
        "flex items-center justify-between border-b border-border pb-3 mb-4",
        className
      )}
      {...props}
    >
      <div className="space-y-0.5">
        <h2 className="text-lg font-semibold tracking-tight text-foreground">{title}</h2>
        {description && (
          <p className="text-xs text-muted-foreground">{description}</p>
        )}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}

/**
 * CardContainer component with premium custom shadows
 */
export function CardContainer({ className, children, ...props }: React.ComponentProps<typeof Card>) {
  return (
    <Card data-slot="card-container" className={cn("card-premium-shadow bg-card border-border", className)} {...props}>
      <CardContent className="p-6">{children}</CardContent>
    </Card>
  );
}

/**
 * EmptyState component
 */
interface EmptyStateProps extends React.HTMLAttributes<HTMLDivElement> {
  title?: string;
  description?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
}

export function EmptyState({
  title = "No data found",
  description = "There are no items to display in this list.",
  icon = <Inbox className="h-10 w-10 text-muted-foreground/60" />,
  action,
  className,
  ...props
}: EmptyStateProps) {
  return (
    <div
      data-slot="empty-state"
      className={cn(
        "flex flex-col items-center justify-center text-center p-12 border border-dashed border-border rounded-xl bg-muted/20 animate-fade-in",
        className
      )}
      {...props}
    >
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted mb-4">
        {icon}
      </div>
      <h3 className="text-base font-semibold text-foreground mb-1">{title}</h3>
      <p className="text-sm text-muted-foreground max-w-sm mb-6">{description}</p>
      {action && <div>{action}</div>}
    </div>
  );
}

/**
 * LoadingState component
 */
interface LoadingStateProps extends React.HTMLAttributes<HTMLDivElement> {
  message?: string;
}

export function LoadingState({ message = "Loading content...", className, ...props }: LoadingStateProps) {
  return (
    <div
      data-slot="loading-state"
      className={cn(
        "flex flex-col items-center justify-center p-12 text-center animate-pulse",
        className
      )}
      {...props}
    >
      <Loader2 className="h-8 w-8 text-primary animate-spin mb-3" />
      <p className="text-sm text-muted-foreground">{message}</p>
    </div>
  );
}

/**
 * ErrorState component
 */
interface ErrorStateProps extends React.HTMLAttributes<HTMLDivElement> {
  title?: string;
  message?: string;
  onRetry?: () => void;
}

export function ErrorState({
  title = "Something went wrong",
  message = "We encountered an error while trying to fetch the content.",
  onRetry,
  className,
  ...props
}: ErrorStateProps) {
  return (
    <div
      data-slot="error-state"
      className={cn(
        "flex flex-col items-center justify-center p-8 text-center border border-destructive/20 rounded-xl bg-destructive/5 animate-fade-in",
        className
      )}
      {...props}
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 mb-4">
        <AlertCircle className="h-6 w-6 text-destructive" />
      </div>
      <h3 className="text-base font-semibold text-foreground mb-1">{title}</h3>
      <p className="text-sm text-muted-foreground max-w-sm mb-6">{message}</p>
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry} className="gap-1.5 border-destructive/20 hover:bg-destructive/10 hover:text-destructive">
          <RefreshCw className="h-3.5 w-3.5" />
          Retry Request
        </Button>
      )}
    </div>
  );
}

/**
 * StatusBadge component
 */
interface StatusBadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  status: "Draft" | "In Review" | "Published" | "Archived" | "Success" | "Warning" | "Error" | "Info" | string;
}

export function StatusBadge({ status, className, ...props }: StatusBadgeProps) {
  let badgeClass = "";
  const normalizedStatus = (status || "").toLowerCase();
  
  switch (normalizedStatus) {
    case "published":
    case "success":
    case "active":
      badgeClass = "bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400 hover:bg-emerald-500/15 border-emerald-500/20";
      break;
    case "in review":
    case "warning":
    case "inactive":
      badgeClass = "bg-amber-500/10 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400 hover:bg-amber-500/15 border-amber-500/20";
      break;
    case "draft":
    case "info":
      badgeClass = "bg-blue-500/10 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400 hover:bg-blue-500/15 border-blue-500/20";
      break;
    case "archived":
    case "error":
    case "suspended":
      badgeClass = "bg-rose-500/10 text-rose-600 dark:bg-rose-500/20 dark:text-rose-400 hover:bg-rose-500/15 border-rose-500/20";
      break;
    default:
      badgeClass = "bg-slate-500/10 text-slate-600 dark:bg-slate-500/20 dark:text-slate-400 hover:bg-slate-500/15 border-slate-500/20";
  }

  const formattedLabel = status
    .split(" ")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(" ");

  return (
    <Badge variant="outline" data-slot="status-badge" className={cn("px-2 py-0.5 font-medium rounded-full text-xs transition-colors", badgeClass, className)} {...props}>
      {formattedLabel}
    </Badge>
  );
}

/**
 * Toolbar component
 */
export function Toolbar({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-slot="toolbar"
      className={cn(
        "flex flex-wrap items-center justify-between gap-4 p-4 border border-border rounded-xl bg-card shadow-sm",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

/**
 * FilterBar component
 */
export function FilterBar({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-slot="filter-bar"
      className={cn(
        "flex flex-col gap-3 sm:flex-row sm:items-center w-full sm:w-auto",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
