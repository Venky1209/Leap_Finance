import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { Search, TrendingUp, MessageSquare } from 'lucide-react';
import SentimentChart from './charts/SentimentChart';

const SpecificAnalysis = () => {
  const { state } = useApp();
  const { mentions } = state;
  
  const [selectedPlatform, setSelectedPlatform] = useState('');

  // Get unique platforms
  const platforms = useMemo(() => {
    return [...new Set(mentions.map(m => m.platform))];
  }, [mentions]);

  // Filter mentions by selected platform
  const platformMentions = useMemo(() => {
    if (!selectedPlatform) return [];
    return mentions.filter(m => m.platform === selectedPlatform);
  }, [mentions, selectedPlatform]);

  // Calculate platform metrics
  const platformMetrics = useMemo(() => {
    if (platformMentions.length === 0) return null;

    const sentimentCounts = platformMentions.reduce((acc, mention) => {
      acc[mention.sentiment] = (acc[mention.sentiment] || 0) + 1;
      return acc;
    }, {});

    const totalEngagement = platformMentions.reduce((sum, mention) => {
      return sum + (parseInt(mention['likes/score']) || 0);
    }, 0);

    const avgEngagement = Math.round(totalEngagement / platformMentions.length) || 0;

    const positivePercentage = Math.round(
      ((sentimentCounts.Positive || 0) / platformMentions.length) * 100
    );

    // Get top keywords
    const allKeywords = platformMentions
      .map(m => m.keywords)
      .filter(k => k)
      .join(', ')
      .split(', ')
      .filter(k => k.trim());

    const keywordCounts = allKeywords.reduce((acc, keyword) => {
      const cleanKeyword = keyword.trim().toLowerCase();
      acc[cleanKeyword] = (acc[cleanKeyword] || 0) + 1;
      return acc;
    }, {});

    const topKeywords = Object.entries(keywordCounts)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 10)
      .map(([keyword]) => keyword);

    return {
      sentimentCounts,
      totalEngagement,
      avgEngagement,
      positivePercentage,
      topKeywords
    };
  }, [platformMentions]);

  const getSentimentColor = (sentiment) => {
    switch (sentiment) {
      case 'Positive': return 'text-green-600';
      case 'Negative': return 'text-red-600';
      case 'Neutral': return 'text-gray-600';
      default: return 'text-gray-600';
    }
  };

  if (mentions.length === 0) {
    return (
      <div className="text-center py-12">
        <Search className="mx-auto h-12 w-12 text-gray-400" />
        <h3 className="mt-2 text-sm font-medium text-gray-900">No data to analyze</h3>
        <p className="mt-1 text-sm text-gray-500">
          Add some mentions data to perform specific platform analysis.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          🔍 Specific Platform Analysis
        </h1>
        <p className="text-gray-600">
          Deep dive into individual platform performance and sentiment analysis
        </p>
      </div>

      {/* Platform Selection */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4">
          Select a Platform to Analyze
        </h2>
        <select
          value={selectedPlatform}
          onChange={(e) => setSelectedPlatform(e.target.value)}
          className="block w-full max-w-md rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
        >
          <option value="">Choose a platform...</option>
          {platforms.map(platform => (
            <option key={platform} value={platform}>
              {platform} ({mentions.filter(m => m.platform === platform).length} mentions)
            </option>
          ))}
        </select>
      </div>

      {/* Analysis Results */}
      {selectedPlatform && platformMetrics && (
        <>
          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="text-center">
                <MessageSquare className="mx-auto h-8 w-8 text-blue-600 mb-2" />
                <p className="text-2xl font-bold text-gray-900">{platformMentions.length}</p>
                <p className="text-sm text-gray-600">Total Mentions</p>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="text-center">
                <TrendingUp className="mx-auto h-8 w-8 text-green-600 mb-2" />
                <p className="text-2xl font-bold text-green-600">{platformMetrics.positivePercentage}%</p>
                <p className="text-sm text-gray-600">Positive Sentiment</p>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="text-center">
                <p className="text-2xl font-bold text-purple-600">{platformMetrics.totalEngagement}</p>
                <p className="text-sm text-gray-600">Total Engagement</p>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="text-center">
                <p className="text-2xl font-bold text-orange-600">{platformMetrics.avgEngagement}</p>
                <p className="text-sm text-gray-600">Avg. Engagement</p>
              </div>
            </div>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Sentiment Distribution */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                {selectedPlatform} Sentiment Distribution
              </h3>
              <SentimentChart data={platformMetrics.sentimentCounts} />
            </div>

            {/* Top Keywords */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Top Keywords on {selectedPlatform}
              </h3>
              {platformMetrics.topKeywords.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {platformMetrics.topKeywords.map((keyword, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800"
                    >
                      {keyword}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500">No keywords available</p>
              )}
            </div>
          </div>

          {/* Detailed Mentions */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              All {selectedPlatform} Mentions
            </h3>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Content
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      User
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Sentiment
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Engagement
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Date
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {platformMentions.map((mention, index) => (
                    <tr key={index} className="hover:bg-gray-50">
                      <td className="px-6 py-4 text-sm text-gray-900">
                        <div className="max-w-xs truncate">
                          {mention.text}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        @{mention.username}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`text-sm font-medium ${getSentimentColor(mention.sentiment)}`}>
                          {mention.sentiment}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {mention['likes/score'] || 0}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(mention.timestamp).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Sentiment Breakdown */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Sentiment Breakdown
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {Object.entries(platformMetrics.sentimentCounts).map(([sentiment, count]) => {
                const percentage = Math.round((count / platformMentions.length) * 100);
                return (
                  <div key={sentiment} className="text-center p-4 border rounded-lg">
                    <p className={`text-2xl font-bold ${getSentimentColor(sentiment)}`}>
                      {count}
                    </p>
                    <p className="text-sm text-gray-600">{sentiment}</p>
                    <p className="text-xs text-gray-500">{percentage}%</p>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}

      {/* No Platform Selected */}
      {!selectedPlatform && (
        <div className="text-center py-12">
          <Search className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">Select a platform to begin analysis</h3>
          <p className="mt-1 text-sm text-gray-500">
            Choose a platform from the dropdown above to see detailed analytics.
          </p>
        </div>
      )}
    </div>
  );
};

export default SpecificAnalysis;
