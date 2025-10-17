import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Download, Loader2, FileText } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { generateReportWithGemini } from '../services/geminiService';

const ReportGenerator = () => {
  const { state } = useApp();
  const { mentions, apiKeys } = state;
  const [generatedReport, setGeneratedReport] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerateReport = async () => {
    if (mentions.length === 0) {
      toast.error('Cannot generate report with no data.');
      return;
    }

    if (!apiKeys.gemini) {
      toast.error('A Gemini API Key is required to generate reports.');
      return;
    }

    setIsGenerating(true);

    try {
      const report = await generateReportWithGemini(mentions, apiKeys.gemini);
      setGeneratedReport(report);
      toast.success('Report generated successfully!');
    } catch (error) {
      toast.error('Failed to generate report: ' + error.message);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownloadReport = () => {
    if (!generatedReport) {
      toast.error('No report to download. Generate a report first.');
      return;
    }

    const blob = new Blob([generatedReport], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `leap_finance_brand_report_${new Date().toISOString().split('T')[0]}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    toast.success('Report downloaded successfully!');
  };

  // Calculate some quick stats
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

  const platforms = [...new Set(mentions.map(m => m.platform))];

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          📄 Generate Summary Report
        </h1>
        <p className="text-gray-600">
          Create a comprehensive brand perception report using AI analysis
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="text-center">
            <p className="text-2xl font-bold text-blue-600">{totalMentions}</p>
            <p className="text-sm text-gray-600">Total Mentions</p>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="text-center">
            <p className="text-2xl font-bold text-green-600">{positivePercentage}%</p>
            <p className="text-sm text-gray-600">Positive Sentiment</p>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="text-center">
            <p className="text-2xl font-bold text-purple-600">{totalEngagement}</p>
            <p className="text-sm text-gray-600">Total Engagement</p>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="text-center">
            <p className="text-2xl font-bold text-orange-600">{platforms.length}</p>
            <p className="text-sm text-gray-600">Platforms Monitored</p>
          </div>
        </div>
      </div>

      {/* Report Generation */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-medium text-gray-900">
            AI-Generated Report
          </h2>
          <div className="flex space-x-3">
            <button
              onClick={handleGenerateReport}
              disabled={isGenerating || mentions.length === 0 || !apiKeys.gemini}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <FileText className="w-4 h-4 mr-2" />
                  Generate Report
                </>
              )}
            </button>
            
            {generatedReport && (
              <button
                onClick={handleDownloadReport}
                className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                <Download className="w-4 h-4 mr-2" />
                Download MD
              </button>
            )}
          </div>
        </div>

        {/* Conditions Check */}
        {mentions.length === 0 && (
          <div className="text-center py-8">
            <FileText className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No data available</h3>
            <p className="mt-1 text-sm text-gray-500">
              Add some mentions data to generate a report.
            </p>
          </div>
        )}

        {mentions.length > 0 && !apiKeys.gemini && (
          <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-md">
            <p className="text-sm text-yellow-800">
              ⚠️ A Gemini API Key is required to generate reports. Please add it in the Settings page.
            </p>
          </div>
        )}

        {/* Generated Report Display */}
        {generatedReport && (
          <div className="mt-6">
            <div className="bg-gray-50 rounded-lg p-6 max-h-96 overflow-y-auto">
              <pre className="whitespace-pre-wrap text-sm text-gray-800 font-mono">
                {generatedReport}
              </pre>
            </div>
          </div>
        )}
      </div>

      {/* Report Preview (if data exists) */}
      {mentions.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            Data Summary
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Platform Distribution</h4>
              <div className="space-y-2">
                {platforms.map(platform => {
                  const count = mentions.filter(m => m.platform === platform).length;
                  const percentage = Math.round((count / totalMentions) * 100);
                  return (
                    <div key={platform} className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">{platform}</span>
                      <span className="text-sm font-medium text-gray-900">
                        {count} ({percentage}%)
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
            
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Sentiment Breakdown</h4>
              <div className="space-y-2">
                {Object.entries(sentimentCounts).map(([sentiment, count]) => {
                  const percentage = Math.round((count / totalMentions) * 100);
                  const colorClass = sentiment === 'Positive' ? 'text-green-600' :
                                   sentiment === 'Negative' ? 'text-red-600' : 'text-gray-600';
                  return (
                    <div key={sentiment} className="flex justify-between items-center">
                      <span className={`text-sm ${colorClass}`}>{sentiment}</span>
                      <span className="text-sm font-medium text-gray-900">
                        {count} ({percentage}%)
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReportGenerator;
