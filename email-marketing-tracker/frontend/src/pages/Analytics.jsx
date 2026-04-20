import { useState, useEffect } from 'react';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell,
} from 'recharts';
import API from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

/**
 * Analytics page — daily, weekly, and campaign-wise analytics with charts.
 */
function Analytics() {
  const [activeTab, setActiveTab] = useState('daily');
  const [dailyData, setDailyData] = useState([]);
  const [weeklyData, setWeeklyData] = useState([]);
  const [campaignData, setCampaignData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const [dailyRes, weeklyRes, campaignRes] = await Promise.all([
        API.get('/analytics/daily?days=30'),
        API.get('/analytics/weekly?weeks=12'),
        API.get('/analytics/campaigns'),
      ]);
      setDailyData(dailyRes.data);
      setWeeklyData(weeklyRes.data);
      setCampaignData(campaignRes.data);
    } catch (err) {
      console.error('Analytics fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { key: 'daily', label: 'Daily', icon: '📅' },
    { key: 'weekly', label: 'Weekly', icon: '📆' },
    { key: 'campaigns', label: 'Campaigns', icon: '📊' },
  ];

  const COLORS = ['#6366f1', '#22c55e', '#06b6d4', '#f59e0b', '#f43f5e', '#8b5cf6', '#ec4899'];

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

  if (loading) return <LoadingSpinner message="Loading analytics..." />;

  return (
    <div className="page-bg min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Header */}
        <div className="mb-8 animate-fade-in">
          <h1 className="text-3xl font-bold text-white">Analytics</h1>
          <p className="text-gray-400 mt-1">Detailed breakdown of your email marketing performance</p>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center space-x-2 mb-8 animate-slide-up">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-5 py-2.5 rounded-xl text-sm font-medium transition-all duration-300
                ${activeTab === tab.key
                  ? 'bg-brand-500/15 text-brand-400 border border-brand-500/30 shadow-lg shadow-brand-500/10'
                  : 'text-gray-400 hover:text-white hover:bg-gray-800/50 border border-transparent'
                }`}
            >
              <span className="mr-1.5">{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </div>

        {/* ── DAILY TAB ── */}
        {activeTab === 'daily' && (
          <div className="space-y-6 animate-fade-in">
            <div className="glass-card p-6">
              <h2 className="text-lg font-semibold text-white mb-4">Daily Email Activity (Last 30 Days)</h2>
              {dailyData.length > 0 ? (
                <ResponsiveContainer width="100%" height={400}>
                  <AreaChart data={dailyData}>
                    <defs>
                      <linearGradient id="dailySent" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="dailyOpens" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="dailyClicks" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                    <XAxis dataKey="date" stroke="#6b7280" tick={{ fill: '#9ca3af', fontSize: 11 }} />
                    <YAxis stroke="#6b7280" tick={{ fill: '#9ca3af', fontSize: 12 }} />
                    <Tooltip content={<CustomTooltip />} />
                    <Area type="monotone" dataKey="emails_sent" stroke="#6366f1" fill="url(#dailySent)" name="Sent" strokeWidth={2} />
                    <Area type="monotone" dataKey="opens" stroke="#22c55e" fill="url(#dailyOpens)" name="Opens" strokeWidth={2} />
                    <Area type="monotone" dataKey="clicks" stroke="#06b6d4" fill="url(#dailyClicks)" name="Clicks" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-[400px] text-gray-500">
                  <div className="text-center">
                    <p className="text-5xl mb-3">📅</p>
                    <p>No daily data available yet.</p>
                  </div>
                </div>
              )}
            </div>

            {/* Daily Data Table */}
            {dailyData.length > 0 && (
              <div className="glass-card p-6">
                <h2 className="text-lg font-semibold text-white mb-4">Daily Breakdown</h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-gray-800">
                        <th className="text-left py-3 px-4 text-gray-400 font-medium">Date</th>
                        <th className="text-center py-3 px-4 text-gray-400 font-medium">Sent</th>
                        <th className="text-center py-3 px-4 text-gray-400 font-medium">Opens</th>
                        <th className="text-center py-3 px-4 text-gray-400 font-medium">Clicks</th>
                      </tr>
                    </thead>
                    <tbody>
                      {dailyData.map((row, i) => (
                        <tr key={i} className="border-b border-gray-800/30 hover:bg-gray-800/20 transition-colors">
                          <td className="py-2 px-4 text-gray-300">{row.date}</td>
                          <td className="py-2 px-4 text-center text-brand-400 font-medium">{row.emails_sent}</td>
                          <td className="py-2 px-4 text-center text-emerald-400 font-medium">{row.opens}</td>
                          <td className="py-2 px-4 text-center text-cyan-400 font-medium">{row.clicks}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── WEEKLY TAB ── */}
        {activeTab === 'weekly' && (
          <div className="space-y-6 animate-fade-in">
            <div className="glass-card p-6">
              <h2 className="text-lg font-semibold text-white mb-4">Weekly Email Activity (Last 12 Weeks)</h2>
              {weeklyData.length > 0 ? (
                <ResponsiveContainer width="100%" height={400}>
                  <BarChart data={weeklyData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                    <XAxis dataKey="week" stroke="#6b7280" tick={{ fill: '#9ca3af', fontSize: 11 }} />
                    <YAxis stroke="#6b7280" tick={{ fill: '#9ca3af', fontSize: 12 }} />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="emails_sent" fill="#6366f1" name="Sent" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="opens" fill="#22c55e" name="Opens" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="clicks" fill="#06b6d4" name="Clicks" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-[400px] text-gray-500">
                  <div className="text-center">
                    <p className="text-5xl mb-3">📆</p>
                    <p>No weekly data available yet.</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── CAMPAIGNS TAB ── */}
        {activeTab === 'campaigns' && (
          <div className="space-y-6 animate-fade-in">
            {/* Campaign Comparison Bar Chart */}
            <div className="glass-card p-6">
              <h2 className="text-lg font-semibold text-white mb-4">Campaign Comparison</h2>
              {campaignData.length > 0 ? (
                <ResponsiveContainer width="100%" height={400}>
                  <BarChart
                    data={campaignData.map((c) => ({
                      name: c.campaign_name.length > 15
                        ? c.campaign_name.substring(0, 15) + '…'
                        : c.campaign_name,
                      Sent: c.total_sent,
                      Opens: c.total_opens,
                      Clicks: c.total_clicks,
                      Bounces: c.total_bounces,
                    }))}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                    <XAxis dataKey="name" stroke="#6b7280" tick={{ fill: '#9ca3af', fontSize: 11 }} />
                    <YAxis stroke="#6b7280" tick={{ fill: '#9ca3af', fontSize: 12 }} />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="Sent" fill="#6366f1" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="Opens" fill="#22c55e" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="Clicks" fill="#06b6d4" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="Bounces" fill="#f43f5e" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-[400px] text-gray-500">
                  <div className="text-center">
                    <p className="text-5xl mb-3">📊</p>
                    <p>No campaign data available yet.</p>
                  </div>
                </div>
              )}
            </div>

            {/* Campaign Detail Cards */}
            {campaignData.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {campaignData.map((c, i) => (
                  <div key={i} className="glass-card-hover p-6" style={{ animationDelay: `${i * 100}ms` }}>
                    <h3 className="text-lg font-semibold text-white mb-4">{c.campaign_name}</h3>
                    <div className="grid grid-cols-3 gap-4 mb-4">
                      <div className="text-center">
                        <p className="text-2xl font-bold text-brand-400">{c.total_sent}</p>
                        <p className="text-xs text-gray-500">Sent</p>
                      </div>
                      <div className="text-center">
                        <p className="text-2xl font-bold text-emerald-400">{c.total_opens}</p>
                        <p className="text-xs text-gray-500">Opens</p>
                      </div>
                      <div className="text-center">
                        <p className="text-2xl font-bold text-cyan-400">{c.total_clicks}</p>
                        <p className="text-xs text-gray-500">Clicks</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between pt-4 border-t border-gray-800/50">
                      <div className="flex items-center space-x-4 text-xs">
                        <span className="text-gray-400">
                          Open: <span className="text-emerald-400 font-medium">{c.open_rate}%</span>
                        </span>
                        <span className="text-gray-400">
                          Click: <span className="text-cyan-400 font-medium">{c.click_rate}%</span>
                        </span>
                        <span className="text-gray-400">
                          Bounce: <span className="text-rose-400 font-medium">{c.bounce_rate}%</span>
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default Analytics;
