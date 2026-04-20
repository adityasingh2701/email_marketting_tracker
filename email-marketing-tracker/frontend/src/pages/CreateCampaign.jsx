import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import API from '../services/api';

/**
 * CreateCampaign page — form to create a new email marketing campaign.
 */
function CreateCampaign() {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [subject, setSubject] = useState('');
  const [bodyTemplate, setBodyTemplate] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!name.trim() || !subject.trim() || !bodyTemplate.trim()) {
      setError('All fields are required.');
      return;
    }

    setLoading(true);
    try {
      const res = await API.post('/campaigns/', {
        name: name.trim(),
        subject: subject.trim(),
        body_template: bodyTemplate.trim(),
      });
      navigate(`/campaigns/${res.data.id}`);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to create campaign.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-bg min-h-screen">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb */}
        <div className="mb-6 animate-fade-in">
          <Link to="/campaigns" className="text-gray-400 hover:text-white text-sm transition-colors">
            ← Back to Campaigns
          </Link>
        </div>

        {/* Page Header */}
        <div className="mb-8 animate-fade-in">
          <h1 className="text-3xl font-bold text-white">Create Campaign</h1>
          <p className="text-gray-400 mt-1">Set up a new email marketing campaign</p>
        </div>

        {/* Form */}
        <div className="glass-card p-8 animate-slide-up">
          {error && (
            <div className="mb-6 px-4 py-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Campaign Name */}
            <div>
              <label htmlFor="campaign-name" className="block text-sm font-medium text-gray-300 mb-2">
                Campaign Name
              </label>
              <input
                id="campaign-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="input-field"
                placeholder="e.g., Spring Sale Announcement"
                required
              />
            </div>

            {/* Subject Line */}
            <div>
              <label htmlFor="campaign-subject" className="block text-sm font-medium text-gray-300 mb-2">
                Email Subject Line
              </label>
              <input
                id="campaign-subject"
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="input-field"
                placeholder="e.g., 🎉 Don't miss our biggest sale of the year!"
                required
              />
            </div>

            {/* Body Template */}
            <div>
              <label htmlFor="campaign-body" className="block text-sm font-medium text-gray-300 mb-2">
                Email Body Template
              </label>
              <textarea
                id="campaign-body"
                value={bodyTemplate}
                onChange={(e) => setBodyTemplate(e.target.value)}
                className="textarea-field"
                rows={8}
                placeholder={`Dear Customer,\n\nWe're excited to announce our latest promotion!\n\nVisit our website for exclusive deals.\n\nBest regards,\nYour Team`}
                required
              />
              <p className="text-xs text-gray-500 mt-2">
                This is the email body that will be sent to all recipients in this campaign.
              </p>
            </div>

            {/* Workflow Preview */}
            <div className="p-4 bg-gray-800/30 rounded-xl border border-gray-700/30">
              <p className="text-xs text-gray-500 uppercase font-semibold mb-3">Next Steps After Creation</p>
              <div className="flex items-center space-x-4 text-sm">
                <div className="flex items-center space-x-2 text-gray-400">
                  <span className="w-6 h-6 rounded-full bg-brand-500/20 text-brand-400 flex items-center justify-center text-xs font-bold">1</span>
                  <span>Upload CSV</span>
                </div>
                <span className="text-gray-600">→</span>
                <div className="flex items-center space-x-2 text-gray-400">
                  <span className="w-6 h-6 rounded-full bg-brand-500/20 text-brand-400 flex items-center justify-center text-xs font-bold">2</span>
                  <span>Send Emails</span>
                </div>
                <span className="text-gray-600">→</span>
                <div className="flex items-center space-x-2 text-gray-400">
                  <span className="w-6 h-6 rounded-full bg-brand-500/20 text-brand-400 flex items-center justify-center text-xs font-bold">3</span>
                  <span>Track Results</span>
                </div>
              </div>
            </div>

            {/* Submit */}
            <div className="flex items-center space-x-4 pt-2">
              <button
                type="submit"
                disabled={loading}
                className="btn-primary flex items-center"
              >
                {loading ? (
                  <div className="flex items-center space-x-2">
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    <span>Creating...</span>
                  </div>
                ) : (
                  '🚀 Create Campaign'
                )}
              </button>
              <Link to="/campaigns" className="btn-secondary">
                Cancel
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default CreateCampaign;
