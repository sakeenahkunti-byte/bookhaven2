import React, {useMemo} from 'react';
import {
  Award,
  BookOpenCheck,
  Compass,
  Flame,
  Library,
  Lock,
  ScrollText,
  Sparkles,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {AchievementStatus} from '../../types';
import {useBookhaven} from '../../context/BookhavenContext';
import {computeReadingStats} from '../../lib/stats';
import {formatReadableDate} from '../../lib/dates';

const ACHIEVEMENT_ICONS: Record<AchievementStatus['id'], React.ComponentType<{className?: string}>> = {
  first_chapter: BookOpenCheck,
  seven_day_scholar: Flame,
  century_reader: ScrollText,
  book_collector: Library,
  avid_reader: Award,
  knowledge_seeker: Compass,
};

export const StatisticsView: React.FC = () => {
  const {state, t, achievements} = useBookhaven();
  const isDark = state.settings.theme === 'dark';

  const stats = useMemo(
    () => computeReadingStats(state.books, state.readingLogs, state.settings.language),
    [state.books, state.readingLogs, state.settings.language]
  );

  const axisColor = isDark ? '#B7C0CE' : '#4E5B6E';
  const gridColor = isDark ? 'rgba(243,239,230,0.08)' : 'rgba(19,34,56,0.08)';
  const tooltipStyle = {
    backgroundColor: isDark ? '#121B2B' : '#FDFBF8',
    borderColor: isDark ? 'rgba(243,239,230,0.16)' : 'rgba(19,34,56,0.14)',
    color: isDark ? '#F4EFE7' : '#111B2E',
    borderRadius: 10,
    fontSize: 12,
  };

  return (
    <div className="space-y-10">
      <header>
        <h1 className="font-display text-3xl font-semibold tracking-tight">
          {t.statistics.title}
        </h1>
      </header>

      {/* Core Metrics */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {[
          {label: t.statistics.totalBooks, value: stats.totalBooks},
          {label: t.statistics.completed, value: stats.completedBooks},
          {label: t.statistics.currentlyReading, value: stats.currentlyReading},
          {label: t.statistics.totalPages, value: stats.totalPagesRead.toLocaleString()},
          {
            label: t.statistics.avgRating,
            value: stats.averageRating > 0 ? stats.averageRating.toFixed(1) : '—',
          },
          {label: t.statistics.activeProgress, value: `${stats.activeProgressPct}%`},
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-xl border border-[#111B2E]/10 bg-[#FDFBF8] p-4 dark:border-[#F4EFE7]/10 dark:bg-[#121B2B]"
          >
            <p className="text-xs text-[#111B2E]/60 dark:text-[#F4EFE7]/60">{item.label}</p>
            <p className="font-display mt-2 text-2xl font-semibold tabular-nums">{item.value}</p>
          </div>
        ))}
      </section>

      {/* Reading Streak Panel */}
      <section className="rounded-2xl border border-[#111B2E]/10 bg-[#FDFBF8] p-6 dark:border-[#F4EFE7]/10 dark:bg-[#121B2B]">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="flex items-center gap-2 font-display text-lg font-semibold">
              <Flame className="h-5 w-5 text-[#C6A979]" />
              {t.statistics.streakSection}
            </h2>
            <p className="mt-1 text-sm text-[#111B2E]/65 dark:text-[#F4EFE7]/65">
              {stats.streak.readToday ? t.home.streakActiveHint : t.home.gentleStreakHint}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-4">
            <div>
              <p className="text-xs text-[#111B2E]/55 dark:text-[#F4EFE7]/55">
                {t.statistics.currentStreak}
              </p>
              <p className="font-display mt-1 text-2xl font-semibold tabular-nums">
                {stats.streak.currentStreak}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#111B2E]/55 dark:text-[#F4EFE7]/55">
                {t.statistics.longestStreak}
              </p>
              <p className="font-display mt-1 text-2xl font-semibold tabular-nums">
                {stats.streak.longestStreak}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#111B2E]/55 dark:text-[#F4EFE7]/55">
                {t.statistics.activeDays}
              </p>
              <p className="font-display mt-1 text-2xl font-semibold tabular-nums">
                {stats.streak.totalActiveDays}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#111B2E]/55 dark:text-[#F4EFE7]/55">
                {t.statistics.pagesToday}
              </p>
              <p className="font-display mt-1 text-2xl font-semibold tabular-nums">
                {stats.pagesToday}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Monthly Reading Activity */}
        <section className="rounded-2xl border border-[#111B2E]/10 bg-[#FDFBF8] p-6 dark:border-[#F4EFE7]/10 dark:bg-[#121B2B]">
          <h2 className="font-display text-base font-semibold">{t.statistics.monthlyChart}</h2>
          <div className="mt-5 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.monthlyActivity} margin={{top: 6, right: 8, left: -16, bottom: 0}}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis dataKey="label" tick={{fill: axisColor, fontSize: 12}} axisLine={false} tickLine={false} />
                <YAxis tick={{fill: axisColor, fontSize: 12}} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar
                  dataKey="pages"
                  name={t.statistics.pagesLabel}
                  fill={isDark ? '#C6A979' : '#111B2E'}
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Genre Distribution */}
        <section className="rounded-2xl border border-[#111B2E]/10 bg-[#FDFBF8] p-6 dark:border-[#F4EFE7]/10 dark:bg-[#121B2B]">
          <h2 className="font-display text-base font-semibold">{t.statistics.genreChart}</h2>
          {stats.genreDistribution.length === 0 ? (
            <p className="mt-10 text-center text-sm text-[#111B2E]/55 dark:text-[#F4EFE7]/55">
              {t.statistics.noData}
            </p>
          ) : (
            <div className="mt-5 h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={stats.genreDistribution}
                  layout="vertical"
                  margin={{top: 4, right: 16, left: 10, bottom: 0}}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} horizontal={false} />
                  <XAxis type="number" allowDecimals={false} tick={{fill: axisColor, fontSize: 12}} axisLine={false} tickLine={false} />
                  <YAxis
                    type="category"
                    dataKey="genre"
                    width={110}
                    tick={{fill: axisColor, fontSize: 11}}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar
                    dataKey="count"
                    name={t.statistics.booksLabel}
                    fill={isDark ? '#4F8A70' : '#223F35'}
                    radius={[0, 6, 6, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        {/* Yearly Activity */}
        <section className="rounded-2xl border border-[#111B2E]/10 bg-[#FDFBF8] p-6 dark:border-[#F4EFE7]/10 dark:bg-[#121B2B]">
          <h2 className="font-display text-base font-semibold">{t.statistics.yearlyChart}</h2>
          <div className="mt-5 h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.yearlyActivity} margin={{top: 6, right: 8, left: -16, bottom: 0}}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis dataKey="year" tick={{fill: axisColor, fontSize: 12}} axisLine={false} tickLine={false} />
                <YAxis tick={{fill: axisColor, fontSize: 12}} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar
                  dataKey="pages"
                  name={t.statistics.pagesLabel}
                  fill="#C6A979"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Library Status Breakdown */}
        <section className="rounded-2xl border border-[#111B2E]/10 bg-[#FDFBF8] p-6 dark:border-[#F4EFE7]/10 dark:bg-[#121B2B]">
          <h2 className="font-display text-base font-semibold">{t.statistics.statusOverview}</h2>
          <div className="mt-5 space-y-4">
            {stats.statusBreakdown.map((item) => {
              const pct =
                stats.totalBooks > 0 ? Math.round((item.count / stats.totalBooks) * 100) : 0;
              return (
                <div key={item.status} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium">{t.status[item.status]}</span>
                    <span className="tabular-nums text-[#111B2E]/60 dark:text-[#F4EFE7]/60">
                      {item.count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#111B2E]/8 dark:bg-[#F4EFE7]/10">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        item.status === 'completed'
                          ? 'bg-[#223F35] dark:bg-[#4F8A70]'
                          : item.status === 'currently_reading'
                          ? 'bg-[#C6A979]'
                          : 'bg-[#111B2E]/35 dark:bg-[#EAE1D4]/35'
                      }`}
                      style={{width: `${pct}%`}}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Achievements */}
      <section className="space-y-4 border-t border-[#111B2E]/10 pt-8 dark:border-[#F4EFE7]/10">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 font-display text-xl font-semibold tracking-tight">
            <Sparkles className="h-5 w-5 text-[#C6A979]" />
            {t.statistics.achievementsTitle}
          </h2>
          <span className="text-xs font-medium tabular-nums text-[#111B2E]/60 dark:text-[#F4EFE7]/60">
            {achievements.filter((a) => a.unlocked).length} / {achievements.length}{' '}
            {t.statistics.unlocked}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {achievements.map((a) => {
            const Icon = ACHIEVEMENT_ICONS[a.id];
            const copy = t.achievements[a.id];
            const pct = Math.min(100, Math.round((a.progress / a.target) * 100));
            return (
              <div
                key={a.id}
                className={`rounded-2xl border p-5 transition-colors ${
                  a.unlocked
                    ? 'border-[#C6A979]/45 bg-[#FDFBF8] dark:border-[#C6A979]/40 dark:bg-[#121B2B]'
                    : 'border-[#111B2E]/10 bg-[#FDFBF8]/55 opacity-80 dark:border-[#F4EFE7]/10 dark:bg-[#0E1624]/70'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-xl ${
                      a.unlocked
                        ? 'bg-[#111B2E] text-[#C6A979] dark:bg-[#C6A979] dark:text-[#0B111C]'
                        : 'bg-[#111B2E]/8 text-[#111B2E]/45 dark:bg-[#F4EFE7]/8 dark:text-[#F4EFE7]/45'
                    }`}
                  >
                    {a.unlocked ? <Icon className="h-5 w-5" /> : <Lock className="h-4 w-4" />}
                  </div>
                  <span
                    className={`text-[11px] font-semibold ${
                      a.unlocked
                        ? 'text-[#223F35] dark:text-[#DFC9A1]'
                        : 'text-[#111B2E]/45 dark:text-[#F4EFE7]/45'
                    }`}
                  >
                    {a.unlocked ? t.statistics.unlocked : t.statistics.locked}
                  </span>
                </div>
                <h3 className="font-display mt-4 text-base font-semibold">{copy.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-[#111B2E]/65 dark:text-[#F4EFE7]/65">
                  {copy.description}
                </p>
                <div className="mt-4 space-y-1.5">
                  <div className="flex justify-between text-[11px] tabular-nums text-[#111B2E]/60 dark:text-[#F4EFE7]/60">
                    <span>
                      {a.progress} / {a.target}
                    </span>
                    <span>{pct}%</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#111B2E]/10 dark:bg-[#F4EFE7]/10">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        a.unlocked ? 'bg-[#C6A979]' : 'bg-[#111B2E]/30 dark:bg-[#F4EFE7]/30'
                      }`}
                      style={{width: `${pct}%`}}
                    />
                  </div>
                </div>
                {a.unlocked && a.unlockedAt && (
                  <p className="mt-2.5 text-[11px] text-[#111B2E]/50 dark:text-[#F4EFE7]/50">
                    {formatReadableDate(a.unlockedAt.slice(0, 10), state.settings.language)}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
