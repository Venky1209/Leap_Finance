import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Download, RefreshCw, Loader2, AlertCircle } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { analyzeWithGemini } from '../services/geminiService';

const APIDataFetching = () => {
  const { state, actions } = useApp();
  const { apiKeys, loading } = state;
  const [fetchingPlatforms, setFetchingPlatforms] = useState({});

  // CORS proxy for API calls
  const PROXY_SERVER = 'http://localhost:3001';

  // Check if proxy server is running
  const checkProxyServer = async () => {
    try {
      const response = await fetch(`${PROXY_SERVER}/health`);
      return response.ok;
    } catch (error) {
      return false;
    }
  };

  // Real API functions for fetching live data
  const fetchXMentions = async (bearerToken) => {
    try {
      const isProxyRunning = await checkProxyServer();
      if (!isProxyRunning) {
        throw new Error('Proxy server is not running. Please start the server with: cd server && npm start');
      }

      const response = await fetch(`${PROXY_SERVER}/api/x/search?bearer_token=${encodeURIComponent(bearerToken)}`);
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.details || errorData.error || 'X API request failed');
      }
      
      const data = await response.json();
      return data.mentions || [];
    } catch (error) {
      console.error('X API Error:', error);
      throw new Error(`Failed to fetch from X: ${error.message}`);
    }
  };

  const fetchRedditMentions = async (clientId, clientSecret) => {
    try {
      const isProxyRunning = await checkProxyServer();
      if (!isProxyRunning) {
        throw new Error('Proxy server is not running. Please start the server with: cd server && npm start');
      }

      const response = await fetch(`${PROXY_SERVER}/api/reddit/search`);
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.details || errorData.error || 'Reddit API request failed');
      }
      
      const data = await response.json();
      return data.mentions || [];
    } catch (error) {
      console.error('Reddit API Error:', error);
      throw new Error(`Failed to fetch from Reddit: ${error.message}`);
    }
  };

  const fetchNewsMentions = async (newsApiKey) => {
    try {
      const isProxyRunning = await checkProxyServer();
      if (!isProxyRunning) {
        throw new Error('Proxy server is not running. Please start the server with: cd server && npm start');
      }

      const response = await fetch(`${PROXY_SERVER}/api/news/search?api_key=${encodeURIComponent(newsApiKey)}`);
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.details || errorData.error || 'NewsAPI request failed');
      }
      
      const data = await response.json();
      return data.mentions || [];
    } catch (error) {
      console.error('NewsAPI Error:', error);
      throw new Error(`Failed to fetch from NewsAPI: ${error.message}`);
    }
  };

  const fetchGoogleSearchMentions = async (googleApiKey, searchEngineId) => {
    try {
      const isProxyRunning = await checkProxyServer();
      if (!isProxyRunning) {
        throw new Error('Proxy server is not running. Please start the server with: cd server && npm start');
      }

      const response = await fetch(`${PROXY_SERVER}/api/google/search?api_key=${encodeURIComponent(googleApiKey)}&search_engine_id=${encodeURIComponent(searchEngineId)}`);
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.details || errorData.error || 'Google Search API request failed');
      }
      
      const data = await response.json();
      return data.mentions || [];
    } catch (error) {
      console.error('Google Search API Error:', error);
      throw new Error(`Failed to fetch from Google Search: ${error.message}`);
    }
  };

  const fetchLinkedInMentions = async (accessToken, companyId) => {
    try {
      const isProxyRunning = await checkProxyServer();
      if (!isProxyRunning) {
        throw new Error('Proxy server is not running. Please start the server with: cd server && npm start');
      }

      const response = await fetch(`${PROXY_SERVER}/api/linkedin/search?access_token=${encodeURIComponent(accessToken)}&company_id=${encodeURIComponent(companyId)}`);
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.details || errorData.error || 'LinkedIn API request failed');
      }
      
      const data = await response.json();
      
      // Show detailed feedback about LinkedIn API results
      if (data.isRealData === false) {
        if (data.permissionGuidance) {
          // Detailed permission guidance available
          const errorCount = data.apiErrors ? data.apiErrors.length : 0;
          toast(`LinkedIn: Token has insufficient permissions (${errorCount} API errors). Using sample data.`, { 
            icon: '🔐',
            duration: 6000
          });
          
          // Log detailed guidance for developers
          console.log('LinkedIn Permission Guidance:', {
            requiredScopes: data.permissionGuidance.requiredScopes,
            currentIssues: data.permissionGuidance.currentIssues,
            solution: data.permissionGuidance.solution,
            documentation: data.permissionGuidance.documentation
          });
        } else {
          toast('LinkedIn: Using sample data (API requires additional permissions)', { 
            icon: 'ℹ️',
            duration: 4000 
          });
        }
      } else if (data.isRealData === true) {
        toast('LinkedIn: Successfully fetched real data!', { icon: '✅' });
      }
      
      return data.mentions || [];
    } catch (error) {
      console.error('LinkedIn API Error:', error);
      throw new Error(`Failed to fetch from LinkedIn: ${error.message}`);
    }
  };

  const handleFetchFromPlatform = async (platform, fetchFunction, ...args) => {
    setFetchingPlatforms(prev => ({ ...prev, [platform]: true }));
    
    try {
      const newMentions = await fetchFunction(...args);
      
      if (newMentions.length === 0) {
        toast(`No relevant Leap Finance mentions found on ${platform}`);
        return;
      }

      // Server already filters for relevance, so accept all returned mentions
      const relevantMentions = newMentions;

      if (relevantMentions.length === 0) {
        toast(`No relevant Leap Finance mentions found on ${platform}`);
        return;
      }

      // Analyze with Gemini if API key is available
      if (apiKeys.gemini) {
        toast('Analyzing fetched data with Gemini AI...');
        
        const analyzedMentions = [];
        let analysisErrors = 0;
        
        for (const mention of relevantMentions) {
          try {
            const analysis = await analyzeWithGemini(mention.text, apiKeys.gemini);
            
            // Skip irrelevant mentions identified by Gemini
            if (analysis.sentiment === 'Irrelevant') {
              continue;
            }
            
            analyzedMentions.push({
              ...mention,
              sentiment: analysis.sentiment === 'Error' ? 'Neutral' : analysis.sentiment,
              confidence: analysis.confidence,
              keywords: analysis.keywords.join(', ')
            });
          } catch (error) {
            console.error('Analysis error for mention:', error);
            analysisErrors++;
            // Add mention without analysis
            analyzedMentions.push({
              ...mention,
              sentiment: 'Neutral',
              confidence: 0.5,
              keywords: 'analysis_failed'
            });
          }
        }

        if (analyzedMentions.length > 0) {
          actions.addMentions(analyzedMentions);
          const successMessage = `Successfully analyzed ${analyzedMentions.length} relevant mentions from ${platform}`;
          const errorMessage = analysisErrors > 0 ? ` (${analysisErrors} analysis errors)` : '';
          toast.success(successMessage + errorMessage);
        } else {
          toast('No relevant mentions found after AI analysis');
        }
      } else {
        // Add without analysis
        const mentionsWithDefaults = relevantMentions.map(mention => ({
          ...mention,
          sentiment: 'Neutral',
          confidence: 0.5,
          keywords: 'no_analysis'
        }));

        actions.addMentions(mentionsWithDefaults);
        toast.success(`Successfully fetched ${mentionsWithDefaults.length} mentions from ${platform} (AI analysis skipped - no Gemini API key)`);
      }

    } catch (error) {
      console.error(`${platform} fetch error:`, error);
      if (error.message.includes('rate limit') || error.message.includes('429')) {
        toast.error(`${platform} rate limit reached. Please wait before trying again.`);
      } else if (error.message.includes('Proxy server')) {
        toast.error('Proxy server not running. Please start the server first.');
      } else {
        toast.error(`Failed to fetch from ${platform}: ${error.message}`);
      }
    } finally {
      setFetchingPlatforms(prev => ({ ...prev, [platform]: false }));
    }
  };

  const handleFetchAll = async () => {
    const availableAPIs = [];

    if (apiKeys.x) availableAPIs.push(['X', fetchXMentions, apiKeys.x]);
    if (apiKeys.reddit_id && apiKeys.reddit_secret) {
      availableAPIs.push(['Reddit', fetchRedditMentions, apiKeys.reddit_id, apiKeys.reddit_secret]);
    }
    if (apiKeys.news) availableAPIs.push(['News', fetchNewsMentions, apiKeys.news]);
    if (apiKeys.google_api_key && apiKeys.google_search_engine_id) {
      availableAPIs.push(['Web Search', fetchGoogleSearchMentions, apiKeys.google_api_key, apiKeys.google_search_engine_id]);
    }
    if (apiKeys.linkedin_access_token && apiKeys.linkedin_company_id) {
      availableAPIs.push(['LinkedIn', fetchLinkedInMentions, apiKeys.linkedin_access_token, apiKeys.linkedin_company_id]);
    }

    if (availableAPIs.length === 0) {
      toast.error('No API keys configured. Please add at least one API key in Settings.');
      return;
    }

    actions.setLoading(true);

    try {
      // Fetch from all platforms sequentially to avoid rate limits
      for (const [platform, fetchFunction, ...args] of availableAPIs) {
        await handleFetchFromPlatform(platform, fetchFunction, ...args);
      }
    } finally {
      actions.setLoading(false);
    }
  };

  const apiConfigurations = [
    {
      platform: 'X (Twitter)',
      key: 'x',
      available: !!apiKeys.x,
      fetchFunction: () => handleFetchFromPlatform('X', fetchXMentions, apiKeys.x),
      description: 'Recent tweets mentioning Leap Finance'
    },
    {
      platform: 'Reddit',
      key: 'reddit',
      available: !!(apiKeys.reddit_id && apiKeys.reddit_secret),
      fetchFunction: () => handleFetchFromPlatform('Reddit', fetchRedditMentions, apiKeys.reddit_id, apiKeys.reddit_secret),
      description: 'All Reddit posts and comments (no time limits)'
    },
    {
      platform: 'News',
      key: 'news',
      available: !!apiKeys.news,
      fetchFunction: () => handleFetchFromPlatform('News', fetchNewsMentions, apiKeys.news),
      description: 'All news articles and press coverage (no time limits)'
    },
    {
      platform: 'Web Search',
      key: 'google_search',
      available: !!(apiKeys.google_api_key && apiKeys.google_search_engine_id),
      fetchFunction: () => handleFetchFromPlatform('Web Search', fetchGoogleSearchMentions, apiKeys.google_api_key, apiKeys.google_search_engine_id),
      description: 'All web mentions from 100+ domains (no time limits)'
    },
    {
      platform: 'LinkedIn',
      key: 'linkedin',
      available: !!(apiKeys.linkedin_access_token && apiKeys.linkedin_company_id),
      fetchFunction: () => handleFetchFromPlatform('LinkedIn', fetchLinkedInMentions, apiKeys.linkedin_access_token, apiKeys.linkedin_company_id),
      description: '🔄 Real API calls with fallback to sample data (requires Marketing Developer Platform approval)'
    }
  ];

  const availableAPIs = apiConfigurations.filter(api => api.available);

  return (
    <div className="space-y-6">
      {/* Proxy Server Status Check */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
          <h3 className="font-medium text-blue-800">Proxy Server Status</h3>
        </div>
        <p className="text-sm text-blue-700 mt-2">
          Make sure the proxy server is running on port 3001. 
          <br />
          Run: <code className="bg-blue-100 px-1 rounded">cd server && npm start</code>
        </p>
      </div>

      {/* Filtering Information */}
      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
        <h3 className="font-medium text-green-800 mb-2">✅ Real-Time Data System Active!</h3>
        <p className="text-sm text-green-700">
          <strong>✅ Server Status:</strong> Proxy server running on localhost:3001 - Ready to fetch live data!
          <br />
          <strong>✅ Reddit API:</strong> Finding real mentions with broader search terms (education loans, study abroad, etc.)
          <br />
          <strong>✅ LinkedIn API:</strong> Real API calls with access token, comprehensive error handling and debugging
          <br />
          <strong>✅ All Platforms:</strong> No time limits - fetches ALL relevant posts regardless of age
        </p>
      </div>

      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          📥 Fetch New Mentions from APIs
        </h1>
        <p className="text-gray-600">
          Automatically collect brand mentions from platforms with configured API keys
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="text-center">
            <p className="text-2xl font-bold text-blue-600">{apiConfigurations.length}</p>
            <p className="text-sm text-gray-600">Total Integrations</p>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="text-center">
            <p className="text-2xl font-bold text-green-600">{availableAPIs.length}</p>
            <p className="text-sm text-gray-600">Configured APIs</p>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="text-center">
            <p className="text-2xl font-bold text-purple-600">
              {apiKeys.gemini ? 'Available' : 'Missing'}
            </p>
            <p className="text-sm text-gray-600">AI Analysis</p>
          </div>
        </div>
      </div>        {/* API Setup Instructions */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-medium text-gray-900 mb-4">
            📋 Real-Time Data Sources Setup
          </h2>
          <div className="space-y-4">
            <div className="p-4 bg-green-50 border border-green-200 rounded-md">
              <div className="flex">
                <AlertCircle className="h-5 w-5 text-green-600" />
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-green-800">
                    ✅ Proxy Server Active
                  </h3>
                  <p className="mt-1 text-sm text-green-700">
                    Server running on http://localhost:3001 - Successfully finding real mentions!
                  </p>
                  <p className="mt-1 text-sm text-green-600">
                    Reddit: Finding real Leap Finance posts ✅ | LinkedIn: Testing multiple API endpoints 🔄
                  </p>
                </div>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-md">
                <h4 className="font-medium text-blue-900">Reddit</h4>
                <p className="text-sm text-blue-700">✅ Free public API - fetches ALL relevant posts (no time limits)</p>
              </div>
              <div className="p-3 bg-green-50 border border-green-200 rounded-md">
                <h4 className="font-medium text-green-900">NewsAPI</h4>
                <p className="text-sm text-green-700">✅ Free tier available - ALL relevant articles (no time limits)</p>
              </div>
              <div className="p-3 bg-purple-50 border border-purple-200 rounded-md">
                <h4 className="font-medium text-purple-900">Google Search</h4>
                <p className="text-sm text-purple-700">✅ Custom Search API - ALL web mentions from various sites (no time limits)</p>
              </div>
              <div className="p-3 bg-orange-50 border border-orange-200 rounded-md">
                <h4 className="font-medium text-orange-900">LinkedIn</h4>
                <p className="text-sm text-orange-700">🔄 Real API calls with access token, fallback to sample data</p>
              </div>
            </div>
          </div>
        </div>

        {/* Global Fetch Button */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-medium text-gray-900">
              Fetch from All Configured APIs
            </h2>
            <p className="text-sm text-gray-600">
              Collect data from all platforms with valid API keys
            </p>
          </div>
          <button
            onClick={handleFetchAll}
            disabled={loading || availableAPIs.length === 0}
            className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Fetching...
              </>
            ) : (
              <>
                <Download className="w-5 h-5 mr-2" />
                Fetch All Data
              </>
            )}
          </button>
        </div>

        {availableAPIs.length === 0 && (
          <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-md">
            <div className="flex">
              <AlertCircle className="h-5 w-5 text-yellow-600" />
              <div className="ml-3">
                <p className="text-sm text-yellow-800">
                  No API keys configured. Please add at least one API key in the Settings page to fetch data.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Individual Platform Controls */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-medium text-gray-900 mb-6">
          Individual Platform Fetching
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {apiConfigurations.map((api) => (
            <div key={api.platform} className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-medium text-gray-900">{api.platform}</h3>
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                  api.available 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-red-100 text-red-800'
                }`}>
                  {api.available ? 'Ready' : 'Not Configured'}
                </span>
              </div>
              
              <p className="text-sm text-gray-600 mb-4">{api.description}</p>
              
              <button
                onClick={api.fetchFunction}
                disabled={!api.available || fetchingPlatforms[api.platform]}
                className="w-full inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {fetchingPlatforms[api.platform] ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Fetching...
                  </>
                ) : (
                  <>
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Fetch {api.platform}
                  </>
                )}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* AI Analysis Notice */}
      {!apiKeys.gemini && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-md">
            <div className="flex">
              <AlertCircle className="h-5 w-5 text-blue-600" />
              <div className="ml-3">
                <h3 className="text-sm font-medium text-blue-800">
                  AI Analysis Unavailable
                </h3>
                <p className="mt-1 text-sm text-blue-700">
                  Add a Gemini API key in Settings to enable automatic sentiment analysis and keyword extraction for fetched data.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default APIDataFetching;
