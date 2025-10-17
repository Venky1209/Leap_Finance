# Leap Finance Brand Monitor - React Dashboard

A modern React-based brand perception monitoring dashboard that replaces the Streamlit application. This application allows you to monitor social media mentions, analyze sentiment, and generate comprehensive brand reports using AI.

## Features

- **📊 Overview Dashboard**: Real-time metrics and sentiment analysis
- **⏱️ Recent Mentions**: Filter and view recent brand mentions  
- **🔍 Specific Analysis**: Deep dive into individual platform performance
- **✍️ Manual Analysis**: Add mentions from platforms without APIs
- **📥 API Data Fetching**: Automatically collect **REAL-TIME DATA** from social platforms
- **📄 Generate Report**: AI-powered comprehensive brand reports
- **⚙️ Settings**: Secure API key management

## Tech Stack

- **Frontend**: React 18, React Router, TailwindCSS
- **Backend**: Node.js Express proxy server (for CORS handling)
- **Charts**: Recharts, Chart.js
- **UI Components**: Lucide React icons, Framer Motion
- **AI Integration**: Google Gemini API for sentiment analysis
- **Data Storage**: Local storage for persistence

## Prerequisites

- Node.js (version 14 or higher)
- npm or yarn package manager
- API keys for real-time data (see API Setup section below)

## Installation

### 1. Install Frontend Dependencies

```bash
npm install
```

### 2. Install and Start Proxy Server

```bash
cd server
npm install
npm start
```

The proxy server will start on `http://localhost:3001`

### 3. Start React Development Server

```bash
# In the main directory (not server directory)
npm start
```

The React app will start on `http://localhost:3000`

## API Setup for Real-Time Data

To get real brand mentions (not fake data), you need to configure these APIs:

### Required APIs

1. **Google Gemini API** (Required for AI analysis)
   - Get key from: https://aistudio.google.com/app/apikey
   - Used for sentiment analysis and report generation

### Optional APIs (for real-time data fetching)

2. **X (Twitter) API**
   - Get from: https://developer.x.com/
   - Fetches real tweets mentioning Leap Finance

3. **NewsAPI**
   - Get from: https://newsapi.org/
   - Fetches recent news articles (free tier available)

4. **Google Custom Search API**
   - API Key: https://console.cloud.google.com/apis/credentials
   - Search Engine: https://programmablesearchengine.google.com/
   - Searches LinkedIn, Quora, Glassdoor, etc.

5. **Reddit API** (No key required)
   - Uses public Reddit search API
   - Fetches posts and comments mentioning Leap Finance

## Quick Start Guide

1. **Configure API Keys**:
   - Go to Settings page
   - Add your Gemini API key (required for sentiment analysis)
   - Add other platform API keys as needed
   - Click "Save API Keys"

2. **Add Data**:
   - Use "Manual Analysis" for Instagram, LinkedIn, etc.
   - Use "API Data Fetching" for automated collection
   - Data is automatically analyzed and stored

3. **View Analytics**:
   - Dashboard shows overall metrics and trends
   - Use "Specific Analysis" for platform deep-dives
   - Generate AI reports for stakeholders

## API Keys Setup

### Google Gemini API (Required)
1. Visit [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Create a new API key
3. Add it to Settings page

### X (Twitter) API
1. Apply for developer access at [X Developer Portal](https://developer.x.com/)
2. Create a new app and get Bearer Token
3. Add to Settings page

### Reddit API
1. Go to [Reddit Apps](https://www.reddit.com/prefs/apps)
2. Create a new app (script type)
3. Note Client ID and Client Secret
4. Add to Settings page

### NewsAPI
1. Sign up at [NewsAPI.org](https://newsapi.org/)
2. Get your free API key
3. Add to Settings page

## Project Structure

```
src/
├── components/           # React components
│   ├── charts/          # Chart components
│   ├── Dashboard.js     # Main dashboard
│   ├── ManualAnalysis.js
│   ├── APIDataFetching.js
│   ├── Settings.js
│   └── ...
├── context/             # React Context for state management
├── services/            # API service functions
├── App.js              # Main app component
└── index.js            # Entry point
```

## Features Overview

### Dashboard
- Real-time sentiment analysis across all platforms
- Engagement metrics and trends
- Platform performance comparison
- Visual charts and graphs

### Manual Analysis
- Add mentions from platforms without APIs
- Bulk text processing
- Automatic sentiment analysis with Gemini AI
- Platform-specific data organization

### API Data Fetching
- Automated data collection from configured platforms
- Real-time sentiment analysis
- Keyword extraction
- Error handling and retry logic

### Specific Analysis
- Platform-focused analytics
- Detailed mention breakdown
- Keyword trending analysis
- Sentiment distribution per platform

### Report Generation
- AI-powered comprehensive reports
- Markdown format export
- Actionable recommendations
- Stakeholder-ready insights

## Data Storage

- All data is stored locally in your browser's localStorage
- API keys are encrypted and stored securely
- Data persists between sessions
- No external servers store your data

## Development

### Available Scripts

- `npm start` - Runs development server
- `npm run build` - Creates production build
- `npm test` - Runs test suite
- `npm run eject` - Ejects from Create React App

### Building for Production

```bash
npm run build
```

This creates a `build` folder with optimized production files.

## Deployment

The app can be deployed to any static hosting service:

- **Netlify**: Drag and drop the `build` folder
- **Vercel**: Connect your GitHub repository
- **GitHub Pages**: Use `gh-pages` package
- **AWS S3**: Upload build files to S3 bucket

## Troubleshooting

### Common Issues

1. **API Key Errors**: Ensure all API keys are valid and have proper permissions
2. **CORS Issues**: Some APIs may require server-side proxy for production
3. **Rate Limiting**: APIs have rate limits; the app handles this gracefully
4. **Missing Dependencies**: Run `npm install` if you encounter import errors

### Performance Tips

- The app automatically saves data locally for faster loading
- Charts are optimized for large datasets
- API calls are debounced to prevent excessive requests

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is for educational and internal use at Leap Finance.

## Support

For technical issues or questions:
- Check the browser console for error messages
- Ensure all API keys are properly configured
- Verify network connectivity for API calls

---

**Project Due Date**: July 31, 2025
**Version**: 1.0.0
**Built with**: React, TailwindCSS, Gemini AI
