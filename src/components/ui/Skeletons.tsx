import React from 'react';

function Bone({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`rounded-lg bg-[var(--bg-subtle)] animate-pulse motion-reduce:animate-none ${className}`}
    />
  );
}

export function PageHeaderSkeleton() {
  return (
    <div className="space-y-2">
      <Bone className="h-3 w-28" />
      <Bone className="h-7 w-64" />
      <Bone className="h-3.5 w-96 max-w-full" />
    </div>
  );
}

export function MetricCardSkeleton() {
  return (
    <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5 space-y-3">
      <div className="flex items-center justify-between">
        <Bone className="h-3.5 w-24" />
        <Bone className="h-7 w-10" />
      </div>
      <Bone className="h-1.5 w-full rounded-full" />
      <Bone className="h-3 w-32" />
    </div>
  );
}

export function ChartSkeleton() {
  return (
    <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 space-y-4">
      <div className="flex items-center justify-between">
        <Bone className="h-4 w-36" />
        <Bone className="h-6 w-20 rounded-md" />
      </div>
      <div className="h-40 flex items-end gap-2 pt-4">
        {[40, 65, 50, 80, 60, 90, 72].map((h, i) => (
          <div key={i} className="flex-1 rounded-t-md bg-[var(--bg-subtle)] animate-pulse motion-reduce:animate-none" style={{ height: `${h}%` }} />
        ))}
      </div>
    </div>
  );
}

export function TableRowSkeleton() {
  return (
    <div className="flex items-center justify-between p-3.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)]">
      <div className="space-y-1.5 flex-1 pr-4">
        <Bone className="h-3.5 w-48 max-w-full" />
        <Bone className="h-3 w-64 max-w-full" />
      </div>
      <Bone className="h-7 w-20 rounded-lg shrink-0" />
    </div>
  );
}

export function TableSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="space-y-2.5">
      {Array.from({ length: rows }).map((_, i) => (
        <TableRowSkeleton key={i} />
      ))}
    </div>
  );
}

export function SidebarSkeleton() {
  return (
    <div className="p-4 space-y-6">
      <Bone className="h-6 w-32" />
      <Bone className="h-14 w-full rounded-xl" />
      <div className="space-y-2">
        <Bone className="h-3 w-20" />
        <Bone className="h-9 w-full rounded-xl" />
        <Bone className="h-9 w-full rounded-xl" />
        <Bone className="h-9 w-full rounded-xl" />
      </div>
    </div>
  );
}

export function WebsiteCardSkeleton() {
  return (
    <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="flex items-center gap-4">
        <Bone className="w-11 h-11 rounded-xl shrink-0" />
        <div className="space-y-2">
          <Bone className="h-5 w-44" />
          <Bone className="h-3 w-64 max-w-full" />
        </div>
      </div>
      <div className="flex gap-2">
        <Bone className="h-9 w-24 rounded-xl" />
        <Bone className="h-9 w-32 rounded-xl" />
      </div>
    </div>
  );
}

export function RecommendationSkeleton() {
  return (
    <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 space-y-4">
      <Bone className="h-4 w-44" />
      <TableSkeleton rows={3} />
    </div>
  );
}

export function AuditResultsSkeleton() {
  return (
    <div className="space-y-5">
      <div className="grid sm:grid-cols-4 gap-4">
        <MetricCardSkeleton />
        <MetricCardSkeleton />
        <MetricCardSkeleton />
        <MetricCardSkeleton />
      </div>
      <RecommendationSkeleton />
    </div>
  );
}

export function ReportSkeleton() {
  return (
    <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 space-y-5">
      <PageHeaderSkeleton />
      <ChartSkeleton />
      <TableSkeleton rows={4} />
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading dashboard">
      <WebsiteCardSkeleton />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCardSkeleton />
        <MetricCardSkeleton />
        <MetricCardSkeleton />
        <MetricCardSkeleton />
      </div>
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-6">
          <RecommendationSkeleton />
        </div>
        <div className="lg:col-span-5 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 space-y-4">
          <Bone className="h-4 w-40" />
          <Bone className="h-10 w-full" />
          <Bone className="h-10 w-full" />
          <Bone className="h-10 w-3/4" />
        </div>
      </div>
    </div>
  );
}

export function ProfileSkeleton() {
  return (
    <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 space-y-6" aria-busy="true">
      <div className="flex items-center gap-4">
        <Bone className="w-14 h-14 rounded-2xl shrink-0" />
        <div className="space-y-2">
          <Bone className="h-8 w-32 rounded-lg" />
          <Bone className="h-3 w-48" />
        </div>
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <Bone className="h-14 w-full rounded-xl" />
        <Bone className="h-14 w-full rounded-xl" />
        <Bone className="h-14 w-full rounded-xl" />
        <Bone className="h-14 w-full rounded-xl" />
      </div>
      <Bone className="h-10 w-28 rounded-xl" />
    </div>
  );
}

export function SettingsSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true">
      <PageHeaderSkeleton />
      <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 space-y-4">
        <div className="grid sm:grid-cols-3 gap-3">
          <Bone className="h-16 rounded-xl" />
          <Bone className="h-16 rounded-xl" />
          <Bone className="h-16 rounded-xl" />
        </div>
        <Bone className="h-12 w-full rounded-xl" />
      </div>
    </div>
  );
}

export function EditorSkeleton() {
  return (
    <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5 space-y-4">
      <Bone className="h-4 w-32" />
      <Bone className="h-24 w-full rounded-xl" />
      <div className="flex gap-2">
        <Bone className="h-9 w-28 rounded-xl" />
        <Bone className="h-9 w-24 rounded-xl" />
      </div>
    </div>
  );
}

export function FormSkeleton() {
  return (
    <div className="space-y-4">
      <Bone className="h-12 w-full rounded-xl" />
      <Bone className="h-12 w-full rounded-xl" />
      <Bone className="h-10 w-36 rounded-xl" />
    </div>
  );
}

export function ActivityTimelineSkeleton() {
  return (
    <div className="space-y-2.5">
      <Bone className="h-10 w-full rounded-lg" />
      <Bone className="h-10 w-full rounded-lg" />
      <Bone className="h-10 w-5/6 rounded-lg" />
    </div>
  );
}

export function SearchResultsSkeleton() {
  return <TableSkeleton rows={3} />;
}
