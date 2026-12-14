import { BellRing, CalendarClock, Layers, TrendingUp } from 'lucide-react';

export function StatsOverview({ stats }) {
  const cards = [
    {
      label: 'Active Pipeline',
      value: stats?.active ?? 0,
      sub: `${stats?.total ?? 0} total tracked`,
      icon: Layers,
      tone: '',
    },
    {
      label: 'Upcoming Interviews',
      value: stats?.upcomingInterviews ?? 0,
      sub: `${stats?.byStatus?.interview ?? 0} in interview stage`,
      icon: CalendarClock,
      tone: '',
    },
    {
      label: 'Conversion Rate',
      value: `${stats?.conversionRate ?? 0}%`,
      sub: `${stats?.byStatus?.offer ?? 0} offer(s) received`,
      icon: TrendingUp,
      tone: 'success',
    },
    {
      label: 'Follow-ups Due',
      value: stats?.followUpsDue ?? 0,
      sub: 'Due today or overdue',
      icon: BellRing,
      tone: stats?.followUpsDue > 0 ? 'warning' : '',
    },
  ];

  return (
    <section className="stats-grid" aria-label="Pipeline metrics">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div key={card.label} className="stat-card">
            <div>
              <div className="stat-label">{card.label}</div>
              <div className="stat-value">{card.value}</div>
              <div className="stat-sub">{card.sub}</div>
            </div>
            <div className={`stat-icon ${card.tone}`}>
              <Icon size={18} />
            </div>
          </div>
        );
      })}
    </section>
  );
}
