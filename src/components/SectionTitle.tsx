import type { LucideIcon } from 'lucide-react';

interface SectionTitleProps {
  icon?: LucideIcon;
  title: string;
  accent: string;
  subtitle: string;
  centered?: boolean;
}

export function SectionTitle({ icon: Icon, title, accent, subtitle, centered }: SectionTitleProps) {
  return (
    <section className={centered ? 'section-title centered' : 'section-title'}>
      {Icon ? <span className="title-icon"><Icon size={30} /></span> : null}
      <h1>{title} <span>{accent}</span></h1>
      <p>{subtitle}</p>
    </section>
  );
}
