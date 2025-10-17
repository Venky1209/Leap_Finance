import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ExternalLink, Plus, Loader2 } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { analyzeWithGemini } from '../services/geminiService';

const ManualAnalysis = () => {
  const { state, actions } = useApp();
  const { apiKeys, loading } = state;
  
  const [formData, setFormData] = useState({
    platform: 'Instagram',
    comments: '',
    postUrl: '',
    daysPosted: 1,
    likes: ''
  });

  const platformOptions = {
    Instagram: 'https://www.instagram.com/leap_finance/',
    LinkedIn: 'https://www.linkedin.com/company/leapfinance',
    Quora: 'https://www.quora.com/search?q=Leap%20Finance',
    X: 'https://x.com/leapfinance'
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!apiKeys.gemini) {
      toast.error('A Gemini API Key is required for analysis. Please add it in Settings.');
      return;
    }

    if (!formData.comments.trim()) {
      toast.error('Please paste at least one comment.');
      return;
    }

    actions.setLoading(true);

    try {
      const likesMatch = formData.likes.match(/(\d+)/);
      const likes = likesMatch ? parseInt(likesMatch[1]) : 0;

      const commentList = formData.comments
        .split('\n')
        .map(c => c.trim())
        .filter(c => c);

      const results = [];
      
      for (const comment of commentList) {
        const analysis = await analyzeWithGemini(comment, apiKeys.gemini);
        
        results.push({
          text: comment,
          username: 'manual_entry',
          platform: formData.platform,
          timestamp: new Date(Date.now() - formData.daysPosted * 24 * 60 * 60 * 1000).toISOString(),
          'likes/score': Math.floor(likes / commentList.length),
          url: formData.postUrl,
          sentiment: analysis.sentiment,
          confidence: analysis.confidence,
          keywords: analysis.keywords.join(', ')
        });
      }

      actions.addMentions(results);
      toast.success(`Analysis complete! ${results.length} records added.`);
      
      // Reset form
      setFormData({
        platform: 'Instagram',
        comments: '',
        postUrl: '',
        daysPosted: 1,
        likes: ''
      });

    } catch (error) {
      toast.error('Analysis failed: ' + error.message);
      actions.setError(error.message);
    } finally {
      actions.setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            ✍️ Manual Analysis
          </h1>
          <p className="text-gray-600">
            For platforms without a free public API (e.g., Instagram, LinkedIn)
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Platform Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Platform
            </label>
            <div className="flex items-center space-x-4">
              <select
                name="platform"
                value={formData.platform}
                onChange={handleInputChange}
                className="flex-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              >
                {Object.keys(platformOptions).map(platform => (
                  <option key={platform} value={platform}>
                    {platform}
                  </option>
                ))}
              </select>
              <a
                href={platformOptions[formData.platform]}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                <ExternalLink className="w-4 h-4 mr-2" />
                Visit {formData.platform}
              </a>
            </div>
          </div>

          {/* Comments Input */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Paste Comments (one per line)
            </label>
            <textarea
              name="comments"
              value={formData.comments}
              onChange={handleInputChange}
              rows={8}
              placeholder="Leap Finance's loan process was seamless!&#10;Their customer service is very slow."
              className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
            />
          </div>

          {/* Additional Fields */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Post URL (Optional)
              </label>
              <input
                type="url"
                name="postUrl"
                value={formData.postUrl}
                onChange={handleInputChange}
                className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                placeholder="https://..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Days Since Posted
              </label>
              <input
                type="number"
                name="daysPosted"
                value={formData.daysPosted}
                onChange={handleInputChange}
                min="0"
                className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Likes (e.g., '50 likes' or just '50')
              </label>
              <input
                type="text"
                name="likes"
                value={formData.likes}
                onChange={handleInputChange}
                className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                placeholder="50"
              />
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={loading || !apiKeys.gemini}
              className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Plus className="w-5 h-5 mr-2" />
                  Analyze and Save Data
                </>
              )}
            </button>
          </div>

          {!apiKeys.gemini && (
            <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-md">
              <p className="text-sm text-yellow-800">
                ⚠️ A Gemini API Key is required for analysis. Please add it in the Settings page.
              </p>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};

export default ManualAnalysis;
