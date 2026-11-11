import * as React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface Metric {
  label: string;
  value: string;
}

export function MetricGrid({ metrics }: { metrics: Metric[] }) {
  return (
    <div className="my-6 grid grid-cols-1 sm:grid-cols-3 gap-4 not-prose">
      {metrics.map((m) => (
        <Card key={m.label} className="bg-card/80">
          <CardContent className="p-4">
            <p className="text-[11px] uppercase tracking-wider text-muted-foreground mb-1">
              {m.label}
            </p>
            <p className="font-headline text-lg font-bold text-primary">{m.value}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export function TechCallout({
  title,
  badge,
  children,
}: {
  title: string;
  badge?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="my-6 rounded-2xl border border-primary/20 bg-brand-50/50 dark:bg-brand-900/20 p-5 not-prose">
      <div className="flex items-center gap-2 mb-2">
        <span className="font-headline font-semibold text-sm text-foreground">{title}</span>
        {badge && <Badge variant="brand">{badge}</Badge>}
      </div>
      <div className="text-sm text-muted-foreground leading-relaxed">{children}</div>
    </div>
  );
}
