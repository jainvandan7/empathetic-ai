import { useMemo, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import StatCard from '../components/StatCard';
import { useMoods } from '../context/MoodContext';
import { useUser } from '../context/UserContext';
import { getExportUrl, getChatMoodPairs } from '../api/client';
import '../styles/MoodTrends.css';

const MOOD_COLORS = {
  Happy: '#4ade80', Sad: '#60a5fa', Calm: '#a78bfa', Anxious: '#f59e0b',
  Stressed: '#ef4444', Excited: '#f472b6', Tired: '#94a3b8', Neutral: '#64748b'
};
const DEFAULT_COLORS = ['#4a90d9', '#7eb8da', '#a78bfa', '#f59e0b', '#4ade80', '#f472b6', '#94a3b8', '#64748b'];
const POSITIVE = ['Happy', 'Calm', 'Excited'];
const NEGATIVE = ['Sad', 'Anxious', 'Stressed', 'Tired'];

const MOOD_ORDER = ['Happy', 'Sad', 'Calm', 'Anxious', 'Stressed', 'Excited', 'Tired', 'Neutral'];

/** Higher = more positive — used only to summarize before vs after chat sessions */
const MOOD_VALENCE = {
  Happy: 8, Excited: 7, Calm: 6, Neutral: 5, Tired: 4, Sad: 3, Anxious: 2, Stressed: 1
};

function getMoodColor(mood, index) {
  return MOOD_COLORS[mood] || DEFAULT_COLORS[index % DEFAULT_COLORS.length];
}

function MoodTrends() {
  const { moods } = useMoods();
  const { credentials } = useUser();
  const [chatPairs, setChatPairs] = useState([]);

  useEffect(() => {
    if (!credentials) {
      setChatPairs([]);
      return;
    }
    getChatMoodPairs(credentials)
      .then(setChatPairs)
      .catch(() => setChatPairs([]));
  }, [credentials]);

  const chatImpact = useMemo(() => {
    const n = chatPairs.length;
    if (n === 0) {
      return {
        pairCount: 0,
        improvedPct: 0,
        avgBefore: 0,
        avgAfter: 0,
        rows: [],
        maxBar: 1
      };
    }

    let improved = 0;
    let sumB = 0;
    let sumA = 0;
    const beforeCounts = {};
    const afterCounts = {};
    MOOD_ORDER.forEach(m => {
      beforeCounts[m] = 0;
      afterCounts[m] = 0;
    });

    chatPairs.forEach(({ beforeMood, afterMood }) => {
      const vb = MOOD_VALENCE[beforeMood] ?? 0;
      const va = MOOD_VALENCE[afterMood] ?? 0;
      sumB += vb;
      sumA += va;
      if (va > vb) improved++;
      if (beforeCounts[beforeMood] !== undefined) beforeCounts[beforeMood]++;
      if (afterCounts[afterMood] !== undefined) afterCounts[afterMood]++;
    });

    const maxBar = Math.max(1, ...MOOD_ORDER.map(m => Math.max(beforeCounts[m], afterCounts[m])));

    const rows = MOOD_ORDER.map(mood => ({
      mood,
      before: beforeCounts[mood],
      after: afterCounts[mood]
    }));

    return {
      pairCount: n,
      improvedPct: Math.round((improved / n) * 100),
      avgBefore: (sumB / n).toFixed(1),
      avgAfter: (sumA / n).toFixed(1),
      rows,
      maxBar
    };
  }, [chatPairs]);

  const analysis = useMemo(() => {
    const counts = {};
    const byDay = {};
    const byWeekday = { Sun: 0, Mon: 0, Tue: 0, Wed: 0, Thu: 0, Fri: 0, Sat: 0 };
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    moods.forEach(({ mood, date }) => {
      counts[mood] = (counts[mood] || 0) + 1;
      const d = new Date(date);
      const day = date.split('T')[0];
      byDay[day] = (byDay[day] || 0) + 1;
      byWeekday[dayNames[d.getDay()]]++;
    });

    const total = moods.length;
    const uniqueCount = Object.keys(counts).length;
    const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    const mostFrequent = sorted[0]?.[0] || '-';

    const sortedDays = Object.entries(byDay).sort((a, b) => a[0].localeCompare(b[0]));
    const maxByDay = Math.max(...Object.values(byDay), 1);
    const avgPerDay = sortedDays.length > 0 ? (total / sortedDays.length).toFixed(1) : '0';

    const pieData = sorted.map(([mood, count], i) => ({
      mood, count,
      pct: total > 0 ? ((count / total) * 100).toFixed(1) : 0,
      color: getMoodColor(mood, i)
    }));

    const pieGradient = pieData.reduce((acc, item, i) => {
      const start = pieData.slice(0, i).reduce((s, x) => s + (x.count / total) * 360, 0);
      const end = start + (item.count / total) * 360;
      return acc + `${item.color} ${start}deg ${end}deg, `;
    }, '');

    const maxWeekday = Math.max(...Object.values(byWeekday), 1);
    const topWeekday = Object.entries(byWeekday).sort((a, b) => b[1] - a[1])[0];

    const posCount = moods.filter(m => POSITIVE.includes(m.mood)).length;
    const negCount = moods.filter(m => NEGATIVE.includes(m.mood)).length;
    const posRatio = total > 0 ? Math.round((posCount / total) * 100) : 0;

    const insights = [];

    if (total >= 3) {
      if (posRatio >= 70) {
        insights.push({ title: 'Overall Wellbeing', text: `${posRatio}% of your moods are positive (Happy, Calm, or Excited). You're in a strong emotional state.`, type: 'positive' });
      } else if (posRatio >= 40) {
        insights.push({ title: 'Overall Wellbeing', text: `Your mood is mixed — ${posRatio}% positive, ${100 - posRatio}% negative or neutral. Consider what triggers the lows.`, type: 'neutral' });
      } else {
        insights.push({ title: 'Overall Wellbeing', text: `Only ${posRatio}% of your moods are positive. You may be going through a tough period — consider talking to someone or using the Crisis Resources page.`, type: 'negative' });
      }
    }

    if (total >= 5) {
      const recentFive = moods.slice(-5);
      const recentPos = recentFive.filter(m => POSITIVE.includes(m.mood)).length;
      const olderMoods = moods.slice(0, -5);
      const olderPos = olderMoods.filter(m => POSITIVE.includes(m.mood)).length;
      const olderPosRatio = olderMoods.length > 0 ? olderPos / olderMoods.length : 0;
      const recentPosRatio = recentPos / 5;

      if (recentPosRatio > olderPosRatio + 0.15) {
        insights.push({ title: 'Trend', text: 'Your mood has been improving recently compared to earlier entries. Keep doing what you\'re doing.', type: 'positive' });
      } else if (recentPosRatio < olderPosRatio - 0.15) {
        insights.push({ title: 'Trend', text: 'Your recent mood entries are more negative than before. It might help to reflect on what changed.', type: 'negative' });
      } else {
        insights.push({ title: 'Trend', text: 'Your mood has been relatively stable over your recent entries.', type: 'neutral' });
      }
    }

    if (topWeekday && topWeekday[1] > 0 && total >= 5) {
      const lowestDay = Object.entries(byWeekday).sort((a, b) => a[1] - b[1])[0];
      insights.push({
        title: 'Weekly Pattern',
        text: `You check in the most on ${topWeekday[0]}s (${topWeekday[1]} times)${lowestDay[1] === 0 ? ` and haven't logged on ${lowestDay[0]}s yet` : ` and least on ${lowestDay[0]}s (${lowestDay[1]})`}.`,
        type: 'info'
      });
    }

    if (total >= 3 && negCount > 0) {
      const topNeg = Object.entries(counts)
        .filter(([m]) => NEGATIVE.includes(m))
        .sort((a, b) => b[1] - a[1])[0];
      if (topNeg) {
        insights.push({
          title: 'Watch Out For',
          text: `"${topNeg[0]}" is your most frequent negative mood (${topNeg[1]} time${topNeg[1] > 1 ? 's' : ''}). Understanding what triggers it can help you manage it better.`,
          type: 'warning'
        });
      }
    }

    let longestPosStreak = 0;
    let currentStreak = 0;
    moods.forEach(m => {
      if (POSITIVE.includes(m.mood)) {
        currentStreak++;
        longestPosStreak = Math.max(longestPosStreak, currentStreak);
      } else {
        currentStreak = 0;
      }
    });

    return {
      counts, total, uniqueCount, mostFrequent,
      maxCount: Math.max(...Object.values(counts), 1),
      sortedDays, maxByDay, avgPerDay,
      pieData, pieGradient: pieGradient.slice(0, -2),
      byWeekday, maxWeekday, insights,
      posRatio, longestPosStreak
    };
  }, [moods]);

  const { total, uniqueCount, mostFrequent, maxCount, sortedDays, maxByDay, avgPerDay, pieData, pieGradient, byWeekday, maxWeekday, insights, posRatio, longestPosStreak } = analysis;

  const insightTypeClass = (type) => {
    if (type === 'positive') return 'insight-positive';
    if (type === 'negative') return 'insight-negative';
    if (type === 'warning') return 'insight-warning';
    return '';
  };

  return (
    <div className="mood-trends-page">
      <Navbar />
      <main className="mood-trends-main">
        <div className="mood-trends-header">
          <Link to="/dashboard" className="back-link">← Back to Dashboard</Link>
          <h1>Mood Analytics</h1>
          <p className="dashboard-subtitle">Insights and trends from your mood entries</p>
          {total > 0 && (
            <a href={getExportUrl('moods', credentials)} className="export-btn" download>
              Export CSV
            </a>
          )}
        </div>

        <div className="analytics-grid">
          <div className="kpi-row">
            <StatCard label="Total Entries" value={total} />
            <StatCard label="Most Common" value={mostFrequent} />
            <StatCard label="Positive Ratio" value={`${posRatio}%`} />
            <StatCard label="Best Streak" value={`${longestPosStreak} day${longestPosStreak !== 1 ? 's' : ''}`} />
          </div>

          {insights.length > 0 && (
            <div className="insight-cards">
              {insights.map((ins, i) => (
                <div key={i} className={`insight-card ${insightTypeClass(ins.type)}`}>
                  <h4>{ins.title}</h4>
                  <p className="insight-text">{ins.text}</p>
                </div>
              ))}
            </div>
          )}

          <div className="chart-panel full-width chat-impact-panel">
            <h3>Mood before vs after chat</h3>
            <p className="chat-impact-intro">
              On the Chat page, pick a mood for before and after your conversation, then tap <strong>Save check-in</strong>. We compare those saved pairs here.
              Higher average &quot;after&quot; scores mean your self-reported mood tended to move in a more positive direction.
            </p>
            {chatImpact.pairCount === 0 ? (
              <div className="empty-chart">
                No chat check-ins yet. Open <Link to="/chatbot">Chat</Link>, choose <strong>Before</strong> and <strong>After</strong> moods, then press <strong>Save check-in</strong>.
              </div>
            ) : (
              <>
                <div className="kpi-row chat-impact-kpis">
                  <StatCard label="Chat check-ins" value={chatImpact.pairCount} />
                  <StatCard label="Sessions with brighter mood after" value={`${chatImpact.improvedPct}%`} />
                  <StatCard label="Avg. wellbeing before" value={chatImpact.avgBefore} />
                  <StatCard label="Avg. wellbeing after" value={chatImpact.avgAfter} />
                </div>
                <p className="chat-impact-legend-note">
                  <span className="legend-swatch before-swatch" />
                  {' '}Before chat
                  <span className="legend-swatch after-swatch" />
                  {' '}After chat
                </p>
                <div className="chat-impact-chart">
                  {chatImpact.rows.map(({ mood, before, after }, idx) => (
                    <div key={mood} className="chat-impact-row">
                      <span className="chat-impact-mood-label">{mood}</span>
                      <div className="chat-impact-bars">
                        <div className="chat-impact-bar-group">
                          <span className="chat-impact-bar-meta">{before}</span>
                          <div className="bar-track chat-impact-track">
                            <div
                              className="bar-fill chat-impact-fill-before"
                              style={{ width: `${(before / chatImpact.maxBar) * 100}%` }}
                            />
                          </div>
                        </div>
                        <div className="chat-impact-bar-group">
                          <span className="chat-impact-bar-meta">{after}</span>
                          <div className="bar-track chat-impact-track">
                            <div
                              className="bar-fill chat-impact-fill-after"
                              style={{
                                width: `${(after / chatImpact.maxBar) * 100}%`,
                                backgroundColor: getMoodColor(mood, idx)
                              }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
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
                        <div className="bar-fill" style={{ width: `${(count / maxCount) * 100}%`, backgroundColor: getMoodColor(mood, idx) }} />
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
                  <div className="pie-chart" style={{ background: `conic-gradient(${pieGradient})` }} />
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

          {total >= 5 && (
            <div className="chart-panel full-width">
              <h3>Weekly Pattern</h3>
              <div className="bar-chart">
                {Object.entries(byWeekday).map(([day, count]) => (
                  <div key={day} className="bar-row">
                    <span className="bar-label">{day}</span>
                    <div className="bar-track">
                      <div className="bar-fill" style={{ width: `${(count / maxWeekday) * 100}%`, backgroundColor: 'var(--blue)' }} />
                    </div>
                    <span className="bar-meta">{count}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="chart-panel full-width">
            <h3>Activity Over Time</h3>
            {sortedDays.length === 0 ? (
              <div className="empty-chart">Mood entries will appear here by date</div>
            ) : (
              <div className="timeline-chart">
                {sortedDays.slice(-14).map(([day, count]) => (
                  <div key={day} className="timeline-bar-wrap">
                    <div className="timeline-bar" style={{ height: `${(count / maxByDay) * 100}%` }} />
                    <span className="timeline-label">{new Date(day + 'T00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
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
              <div className="activity-table activity-table-recent">
                <div className="table-header">
                  <span>Mood</span>
                  <span>Date & Time</span>
                </div>
                {[...moods].reverse().slice(0, 15).map((entry) => {
                  const key = entry.id || `${entry.date}-${entry.mood}-${entry.source}`;
                  const noteText = (entry.note || '').trim();
                  return (
                    <div key={key} className="activity-entry">
                      <div className="table-row activity-entry-row">
                        <span className="mood-badge" style={{ background: getMoodColor(entry.mood, 0) }}>
                          {entry.mood}
                          {entry.source === 'chatbot' && <span className="badge-source">chat</span>}
                        </span>
                        <span>{new Date(entry.date).toLocaleString()}</span>
                      </div>
                      {noteText ? (
                        <div className="activity-note-block">
                          <span className="tooltip-label">Why</span>
                          <p className="activity-note-text">{noteText}</p>
                        </div>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default MoodTrends;
