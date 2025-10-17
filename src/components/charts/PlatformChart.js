import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const PlatformChart = ({ data }) => {
  const chartData = Object.entries(data).map(([platform, count]) => ({
    platform: platform,
    mentions: count,
    color: getPlatformColor(platform)
  }));

  function getPlatformColor(platform) {
    switch (platform.toLowerCase()) {
      case 'instagram': return '#e1306c';
      case 'linkedin': return '#0077b5';
      case 'x':
      case 'twitter': return '#1da1f2';
      case 'reddit': return '#ff4500';
      case 'youtube': return '#ff0000';
      case 'news': return '#4b5563';
      default: return '#6b7280';
    }
  }

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-2 border border-gray-200 rounded shadow">
          <p className="font-medium">{label}</p>
          <p className="text-sm text-gray-600">{payload[0].value} mentions</p>
        </div>
      );
    }
    return null;
  };

  if (chartData.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-500">
        No platform data available
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis 
          dataKey="platform" 
          tick={{ fontSize: 12 }}
          interval={0}
          angle={-45}
          textAnchor="end"
          height={80}
        />
        <YAxis />
        <Tooltip content={<CustomTooltip />} />
        <Bar 
          dataKey="mentions" 
          fill="#3b82f6"
          radius={[4, 4, 0, 0]}
        />
      </BarChart>
    </ResponsiveContainer>
  );
};

export default PlatformChart;
