import React from 'react';
import { useApp } from '../context/AppContext';
import { 
  TrendingUp, 
  MessageSquare, 
  ThumbsUp, 
  Users,
  Instagram,
  Linkedin,
  Twitter,
  MessageCircle
} from 'lucide-react';
import SentimentChart from './charts/SentimentChart';
import PlatformChart from './charts/PlatformChart';
import EngagementMetrics from './charts/EngagementMetrics';

const Dashboard = () => {
  const { state } = useApp();
  const { mentions } = state;

  // Calculate metrics
  const totalMentions = mentions.length;
  const sentimentCounts = mentions.reduce((acc, mention) => {
    acc[mention.sentiment] = (acc[mention.sentiment] || 0) + 1;
    return acc;
  }, {});

  const positivePercentage = totalMentions > 0 
    ? Math.round((sentimentCounts.Positive || 0) / totalMentions * 100) 
    : 0;

  const totalEngagement = mentions.reduce((sum, mention) => {
    return sum + (parseInt(mention['likes/score']) || 0);
  }, 0);

  const platformCounts = mentions.reduce((acc, mention) => {
    acc[mention.platform] = (acc[mention.platform] || 0) + 1;
    return acc;
  }, {});

  const getPlatformIcon = (platform) => {
    switch (platform.toLowerCase()) {
      case 'instagram': return Instagram;
      case 'linkedin': return Linkedin;
      case 'x':
      case 'twitter': return Twitter;
      case 'reddit': return MessageCircle;
      default: return MessageSquare;
    }
  };

  const getPlatformColor = (platform) => {
    switch (platform.toLowerCase()) {
      case 'instagram': return 'from-pink-500 to-purple-600';
      case 'linkedin': return 'from-blue-600 to-blue-700';
      case 'x':
      case 'twitter': return 'from-blue-400 to-blue-500';
      case 'reddit': return 'from-orange-500 to-red-500';
      default: return 'from-gray-500 to-gray-600';
    }
  };

  if (totalMentions === 0) {
    return (
      <div className="text-center py-12">
        <MessageSquare className="mx-auto h-12 w-12 text-gray-400" />
        <h3 className="mt-2 text-sm font-medium text-gray-900">No data available</h3>
        <p className="mt-1 text-sm text-gray-500">
          Add data via 'Manual Analysis' or 'API Data Fetching' to get started.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Brand Perception Dashboard
        </h1>
        <p className="text-gray-600">
          Monitor and analyze social media mentions for Leap Finance
        </p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <MessageSquare className="h-8 w-8 text-blue-600" />
            </div>
            <div className="ml-5 w-0 flex-1">
              <dl>
                <dt className="text-sm font-medium text-gray-500 truncate">
                  Total Mentions
                </dt>
                <dd className="text-2xl font-semibold text-gray-900">
                  {totalMentions}
                </dd>
              </dl>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <TrendingUp className="h-8 w-8 text-green-600" />
            </div>
            <div className="ml-5 w-0 flex-1">
              <dl>
                <dt className="text-sm font-medium text-gray-500 truncate">
                  Positive Sentiment
                </dt>
                <dd className="text-2xl font-semibold text-gray-900">
                  {positivePercentage}%
                </dd>
              </dl>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <ThumbsUp className="h-8 w-8 text-purple-600" />
            </div>
            <div className="ml-5 w-0 flex-1">
              <dl>
                <dt className="text-sm font-medium text-gray-500 truncate">
                  Total Engagement
                </dt>
                <dd className="text-2xl font-semibold text-gray-900">
                  {totalEngagement.toLocaleString()}
                </dd>
              </dl>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Users className="h-8 w-8 text-orange-600" />
            </div>
            <div className="ml-5 w-0 flex-1">
              <dl>
                <dt className="text-sm font-medium text-gray-500 truncate">
                  Platforms
                </dt>
                <dd className="text-2xl font-semibold text-gray-900">
                  {Object.keys(platformCounts).length}
                </dd>
              </dl>
            </div>
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sentiment Distribution */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            Overall Sentiment Distribution
          </h3>
          <SentimentChart data={sentimentCounts} />
        </div>

        {/* Platform Performance */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            Platform Performance
          </h3>
          <PlatformChart data={platformCounts} />
        </div>
      </div>

      {/* Platform Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {Object.entries(platformCounts).map(([platform, count]) => {
          const Icon = getPlatformIcon(platform);
          const gradientClass = getPlatformColor(platform);
          const platformMentions = mentions.filter(m => m.platform === platform);
          const platformPositive = platformMentions.filter(m => m.sentiment === 'Positive').length;
          const platformPositivePercentage = Math.round((platformPositive / count) * 100) || 0;
          
          return (
            <div key={platform} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
              <div className={`bg-gradient-to-r ${gradientClass} px-6 py-4`}>
                <div className="flex items-center">
                  <Icon className="h-8 w-8 text-white" />
                  <div className="ml-3">
                    <h4 className="text-lg font-medium text-white">{platform}</h4>
                    <p className="text-sm text-white opacity-90">{count} mentions</p>
                  </div>
                </div>
              </div>
              <div className="px-6 py-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm text-gray-600">Positive Sentiment</span>
                  <span className="text-sm font-medium text-gray-900">{platformPositivePercentage}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-green-600 h-2 rounded-full transition-all duration-300" 
                    style={{ width: `${platformPositivePercentage}%` }}
                  ></div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Engagement Metrics */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          Engagement Metrics
        </h3>
        <EngagementMetrics mentions={mentions} />
      </div>
    </div>
  );
};

export default Dashboard;
