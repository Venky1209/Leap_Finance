import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { Filter, Calendar, Trash2 } from 'lucide-react';
import { format, isAfter, subHours, subDays } from 'date-fns';

const RecentMentions = () => {
  const { state } = useApp();
  const { mentions } = state;
  
  const [timeFilter, setTimeFilter] = useState('all');
  const [platformFilter, setPlatformFilter] = useState('all');
  const [sentimentFilter, setSentimentFilter] = useState('all');

  // Get unique platforms for filter
  const platforms = useMemo(() => {
    return [...new Set(mentions.map(m => m.platform))];
  }, [mentions]);

  // Filter mentions based on selected filters
  const filteredMentions = useMemo(() => {
    let filtered = [...mentions];

    // Time filter
    if (timeFilter !== 'all') {
      const now = new Date();
      const timeThreshold = timeFilter === '24h' 
        ? subHours(now, 24)
        : timeFilter === '48h' 
        ? subHours(now, 48)
        : timeFilter === '7d'
        ? subDays(now, 7)
        : now;
      
      filtered = filtered.filter(mention => {
        const mentionDate = new Date(mention.timestamp);
        return isAfter(mentionDate, timeThreshold);
      });
    }

    // Platform filter
    if (platformFilter !== 'all') {
      filtered = filtered.filter(mention => mention.platform === platformFilter);
    }

    // Sentiment filter
    if (sentimentFilter !== 'all') {
      filtered = filtered.filter(mention => mention.sentiment === sentimentFilter);
    }

    // Sort by timestamp (newest first)
    return filtered.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  }, [mentions, timeFilter, platformFilter, sentimentFilter]);

  const getSentimentBadgeClass = (sentiment) => {
    switch (sentiment) {
      case 'Positive': return 'bg-green-100 text-green-800';
      case 'Negative': return 'bg-red-100 text-red-800';
      case 'Neutral': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPlatformBadgeClass = (platform) => {
    switch (platform.toLowerCase()) {
      case 'instagram': return 'bg-pink-100 text-pink-800';
      case 'linkedin': return 'bg-blue-100 text-blue-800';
      case 'x':
      case 'twitter': return 'bg-sky-100 text-sky-800';
      case 'reddit': return 'bg-orange-100 text-orange-800';
      case 'youtube': return 'bg-red-100 text-red-800';
      case 'news': return 'bg-gray-100 text-gray-800';
      default: return 'bg-purple-100 text-purple-800';
    }
  };

  const clearFilters = () => {
    setTimeFilter('all');
    setPlatformFilter('all');
    setSentimentFilter('all');
  };

  if (mentions.length === 0) {
    return (
      <div className="text-center py-12">
        <Calendar className="mx-auto h-12 w-12 text-gray-400" />
        <h3 className="mt-2 text-sm font-medium text-gray-900">No mentions available</h3>
        <p className="mt-1 text-sm text-gray-500">
          Add some data via Manual Analysis or API Data Fetching to see recent mentions.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          ⏱️ Recent Mentions
        </h1>
        <p className="text-gray-600">
          View and filter recent brand mentions across all platforms
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-medium text-gray-900 flex items-center">
            <Filter className="w-5 h-5 mr-2" />
            Filters
          </h2>
          <button
            onClick={clearFilters}
            className="inline-flex items-center px-3 py-1.5 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
          >
            <Trash2 className="w-4 h-4 mr-1" />
            Clear
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Time Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Time Range
            </label>
            <select
              value={timeFilter}
              onChange={(e) => setTimeFilter(e.target.value)}
              className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
            >
              <option value="all">All Time</option>
              <option value="24h">Last 24 Hours</option>
              <option value="48h">Last 48 Hours</option>
              <option value="7d">Last 7 Days</option>
            </select>
          </div>

          {/* Platform Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Platform
            </label>
            <select
              value={platformFilter}
              onChange={(e) => setPlatformFilter(e.target.value)}
              className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
            >
              <option value="all">All Platforms</option>
              {platforms.map(platform => (
                <option key={platform} value={platform}>{platform}</option>
              ))}
            </select>
          </div>

          {/* Sentiment Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Sentiment
            </label>
            <select
              value={sentimentFilter}
              onChange={(e) => setSentimentFilter(e.target.value)}
              className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
            >
              <option value="all">All Sentiments</option>
              <option value="Positive">Positive</option>
              <option value="Neutral">Neutral</option>
              <option value="Negative">Negative</option>
            </select>
          </div>
        </div>

        <div className="mt-4 text-sm text-gray-600">
          Showing {filteredMentions.length} of {mentions.length} mentions
        </div>
      </div>

      {/* Mentions List */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        {filteredMentions.length === 0 ? (
          <div className="text-center py-12">
            <Filter className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No mentions match your filters</h3>
            <p className="mt-1 text-sm text-gray-500">
              Try adjusting your filter criteria to see more results.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {filteredMentions.map((mention, index) => (
              <div key={index} className="p-6 hover:bg-gray-50 transition-colors duration-150">
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    {/* Header with badges */}
                    <div className="flex items-center space-x-2 mb-2">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getPlatformBadgeClass(mention.platform)}`}>
                        {mention.platform}
                      </span>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getSentimentBadgeClass(mention.sentiment)}`}>
                        {mention.sentiment}
                      </span>
                      {mention.confidence && (
                        <span className="text-xs text-gray-500">
                          {Math.round(mention.confidence * 100)}% confidence
                        </span>
                      )}
                    </div>

                    {/* Content */}
                    <p className="text-gray-900 mb-2">
                      "{mention.text}"
                    </p>

                    {/* Metadata */}
                    <div className="flex items-center space-x-4 text-sm text-gray-500">
                      <span>By @{mention.username}</span>
                      <span>•</span>
                      <span>{format(new Date(mention.timestamp), 'MMM d, yyyy \'at\' h:mm a')}</span>
                      {mention['likes/score'] && parseInt(mention['likes/score']) > 0 && (
                        <>
                          <span>•</span>
                          <span>{parseInt(mention['likes/score'])} likes/score</span>
                        </>
                      )}
                    </div>

                    {/* Keywords */}
                    {mention.keywords && (
                      <div className="mt-2">
                        <div className="flex flex-wrap gap-1">
                          {mention.keywords.split(', ').map((keyword, i) => (
                            <span
                              key={i}
                              className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800"
                            >
                              {keyword.trim()}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* URL Link */}
                  {mention.url && (
                    <div className="ml-4 flex-shrink-0">
                      <a
                        href={mention.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                      >
                        View →
                      </a>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default RecentMentions;
