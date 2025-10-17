import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { format, subDays, startOfDay } from 'date-fns';

const EngagementMetrics = ({ mentions }) => {
  // Group mentions by day and calculate engagement
  const engagementData = React.useMemo(() => {
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = startOfDay(subDays(new Date(), 6 - i));
      return {
        date: format(date, 'MM/dd'),
        fullDate: date,
        engagement: 0,
        mentions: 0
      };
    });

    mentions.forEach(mention => {
      const mentionDate = startOfDay(new Date(mention.timestamp));
      const dayData = last7Days.find(day => 
        day.fullDate.getTime() === mentionDate.getTime()
      );
      
      if (dayData) {
        dayData.engagement += parseInt(mention['likes/score']) || 0;
        dayData.mentions += 1;
      }
    });

    return last7Days;
  }, [mentions]);

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-gray-200 rounded shadow">
          <p className="font-medium">{label}</p>
          <p className="text-sm text-blue-600">
            Engagement: {payload[0].value}
          </p>
          <p className="text-sm text-green-600">
            Mentions: {payload[1].value}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="text-center">
          <p className="text-2xl font-bold text-blue-600">
            {engagementData.reduce((sum, day) => sum + day.engagement, 0)}
          </p>
          <p className="text-sm text-gray-600">Total Engagement (7 days)</p>
        </div>
        <div className="text-center">
          <p className="text-2xl font-bold text-green-600">
            {engagementData.reduce((sum, day) => sum + day.mentions, 0)}
          </p>
          <p className="text-sm text-gray-600">Total Mentions (7 days)</p>
        </div>
        <div className="text-center">
          <p className="text-2xl font-bold text-purple-600">
            {Math.round(
              engagementData.reduce((sum, day) => sum + day.engagement, 0) /
              Math.max(engagementData.reduce((sum, day) => sum + day.mentions, 0), 1)
            )}
          </p>
          <p className="text-sm text-gray-600">Avg. Engagement per Mention</p>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={250}>
        <LineChart data={engagementData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" />
          <YAxis yAxisId="left" />
          <YAxis yAxisId="right" orientation="right" />
          <Tooltip content={<CustomTooltip />} />
          <Line 
            yAxisId="left"
            type="monotone" 
            dataKey="engagement" 
            stroke="#3b82f6" 
            strokeWidth={2}
            dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }}
          />
          <Line 
            yAxisId="right"
            type="monotone" 
            dataKey="mentions" 
            stroke="#22c55e" 
            strokeWidth={2}
            dot={{ fill: '#22c55e', strokeWidth: 2, r: 4 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default EngagementMetrics;
