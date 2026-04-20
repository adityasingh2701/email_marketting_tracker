import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

/**
 * Campaigns page — list all campaigns with status badges and actions.
 */
function Campaigns() {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCampaigns();
  }, []);

  const fetchCampaigns = async () => {
    try {
      const res = await API.get('/campaigns/');
      setCampaigns(res.data);
    } catch (err) {
      console.error('Campaigns fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      draft: 'badge-draft',
      active: 'badge-active',
      completed: 'badge-completed',
      paused: 'badge-pending',
    };
    return badges[status] || 'badge-draft';
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  if (loading) return <LoadingSpinner message="Loading campaigns..." />;

  return (
    <div className="page-bg min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 animate-fade-in">
          <div>
            <h1 className="text-3xl font-bold text-white">Campaigns</h1>
            <p className="text-gray-400 mt-1">Manage your email marketing campaigns</p>
          </div>
          <Link to="/campaigns/new" className="btn-primary mt-4 sm:mt-0">
            + New Campaign
          </Link>
        </div>

        {/* Campaign List */}
        {campaigns.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {campaigns.map((campaign, index) => (
              <Link
                to={`/campaigns/${campaign.id}`}
                key={campaign.id}
                className="glass-card-hover p-6 block animate-slide-up"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                {/* Status & Date */}
                <div className="flex items-center justify-between mb-4">
                  <span className={getStatusBadge(campaign.status)}>
                    {campaign.status.charAt(0).toUpperCase() + campaign.status.slice(1)}
                  </span>
                  <span className="text-xs text-gray-500">{formatDate(campaign.created_at)}</span>
                </div>

                {/* Campaign Name */}
                <h3 className="text-lg font-semibold text-white mb-2 line-clamp-1">
                  {campaign.name}
                </h3>

                {/* Subject */}
                <p className="text-sm text-gray-400 mb-4 line-clamp-2">
                  {campaign.subject}
                </p>

                {/* Metrics */}
                <div className="flex items-center justify-between pt-4 border-t border-gray-800/50">
                  <div className="text-center">
                    <p className="text-xl font-bold text-white">{campaign.total_recipients}</p>
                    <p className="text-xs text-gray-500">Recipients</p>
                  </div>
                  <div className="text-center">
                    <div className="flex items-center space-x-1">
                      <div className={`w-2 h-2 rounded-full ${
                        campaign.status === 'completed' ? 'bg-emerald-500' :
                        campaign.status === 'active' ? 'bg-brand-500 animate-pulse' :
                        'bg-gray-500'
                      }`}></div>
                      <span className="text-xs text-gray-400">
                        {campaign.status === 'completed' ? 'Done' :
                         campaign.status === 'active' ? 'Sending' : 'Ready'}
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="glass-card p-12 text-center animate-fade-in">
            <p className="text-6xl mb-4">📧</p>
            <h2 className="text-xl font-semibold text-white mb-2">No campaigns yet</h2>
            <p className="text-gray-400 mb-6">Create your first email campaign to get started.</p>
            <Link to="/campaigns/new" className="btn-primary inline-block">
              Create Your First Campaign
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default Campaigns;
