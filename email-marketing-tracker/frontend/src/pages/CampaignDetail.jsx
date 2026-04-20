import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import API from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

/**
 * CampaignDetail page — view campaign info, email logs, upload CSV,
 * trigger send simulation, and simulate tracking events.
 */
function CampaignDetail() {
  const { id } = useParams();
  const [campaign, setCampaign] = useState(null);
  const [emails, setEmails] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState('');
  const [message, setMessage] = useState({ text: '', type: '' });

  useEffect(() => {
    fetchCampaignData();
  }, [id]);

  const fetchCampaignData = async () => {
    try {
      const [campaignRes, emailsRes] = await Promise.all([
        API.get(`/campaigns/${id}`),
        API.get(`/campaigns/${id}/emails`),
      ]);
      setCampaign(campaignRes.data);
      setEmails(emailsRes.data);
    } catch (err) {
      console.error('Campaign fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleUploadCSV = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setActionLoading('upload');
    setMessage({ text: '', type: '' });

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await API.post(`/campaigns/${id}/upload`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setMessage({ text: `✅ Uploaded ${res.data.uploaded} email recipients!`, type: 'success' });
      fetchCampaignData();
    } catch (err) {
      setMessage({ text: '❌ Upload failed. Ensure CSV has an "email" column.', type: 'error' });
    } finally {
      setActionLoading('');
    }
  };

  const handleSend = async () => {
    setActionLoading('send');
    setMessage({ text: '', type: '' });

    try {
      const res = await API.post(`/campaigns/${id}/send`);
      const d = res.data;
      setMessage({
        text: `✅ Sent: ${d.sent}, Failed: ${d.failed}, Bounced: ${d.bounced} (Total: ${d.total})`,
        type: 'success',
      });
      fetchCampaignData();
    } catch (err) {
      setMessage({ text: '❌ Send simulation failed.', type: 'error' });
    } finally {
      setActionLoading('');
    }
  };

  const handleSimulateTracking = async () => {
    setActionLoading('tracking');
    setMessage({ text: '', type: '' });

    try {
      const res = await API.post(`/campaigns/${id}/simulate-tracking`);
      const d = res.data;
      setMessage({
        text: `✅ Simulated — Opens: ${d.opens}, Clicks: ${d.clicks} (from ${d.total_sent} sent)`,
        type: 'success',
      });
    } catch (err) {
      setMessage({ text: '❌ Tracking simulation failed.', type: 'error' });
    } finally {
      setActionLoading('');
    }
  };

  if (loading) return <LoadingSpinner message="Loading campaign..." />;
  if (!campaign) {
    return (
      <div className="page-bg min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-6xl mb-4">🔍</p>
          <h2 className="text-xl font-semibold text-white mb-2">Campaign not found</h2>
          <Link to="/campaigns" className="btn-primary inline-block mt-4">Back to Campaigns</Link>
        </div>
      </div>
    );
  }

  // Email status distribution for bar chart
  const statusCounts = emails.reduce((acc, e) => {
    acc[e.status] = (acc[e.status] || 0) + 1;
    return acc;
  }, {});

  const chartData = Object.entries(statusCounts).map(([status, count]) => ({
    status: status.charAt(0).toUpperCase() + status.slice(1),
    count,
  }));

  const getStatusColor = (status) => {
    const colors = { Sent: '#22c55e', Pending: '#f59e0b', Failed: '#ef4444', Bounced: '#f97316' };
    return colors[status] || '#6b7280';
  };

  const getStatusBadge = (status) => {
    const badges = {
      draft: 'badge-draft', active: 'badge-active',
      completed: 'badge-completed', paused: 'badge-pending',
    };
    return badges[status] || 'badge-draft';
  };

  return (
    <div className="page-bg min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb */}
        <div className="mb-6 animate-fade-in">
          <Link to="/campaigns" className="text-gray-400 hover:text-white text-sm transition-colors">
            ← Back to Campaigns
          </Link>
        </div>

        {/* Campaign Header */}
        <div className="glass-card p-6 mb-6 animate-slide-up">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between">
            <div>
              <div className="flex items-center space-x-3 mb-2">
                <h1 className="text-2xl font-bold text-white">{campaign.name}</h1>
                <span className={getStatusBadge(campaign.status)}>
                  {campaign.status.charAt(0).toUpperCase() + campaign.status.slice(1)}
                </span>
              </div>
              <p className="text-gray-400">{campaign.subject}</p>
              <p className="text-gray-500 text-sm mt-1">
                Recipients: <span className="text-white font-medium">{campaign.total_recipients}</span>
                {' · '}
                Created: {new Date(campaign.created_at).toLocaleDateString()}
              </p>
            </div>
          </div>

          {/* Body Template Preview */}
          <div className="mt-4 p-4 bg-gray-800/50 rounded-xl border border-gray-700/50">
            <p className="text-xs text-gray-500 mb-2">EMAIL BODY TEMPLATE</p>
            <p className="text-gray-300 text-sm whitespace-pre-wrap">{campaign.body_template}</p>
          </div>
        </div>

        {/* Status Message */}
        {message.text && (
          <div
            className={`mb-6 px-4 py-3 rounded-xl text-sm animate-fade-in ${
              message.type === 'success'
                ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400'
                : 'bg-red-500/10 border border-red-500/30 text-red-400'
            }`}
          >
            {message.text}
          </div>
        )}

        {/* Action Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8 animate-slide-up" style={{ animationDelay: '100ms' }}>
          {/* Upload CSV */}
          <label className="glass-card-hover p-5 cursor-pointer block text-center group">
            <input type="file" accept=".csv" onChange={handleUploadCSV} className="hidden" />
            <div className="text-3xl mb-2 group-hover:scale-110 transition-transform">📁</div>
            <p className="text-white font-medium">Upload CSV</p>
            <p className="text-xs text-gray-500 mt-1">Add email recipients</p>
            {actionLoading === 'upload' && (
              <div className="mt-2">
                <div className="w-5 h-5 border-2 border-brand-500/30 border-t-brand-500 rounded-full animate-spin mx-auto"></div>
              </div>
            )}
          </label>

          {/* Send Campaign */}
          <button
            onClick={handleSend}
            disabled={actionLoading === 'send' || campaign.total_recipients === 0}
            className="glass-card-hover p-5 text-center group disabled:opacity-50"
          >
            <div className="text-3xl mb-2 group-hover:scale-110 transition-transform">🚀</div>
            <p className="text-white font-medium">Send Emails</p>
            <p className="text-xs text-gray-500 mt-1">Simulate email delivery</p>
            {actionLoading === 'send' && (
              <div className="mt-2">
                <div className="w-5 h-5 border-2 border-brand-500/30 border-t-brand-500 rounded-full animate-spin mx-auto"></div>
              </div>
            )}
          </button>

          {/* Simulate Tracking */}
          <button
            onClick={handleSimulateTracking}
            disabled={actionLoading === 'tracking'}
            className="glass-card-hover p-5 text-center group disabled:opacity-50"
          >
            <div className="text-3xl mb-2 group-hover:scale-110 transition-transform">👁️</div>
            <p className="text-white font-medium">Simulate Tracking</p>
            <p className="text-xs text-gray-500 mt-1">Generate open & click events</p>
            {actionLoading === 'tracking' && (
              <div className="mt-2">
                <div className="w-5 h-5 border-2 border-brand-500/30 border-t-brand-500 rounded-full animate-spin mx-auto"></div>
              </div>
            )}
          </button>
        </div>

        {/* Charts + Email Logs */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Status Bar Chart */}
          <div className="glass-card p-6 animate-slide-up" style={{ animationDelay: '200ms' }}>
            <h2 className="text-lg font-semibold text-white mb-4">Email Status</h2>
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                  <XAxis dataKey="status" stroke="#6b7280" tick={{ fill: '#9ca3af', fontSize: 12 }} />
                  <YAxis stroke="#6b7280" tick={{ fill: '#9ca3af', fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1f2937',
                      border: '1px solid #374151',
                      borderRadius: '12px',
                      color: '#fff',
                    }}
                  />
                  <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={getStatusColor(entry.status)} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-[250px] text-gray-500 text-sm">
                No email data yet.
              </div>
            )}
          </div>

          {/* Email Logs Table */}
          <div className="lg:col-span-2 glass-card p-6 animate-slide-up" style={{ animationDelay: '300ms' }}>
            <h2 className="text-lg font-semibold text-white mb-4">
              Email Logs <span className="text-gray-500 text-sm font-normal">({emails.length})</span>
            </h2>

            {emails.length > 0 ? (
              <div className="overflow-y-auto max-h-[400px]">
                <table className="w-full text-sm">
                  <thead className="sticky top-0 bg-gray-900">
                    <tr className="border-b border-gray-800">
                      <th className="text-left py-2 px-3 text-gray-400 font-medium">Email</th>
                      <th className="text-center py-2 px-3 text-gray-400 font-medium">Status</th>
                      <th className="text-right py-2 px-3 text-gray-400 font-medium">Sent At</th>
                    </tr>
                  </thead>
                  <tbody>
                    {emails.slice(0, 50).map((email) => (
                      <tr key={email.id} className="border-b border-gray-800/30 hover:bg-gray-800/20 transition-colors">
                        <td className="py-2 px-3 text-gray-300">{email.recipient_email}</td>
                        <td className="py-2 px-3 text-center">
                          <span className={`badge-${email.status}`}>
                            {email.status}
                          </span>
                        </td>
                        <td className="py-2 px-3 text-right text-gray-500 text-xs">
                          {email.sent_at ? new Date(email.sent_at).toLocaleString() : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {emails.length > 50 && (
                  <p className="text-center text-gray-500 text-xs mt-3">
                    Showing first 50 of {emails.length} emails
                  </p>
                )}
              </div>
            ) : (
              <div className="flex items-center justify-center h-[200px] text-gray-500 text-sm">
                No emails uploaded yet. Upload a CSV to get started.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default CampaignDetail;
