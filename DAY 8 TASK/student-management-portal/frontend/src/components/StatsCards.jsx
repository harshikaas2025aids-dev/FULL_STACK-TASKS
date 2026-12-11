import { Award, Building2, UserCheck, Users } from 'lucide-react';

const StatsCards = ({ stats }) => {
  const cards = [
    {
      label: 'Total Students',
      value: stats.totalStudents ?? 0,
      icon: Users,
      tone: 'indigo',
    },
    {
      label: 'Active Students',
      value: stats.activeStudents ?? 0,
      icon: UserCheck,
      tone: 'green',
    },
    {
      label: 'Average GPA',
      value: Number(stats.averageGpa ?? 0).toFixed(2),
      icon: Award,
      tone: 'amber',
    },
    {
      label: 'Departments',
      value: stats.departments?.length ?? 0,
      icon: Building2,
      tone: 'sky',
    },
  ];

  return (
    <section className="stats-grid" aria-label="Student Summary Metrics">
      {cards.map(({ label, value, icon: Icon, tone }) => (
        <article key={label} className="stat-card">
          <div>
            <p className="stat-label">{label}</p>
            <p className="stat-value">{value}</p>
          </div>
          <div className={`stat-icon ${tone}`}>
            <Icon size={20} />
          </div>
        </article>
      ))}
    </section>
  );
};

export default StatsCards;
