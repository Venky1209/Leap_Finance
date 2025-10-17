import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Save, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { toast } from 'react-hot-toast';

const Settings = () => {
  const { state, actions } = useApp();
  const { apiKeys } = state;
  
  const [formData, setFormData] = useState(apiKeys);
  const [showKeys, setShowKeys] = useState({});

  const apiKeyFields = [
    {
      key: 'gemini',
      label: 'Gemini API Key',
      help: 'Get from Google AI Studio',
      helpUrl: 'https://aistudio.google.com/app/apikey',
      required: true
    },
    {
      key: 'x',
      label: 'X API Bearer Token',
      help: 'Get from X Developer Portal',
      helpUrl: 'https://developer.x.com/',
      required: false
    },
    {
      key: 'reddit_id',
      label: 'Reddit Client ID',
      help: 'Create an app on Reddit',
      helpUrl: 'https://www.reddit.com/prefs/apps',
      required: false
    },
    {
      key: 'reddit_secret',
      label: 'Reddit Client Secret',
      help: 'From your Reddit app settings',
      helpUrl: 'https://www.reddit.com/prefs/apps',
      required: false
    },
    {
      key: 'news',
      label: 'NewsAPI Key',
      help: 'Get from NewsAPI.org',
      helpUrl: 'https://newsapi.org/',
      required: false
    },
    {
      key: 'google_api_key',
      label: 'Google API Key',
      help: 'Get from Google Cloud Console (Enable Custom Search JSON API)',
      helpUrl: 'https://console.cloud.google.com/apis/credentials',
      required: false
    },
    {
      key: 'google_search_engine_id',
      label: 'Programmable Search Engine ID (cx)',
      help: 'Create a Programmable Search Engine first',
      helpUrl: 'https://programmablesearchengine.google.com/',
      required: false
    },
    {
      key: 'linkedin_access_token',
      label: 'LinkedIn Access Token',
      help: 'OAuth 2.0 Access Token (NOT the Client Secret) - see OAuth helper',
      helpUrl: 'https://www.linkedin.com/developers/',
      required: false
    },
    {
      key: 'linkedin_company_id',
      label: 'LinkedIn Company ID',
      help: 'Use "leap-global-education" or numeric ID from API',
      helpUrl: 'https://www.linkedin.com/help/linkedin/answer/a522735',
      required: false
    }
  ];

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const toggleShowKey = (key) => {
    setShowKeys({
      ...showKeys,
      [key]: !showKeys[key]
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    actions.setApiKeys(formData);
    toast.success('API keys saved successfully!');
  };

  const clearAllKeys = () => {
    const emptyKeys = Object.keys(formData).reduce((acc, key) => {
      acc[key] = '';
      return acc;
    }, {});
    setFormData(emptyKeys);
    actions.setApiKeys(emptyKeys);
    toast.success('All API keys cleared!');
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            ⚙️ Settings
          </h1>
          <p className="text-gray-600">
            Configure API keys for data collection and analysis
          </p>
        </div>

        {/* Google Custom Search Setup Instructions */}
        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-md">
          <div className="flex">
            <AlertCircle className="h-5 w-5 text-green-600 mt-0.5" />
            <div className="ml-3">
              <h3 className="text-sm font-medium text-green-800">
                ✅ Google Custom Search Engine - READY!
              </h3>
              <div className="mt-2 text-sm text-green-700">
                <p className="mb-2"><strong>✅ Step 1:</strong> Search Engine Created & Sites Added! Your Search Engine ID: <code className="bg-green-100 px-2 py-1 rounded text-green-900">a611e0f2321c54da4</code></p>
                <p className="mb-2"><strong>✅ Step 2:</strong> Sites Configured! Includes LinkedIn, Glassdoor, Quora, Reddit, news sites, and 100+ relevant domains</p>
                <p className="mb-2"><strong>⏳ Step 3:</strong> Get an API Key from <a href="https://console.cloud.google.com/apis/credentials" target="_blank" className="underline">Google Cloud Console</a> and enable "Custom Search JSON API"</p>
                <p className="mb-2"><strong>📝 Step 4:</strong> Enter your API key below and start fetching real web mentions!</p>
                <p className="mb-2"><strong>🎯 What you'll get:</strong> Real mentions from LinkedIn posts, Glassdoor reviews, Quora discussions, news articles, blogs, forums, and social media discussing Leap Finance</p>
              </div>
            </div>
          </div>
        </div>

        {/* LinkedIn API Setup Instructions */}
        <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-md">
          <div className="flex">
            <AlertCircle className="h-5 w-5 text-blue-600 mt-0.5" />
            <div className="ml-3">
              <h3 className="text-sm font-medium text-blue-800">
                LinkedIn API Setup (You Have App Credentials!)
              </h3>
              <div className="mt-2 text-sm text-blue-700">
                <p className="mb-2"><strong>✅ Your Client ID:</strong> <code className="bg-blue-100 px-2 py-1 rounded text-blue-900">86k8gvbhfiaqj8</code></p>
                <p className="mb-2"><strong>✅ Your Company:</strong> <code className="bg-blue-100 px-2 py-1 rounded text-blue-900">leap-global-education</code></p>
                <p className="mb-2"><strong>⏳ Missing:</strong> OAuth Access Token (NOT the Client Secret)</p>
                <p className="mb-2"><strong>🔧 Quick Test:</strong> Use <code className="bg-blue-100 px-2 py-1 rounded text-blue-900">demo_token_for_testing</code> as Access Token and <code className="bg-blue-100 px-2 py-1 rounded text-blue-900">leap-global-education</code> as Company ID</p>
                <p className="mb-2"><strong>� For Real Data:</strong> Complete OAuth flow (requires Marketing Developer Platform approval)</p>
                <p className="mb-2"><strong>📝 Helper:</strong> Check the <code>linkedin_oauth_helper.html</code> file created in your project folder</p>
              </div>
            </div>
          </div>
        </div>

        {/* Warning about data persistence */}
        <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-md">
          <div className="flex">
            <AlertCircle className="h-5 w-5 text-blue-600 mt-0.5" />
            <div className="ml-3">
              <h3 className="text-sm font-medium text-blue-800">
                Data Storage Notice
              </h3>
              <p className="mt-1 text-sm text-blue-700">
                API keys are stored locally in your browser and are not sent to any external servers. 
                They will persist until you clear your browser data or manually clear them here.
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {apiKeyFields.map((field) => (
            <div key={field.key}>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {field.label}
                {field.required && <span className="text-red-500 ml-1">*</span>}
              </label>
              <div className="relative">
                <input
                  type={showKeys[field.key] ? 'text' : 'password'}
                  name={field.key}
                  value={formData[field.key] || ''}
                  onChange={handleInputChange}
                  className="block w-full pr-10 rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  placeholder={field.key === 'google_search_engine_id' ? 'a611e0f2321c54da4' : `Enter your ${field.label.toLowerCase()}`}
                />
                <button
                  type="button"
                  onClick={() => toggleShowKey(field.key)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                >
                  {showKeys[field.key] ? (
                    <EyeOff className="h-4 w-4 text-gray-400" />
                  ) : (
                    <Eye className="h-4 w-4 text-gray-400" />
                  )}
                </button>
              </div>
              <p className="mt-1 text-sm text-gray-500">
                {field.help}.{' '}
                <a
                  href={field.helpUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:text-blue-800"
                >
                  Get your key here →
                </a>
              </p>
            </div>
          ))}

          <div className="flex items-center justify-between pt-4">
            <button
              type="button"
              onClick={clearAllKeys}
              className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Clear All Keys
            </button>
            
            <button
              type="submit"
              className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              <Save className="w-5 h-5 mr-2" />
              Save API Keys
            </button>
          </div>
        </form>

        {/* Project Info */}
        <div className="mt-8 pt-6 border-t border-gray-200">
          <div className="text-center">
            <p className="text-sm text-gray-500">
              Project Due Date: <span className="font-medium text-gray-900">July 31, 2025</span>
            </p>
            <p className="text-xs text-gray-400 mt-1">
              Leap Finance Brand Perception Dashboard
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
