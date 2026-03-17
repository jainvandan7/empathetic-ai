import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import StatCard from '../components/StatCard';
import { useMoods } from '../context/MoodContext';
import '../styles/MoodTrends.css';

const MOOD_COLORS = {
  Happy: '#4ade80',
  Sad: '#60a5fa',
  Calm: '#a78bfa',
  Anxious: '#f59e0b',
  Stressed: '#ef4444',
  Excited: '#f472b6',
  Tired: '#94a3b8',
  Neutral: '#64748b'
};

const DEFAULT_COLORS = ['#4a90d9', '#7eb8da', '#a78bfa', '#f59e0b', '#4ade80', '#f472b6', '#94a3b8', '#64748b'];

function getMoodColor(mood, index) {
  return MOOD_COLORS[mood] || DEFAULT_COLORS[index % DEFAULT_COLORS.length];
}

function MoodTrends() {
  const { moods } = useMoods();

  const analysis = useMemo(() => {
    const counts = {};
    const byDay = {};

    moods.forEach(({ mood, date }) => {
      counts[mood] = (counts[mood] || 0) + 1;
      const day = date.split('T')[0];
      byDay[day] = (byDay[day] || 0) + 1;
    });

    const total = moods.length;
    const uniqueCount = Object.keys(counts).length;
    const mostFrequent = total > 0
      ? Object.entries(counts).sort((a, b) => b[1] - a[1])[0]
      : null;

    const sortedDays = Object.entries(byDay).sort((a, b) => a[0].localeCompare(b[0]));
    const maxByDay = Math.max(...Object.values(byDay), 1);
    const avgPerDay = sortedDays.length > 0
      ? (total / sortedDays.length).toFixed(1)
      : '0';

    const pieData = Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .map(([mood, count], i) => ({
        mood,
        count,
        pct: total > 0 ? ((count / total) * 100).toFixed(1) : 0,
        color: getMoodColor(mood, i)
      }));

    const pieGradient = pieData.reduce((acc, item, i) => {
      const start = pieData.slice(0, i).reduce((s, x) => s + (x.count / total) * 360, 0);
      const end = start + (item.count / total) * 360;
      return acc + `${item.color} ${start}deg ${end}deg, `;
    }, '');

    return {
      counts,
      total,
      uniqueCount,
      mostFrequent: mostFrequent ? mostFrequent[0] : '-',
      maxCount: Math.max(...Object.values(counts), 1),
      sortedDays,
      maxByDay,
      avgPerDay,
      pieData,
      pieGradient: pieGradient.slice(0, -2)
    };
  }, [moods]);

  const { total, uniqueCount, mostFrequent, maxCount, sortedDays, maxByDay, avgPerDay, pieData, pieGradient } = analysis;

  return (
    <div className="mood-trends-page">
      <Navbar />
      <main className="mood-trends-main">
        <div className="mood-trends-header">
          <Link to="/dashboard" className="back-link">← Back to Dashboard</Link>
          <h1>Mood Analytics</h1>
          <p className="dashboard-subtitle">Insights and trends from your mood entries</p>
        </div>

        <div className="analytics-grid">
          <div className="kpi-row">
            <StatCard label="Total Entries" value={total} />
            <StatCard label="Most Common" value={mostFrequent} />
            <StatCard label="Unique Moods" value={uniqueCount} />
            <StatCard label="Avg per Day" value={avgPerDay} />
          </div>

          <div className="chart-row">
            <div className="chart-panel bar-panel">
              <h3>Mood Distribution</h3>
              {pieData.length === 0 ? (
                <div className="empty-chart">Log moods in Mood Tracker to see data</div>
              ) : (
                <div className="bar-chart">
                  {pieData.map(({ mood, count, pct }, idx) => (
                    <div key={mood} className="bar-row">
                      <span className="bar-label">{mood}</span>
                      <div className="bar-track">
                        <div
                          className="bar-fill"
                          style={{
                            width: `${(count / maxCount) * 100}%`,
                            backgroundColor: getMoodColor(mood, idx)
                          }}
                        />
                      </div>
                      <span className="bar-meta">{count} ({pct}%)</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="chart-panel pie-panel">
              <h3>Breakdown</h3>
              {pieData.length === 0 ? (
                <div className="empty-chart">No data yet</div>
              ) : (
                <div className="pie-wrapper">
                  <div
                    className="pie-chart"
                    style={{ background: `conic-gradient(${pieGradient})` }}
                  />
                  <div className="pie-legend">
                    {pieData.map(({ mood, pct, color }) => (
                      <div key={mood} className="legend-item">
                        <span className="legend-dot" style={{ background: color }} />
                        <span>{mood} {pct}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="chart-panel full-width">
            <h3>Activity Over Time</h3>
            {sortedDays.length === 0 ? (
              <div className="empty-chart">Mood entries will appear here by date</div>
            ) : (
              <div className="timeline-chart">
                {sortedDays.map(([day, count]) => (
                  <div key={day} className="timeline-bar-wrap">
                    <div
                      className="timeline-bar"
                      style={{ height: `${(count / maxByDay) * 100}%` }}
                    />
                    <span className="timeline-label">{new Date(day).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                    <span className="timeline-count">{count}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="chart-panel full-width">
            <h3>Recent Activity</h3>
            {moods.length === 0 ? (
              <div className="empty-chart">No mood entries yet</div>
            ) : (
              <div className="activity-table">
                <div className="table-header">
                  <span>Mood</span>
                  <span>Date & Time</span>
                </div>
                {[...moods].reverse().slice(0, 10).map((entry, i) => (
                  <div key={i} className="table-row">
                    <span className="mood-badge" style={{ background: getMoodColor(entry.mood, 0) }}>{entry.mood}</span>
                    <span>{new Date(entry.date).toLocaleString()}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default MoodTrends;
