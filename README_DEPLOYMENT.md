# Leap Finance Brand Monitor - Deployment Guide

## 📦 Repository Successfully Pushed!

All files have been successfully pushed to: https://github.com/Venky1209/Leap_Finance

## 🚀 Project Overview

A comprehensive multi-platform social media brand monitoring dashboard for Leap Finance, featuring:

- **Real-time Data Fetching** from Reddit, LinkedIn, X/Twitter, News, Google Search, Instagram, and YouTube
- **AI-Powered Sentiment Analysis** using Google Gemini AI
- **Interactive Dashboard** with beautiful charts and visualizations
- **Responsive Design** with Tailwind CSS
- **Node.js Proxy Server** for secure API calls

## 🏗️ Project Structure

```
Leap_Finance/
├── src/                     # React frontend source code
│   ├── components/          # React components
│   ├── services/            # API services
│   └── context/             # React context
├── server/                  # Node.js Express proxy server
│   ├── server.js           # Main server file
│   └── .env                # Environment variables (NOT in git)
├── public/                  # Static files
├── backup/                  # Full project backup
├── package.json            # Frontend dependencies
└── tailwind.config.js      # Tailwind configuration
```

## 🔧 Setup Instructions

### 1. Clone the Repository

```bash
git clone https://github.com/Venky1209/Leap_Finance.git
cd Leap_Finance
```

### 2. Install Dependencies

```bash
# Install frontend dependencies
npm install

# Install server dependencies
cd server
npm install
cd ..
```

### 3. Configure Environment Variables

Create a `.env` file in the `server/` directory:

```env
# Reddit API
REDDIT_CLIENT_ID=your_reddit_client_id
REDDIT_CLIENT_SECRET=your_reddit_client_secret

# News API
NEWS_API_KEY=your_news_api_key

# Google Custom Search
GOOGLE_API_KEY=your_google_api_key
GOOGLE_CX=your_google_custom_search_engine_id

# X/Twitter API (if available)
X_API_KEY=your_x_api_key
X_API_SECRET=your_x_api_secret

# LinkedIn API (if available)
LINKEDIN_ACCESS_TOKEN=your_linkedin_access_token

# Google Gemini AI
GEMINI_API_KEY=your_gemini_api_key

# Server Configuration
PORT=3001
```

### 4. Start the Application

#### Option A: Development Mode

```bash
# Terminal 1: Start the proxy server
cd server
node server.js

# Terminal 2: Start the React app
npm start
```

The application will open at `http://localhost:3000` (or another port if 3000 is busy)
The proxy server runs on `http://localhost:3001`

#### Option B: Production Build

```bash
# Build the React app
npm run build

# Serve the build with the proxy server
cd server
node server.js
```

## 📊 Features

### 1. Dashboard
- Overview of all brand mentions
- Sentiment distribution charts
- Platform-wise analytics
- Engagement metrics

### 2. API Data Fetching
- **Reddit**: Real mentions from education, student loans, and finance subreddits
- **LinkedIn**: Company posts and engagement metrics
- **X/Twitter**: Brand mentions and conversations
- **News**: Latest news articles mentioning the brand
- **Google Search**: Web-wide brand mentions
- **Instagram**: Reels and posts (sample data)
- **YouTube**: Video mentions and comments

### 3. Sentiment Analysis
- Powered by Google Gemini AI
- Automatic sentiment classification (Positive, Negative, Neutral)
- Context-aware analysis

### 4. Manual Analysis
- Upload CSV files for custom data
- Support for multiple data sources
- Data validation and processing

### 5. Report Generation
- Export data to CSV/Excel
- Custom date range selection
- Platform-specific reports

## 🔐 Security Notes

- `.env` files are excluded from git (in `.gitignore`)
- API keys should never be committed to the repository
- Use environment variables for all sensitive data
- The backup folder contains full project backup but credentials must be added manually

## 🛠️ Technologies Used

- **Frontend**: React, Tailwind CSS, Recharts
- **Backend**: Node.js, Express
- **APIs**: Reddit, News API, Google Custom Search, Gemini AI
- **Styling**: Tailwind CSS, Custom CSS
- **State Management**: React Context API

## 📝 Important Files

- `server/server.js`: Main proxy server with all API integrations
- `src/components/APIDataFetching.js`: Frontend API data fetching component
- `src/components/Dashboard.js`: Main dashboard component
- `.gitignore`: Excludes node_modules, .env files, and backups

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📧 Support

For any issues or questions, please open an issue on GitHub: https://github.com/Venky1209/Leap_Finance/issues

## 📄 License

This project is proprietary software for Leap Finance.

---

**Last Updated**: October 17, 2025  
**Repository**: https://github.com/Venky1209/Leap_Finance  
**Status**: ✅ Successfully Deployed
