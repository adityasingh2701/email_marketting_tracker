import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell,
} from 'recharts';
import API from '../services/api';
import StatsCard from '../components/StatsCard';
import LoadingSpinner from '../components/LoadingSpinner';

/**
 * Dashboard page — overview of all email marketing stats with interactive charts.
 */
function Dashboard() {
  const [stats, setStats] = useState(null);
  const [dailyData, setDailyData] = useState([]);
  const [campaignData, setCampaignData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [statsRes, dailyRes, campaignRes] = await Promise.all([
        API.get('/analytics/dashboard'),
        API.get('/analytics/daily?days=14'),
        API.get('/analytics/campaigns'),
      ]);
      setStats(statsRes.data);
      setDailyData(dailyRes.data);
      setCampaignData(campaignRes.data);
    } catch (err) {
      console.error('Dashboard fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner message="Loading dashboard..." />;

  const COLORS = ['#6366f1', '#06b6d4', '#22c55e', '#f59e0b', '#f43f5e'];

  const pieData = campaignData.slice(0, 5).map((c, i) => ({
    name: c.campaign_name,
    value: c.total_sent || 1,
  }));

  // Custom tooltip for charts
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="glass-card p-3 text-sm border border-gray-700">
          <p className="text-gray-300 font-medium mb-1">{label}</p>
          {payload.map((entry, index) => (
            <p key={index} style={{ color: entry.color }} className="text-xs">
              {entry.name}: {entry.value}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="page-bg min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Header */}
        <div className="mb-8 animate-fade-in">
          <h1 className="text-3xl font-bold text-white">Dashboard</h1>
          <p className="text-gray-400 mt-1">Your email marketing performance at a glance</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatsCard
            icon="📨"
            label="Total Emails Sent"
            value={stats?.total_emails_sent?.toLocaleString() || '0'}
            color="brand"
            delay={0}
          />
          <StatsCard
            icon="👁️"
            label="Open Rate"
            value={`${stats?.open_rate || 0}%`}
            color="emerald"
            delay={100}
          />
          <StatsCard
            icon="🖱️"
            label="Click Rate"
            value={`${stats?.click_rate || 0}%`}
            color="cyan"
            delay={200}
          />
          <StatsCard
            icon="⚠️"
            label="Bounce Rate"
            value={`${stats?.bounce_rate || 0}%`}
            color="rose"
            delay={300}
          />
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Area Chart — Daily Trend */}
          <div className="lg:col-span-2 glass-card p-6 animate-slide-up" style={{ animationDelay: '400ms' }}>
            <h2 className="text-lg font-semibold text-white mb-4">Daily Email Activity</h2>
            {dailyData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={dailyData}>
                  <defs>
                    <linearGradient id="colorSent" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorOpens" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorClicks" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                  <XAxis dataKey="date" stroke="#6b7280" tick={{ fill: '#9ca3af', fontSize: 12 }} />
                  <YAxis stroke="#6b7280" tick={{ fill: '#9ca3af', fontSize: 12 }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area type="monotone" dataKey="emails_sent" stroke="#6366f1" fill="url(#colorSent)" name="Sent" />
                  <Area type="monotone" dataKey="opens" stroke="#22c55e" fill="url(#colorOpens)" name="Opens" />
                  <Area type="monotone" dataKey="clicks" stroke="#06b6d4" fill="url(#colorClicks)" name="Clicks" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-[300px] text-gray-500">
                <div className="text-center">
                  <p className="text-4xl mb-3">📊</p>
                  <p>No data yet. Create and send a campaign to see trends.</p>
                </div>
              </div>
            )}
          </div>

          {/* Pie Chart — Campaign Distribution */}
          <div className="glass-card p-6 animate-slide-up" style={{ animationDelay: '500ms' }}>
            <h2 className="text-lg font-semibold text-white mb-4">Campaign Distribution</h2>
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {pieData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-[300px] text-gray-500">
                <div className="text-center">
                  <p className="text-4xl mb-3">🥧</p>
                  <p>No campaigns yet.</p>
                </div>
              </div>
            )}
            {/* Legend */}
            <div className="mt-4 space-y-2">
              {pieData.map((entry, index) => (
                <div key={index} className="flex items-center text-sm">
                  <div
                    className="w-3 h-3 rounded-full mr-2"
                    style={{ backgroundColor: COLORS[index % COLORS.length] }}
                  ></div>
                  <span className="text-gray-400 truncate">{entry.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Campaign Performance Table */}
        <div className="glass-card p-6 animate-slide-up" style={{ animationDelay: '600ms' }}>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-white">Campaign Performance</h2>
            <Link to="/campaigns" className="text-sm text-brand-400 hover:text-brand-300 transition-colors">
              View All →
            </Link>
          </div>

          {campaignData.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-800">
                    <th className="text-left py-3 px-4 text-gray-400 font-medium">Campaign</th>
                    <th className="text-center py-3 px-4 text-gray-400 font-medium">Sent</th>
                    <th className="text-center py-3 px-4 text-gray-400 font-medium">Opens</th>
                    <th className="text-center py-3 px-4 text-gray-400 font-medium">Clicks</th>
                    <th className="text-center py-3 px-4 text-gray-400 font-medium">Open Rate</th>
                    <th className="text-center py-3 px-4 text-gray-400 font-medium">Click Rate</th>
                  </tr>
                </thead>
                <tbody>
                  {campaignData.map((c, i) => (
                    <tr key={i} className="border-b border-gray-800/50 hover:bg-gray-800/30 transition-colors">
                      <td className="py-3 px-4 text-white font-medium">{c.campaign_name}</td>
                      <td className="py-3 px-4 text-center text-gray-300">{c.total_sent}</td>
                      <td className="py-3 px-4 text-center text-emerald-400">{c.total_opens}</td>
                      <td className="py-3 px-4 text-center text-cyan-400">{c.total_clicks}</td>
                      <td className="py-3 px-4 text-center">
                        <span className="badge-sent">{c.open_rate}%</span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className="badge-active">{c.click_rate}%</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-10 text-gray-500">
              <p className="text-4xl mb-3">📋</p>
              <p>No campaign data yet. Create your first campaign!</p>
              <Link to="/campaigns/new" className="btn-primary inline-block mt-4">
                Create Campaign
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
