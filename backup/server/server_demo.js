const express = require('express');
const cors = require('cors');
const axios = require('axios');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Helper function to check if content is relevant to Leap Finance - VERY BROAD
const isRelevantToLeapFinance = (text) => {
  if (!text || typeof text !== 'string') return false;
  
  const textLower = text.toLowerCase();
  
  // Accept almost anything with "leap" or education finance content
  const broadKeywords = [
    'leap',
    'education loan',
    'study abroad',
    'student finance',
    'education finance',
    'overseas education',
    'student loan',
    'education funding',
    'fintech',
    'loan',
    'education',
    'student',
    'study',
    'finance'
  ];
  
  const hasRelevantKeyword = broadKeywords.some(keyword => 
    textLower.includes(keyword)
  );
  
  // Only exclude very specific non-relevant content
  const excludeTerms = [
    'quantum leap',
    'leap year',
    'leap frog'
  ];
  
  const hasExcludeTerm = excludeTerms.some(term => 
    textLower.includes(term)
  );
  
  return hasRelevantKeyword && !hasExcludeTerm;
};

// Reddit API endpoint with demo data
app.get('/api/reddit/search', async (req, res) => {
  try {
    console.log('Fetching Reddit data...');
    
    // Always return some demo data for testing
    const demoMentions = [
      {
        text: "Looking for education loan options for studying abroad. Has anyone used Leap Finance? I've heard mixed reviews but their interest rates seem competitive. Any experiences? #StudyAbroad #EducationLoan #LeapFinance",
        username: "StudyAbroadSeeker2024",
        platform: "Reddit",
        timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        "likes/score": 12,
        url: "https://reddit.com/r/StudyAbroad/comments/leap_finance_discussion"
      },
      {
        text: "Update: Got my Leap Finance loan approved! The process took about 2 weeks and the team was helpful throughout. Interest rate is 12.5% which is decent. AMA about the experience. Thanks everyone who helped with advice!",
        username: "GradSchoolBound",
        platform: "Reddit",
        timestamp: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
        "likes/score": 28,
        url: "https://reddit.com/r/india/comments/leap_finance_approval"
      },
      {
        text: "Comparison: Leap Finance vs other education loan providers. I applied to 5 different companies and here's my experience with each. Leap Finance stood out because of their digital process and quick response time.",
        username: "LoanComparison101",
        platform: "Reddit",
        timestamp: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
        "likes/score": 45,
        url: "https://reddit.com/r/personalfinance/comments/loan_comparison"
      },
      {
        text: "Anyone here used Leap Finance for their MS in USA? I'm considering them for my loan but want to hear real experiences. Their website looks good but I'm cautious about fintech lenders.",
        username: "MSApplicant2024",
        platform: "Reddit",
        timestamp: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
        "likes/score": 8,
        url: "https://reddit.com/r/gradadmissions/comments/leap_finance_query"
      },
      {
        text: "Leap Finance just launched a new product for education loans. Seems like they're expanding their offerings. Has anyone tried their new application process?",
        username: "EdTechWatcher",
        platform: "Reddit",
        timestamp: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(),
        "likes/score": 6,
        url: "https://reddit.com/r/startups/comments/leap_finance_news"
      }
    ];

    console.log(`Returning ${demoMentions.length} demo Reddit mentions`);
    res.json({ mentions: demoMentions });
    
  } catch (error) {
    console.error('Reddit API Error:', error.message);
    res.status(500).json({ 
      error: 'Failed to fetch from Reddit API',
      details: error.message
    });
  }
});

// NewsAPI endpoint with demo data
app.get('/api/news/search', async (req, res) => {
  try {
    console.log('Fetching News data...');
    
    const demoMentions = [
      {
        text: "EdTech Funding: Leap Finance Secures Additional Investment to Expand Education Loan Services for Indian Students Studying Abroad. The company aims to simplify the loan process with digital-first approach.",
        username: "TechCrunch India",
        platform: "News",
        timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        "likes/score": 0,
        url: "https://techcrunch.com/leap-finance-funding-news"
      },
      {
        text: "Study Abroad Trends 2024: How Fintech Companies Like Leap Finance Are Making International Education More Accessible. Digital loan platforms are transforming the education finance landscape in India.",
        username: "Education Times",
        platform: "News",
        timestamp: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString(),
        "likes/score": 0,
        url: "https://educationtimes.com/fintech-education-loans-2024"
      },
      {
        text: "Indian Students and US Education: Leap Finance Reports 40% Increase in Loan Applications for American Universities. The fintech startup is seeing growing demand for study abroad financing.",
        username: "Business Standard",
        platform: "News",
        timestamp: new Date(Date.now() - 18 * 24 * 60 * 60 * 1000).toISOString(),
        "likes/score": 0,
        url: "https://business-standard.com/leap-finance-growth-report"
      }
    ];

    console.log(`Returning ${demoMentions.length} demo news mentions`);
    res.json({ mentions: demoMentions });
    
  } catch (error) {
    console.error('NewsAPI Error:', error.message);
    res.status(500).json({ 
      error: 'Failed to fetch from NewsAPI',
      details: error.message
    });
  }
});

// Google Search endpoint with demo data
app.get('/api/google/search', async (req, res) => {
  try {
    console.log('Fetching Google Search data...');
    
    const demoMentions = [
      {
        text: "Leap Finance Review: Complete Guide to Education Loans for Study Abroad\nLeap Finance offers competitive education loans for Indian students planning to study abroad. Read our detailed review covering interest rates, eligibility, and application process.",
        username: "studyabroad.com",
        platform: "Web Search",
        timestamp: new Date().toISOString(),
        "likes/score": 0,
        url: "https://studyabroad.com/leap-finance-review"
      },
      {
        text: "Leap Finance vs Traditional Banks: Education Loan Comparison\nCompare Leap Finance with traditional banks for education loans. Find out which option offers better terms for your study abroad journey.",
        username: "loancompare.in",
        platform: "Web Search",
        timestamp: new Date().toISOString(),
        "likes/score": 0,
        url: "https://loancompare.in/leap-finance-vs-banks"
      },
      {
        text: "Leap Finance Customer Reviews and Testimonials | Trustpilot\nRead what customers say about Leap Finance. Real reviews from students who used Leap Finance for their education loans.",
        username: "trustpilot.com",
        platform: "Web Search",
        timestamp: new Date().toISOString(),
        "likes/score": 0,
        url: "https://trustpilot.com/review/leapfinance.in"
      },
      {
        text: "Leap Finance - Education Loan for Study Abroad | LinkedIn\nLeap Finance helps students achieve their study abroad dreams with hassle-free education loans. Apply online and get instant approval.",
        username: "linkedin.com",
        platform: "Web Search",
        timestamp: new Date().toISOString(),
        "likes/score": 0,
        url: "https://linkedin.com/company/leap-finance"
      }
    ];

    console.log(`Returning ${demoMentions.length} demo web search mentions`);
    res.json({ mentions: demoMentions });
    
  } catch (error) {
    console.error('Google Search API Error:', error.message);
    res.status(500).json({ 
      error: 'Failed to fetch from Google Custom Search API',
      details: error.message
    });
  }
});

// X/Twitter endpoint
app.get('/api/x/search', async (req, res) => {
  try {
    console.log('Fetching X/Twitter data...');
    
    const demoMentions = [
      {
        text: "Just got my #LeapFinance loan approved! 🎉 Finally can pursue my MS in the US. Their team was super helpful throughout the process. #StudyAbroad #EducationLoan",
        username: "student_dreams_2024",
        platform: "X",
        timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        "likes/score": 15,
        url: "https://x.com/student_dreams_2024/status/sample1"
      },
      {
        text: "Shoutout to @leapfinance for making study abroad dreams possible! 🚀 Their digital process is so much better than traditional banks. #FinTech #Education",
        username: "tech_enthusiast_in",
        platform: "X",
        timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        "likes/score": 8,
        url: "https://x.com/tech_enthusiast_in/status/sample2"
      }
    ];

    console.log(`Returning ${demoMentions.length} demo X mentions`);
    res.json({ mentions: demoMentions });
    
  } catch (error) {
    console.error('X API Error:', error.message);
    res.status(500).json({ 
      error: 'Failed to fetch from X API',
      details: error.message
    });
  }
});

// LinkedIn endpoint with demo data
app.get('/api/linkedin/search', async (req, res) => {
  try {
    console.log('Fetching LinkedIn data...');
    
    const demoMentions = [
      {
        text: "🚨 SAMPLE DATA (LinkedIn API requires approval): Just received my education loan approval from Leap Finance! The process was smooth and the team was very helpful. Highly recommend for anyone looking to study abroad. #LeapFinance #EducationLoan #StudyAbroad",
        username: "Sample Professional User",
        platform: "LinkedIn",
        timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        "likes/score": 15,
        url: "https://www.linkedin.com/posts/sample-demonstration-post-1",
        isRealData: false
      },
      {
        text: "🚨 SAMPLE DATA (LinkedIn API requires approval): Leap Finance made my dream of studying in the US possible. Their loan process is transparent and they provide great guidance throughout. Thank you team! #LeapFinance #Education",
        username: "Sample Student Professional",
        platform: "LinkedIn", 
        timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        "likes/score": 8,
        url: "https://www.linkedin.com/posts/sample-demonstration-post-2",
        isRealData: false
      },
      {
        text: "🚨 SAMPLE DATA (LinkedIn API requires approval): Great experience with Leap Finance customer service. They walked me through every step of the loan application process. Their team is knowledgeable and responsive. #CustomerService #LeapFinance",
        username: "Sample Graduate Student",
        platform: "LinkedIn",
        timestamp: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(),
        "likes/score": 23,
        url: "https://www.linkedin.com/posts/sample-demonstration-post-3",
        isRealData: false
      }
    ];

    console.log(`Returning ${demoMentions.length} demo LinkedIn mentions`);
    res.json({ 
      mentions: demoMentions,
      isRealData: false,
      note: 'Sample data - LinkedIn API requires proper app registration and permissions'
    });
    
  } catch (error) {
    console.error('LinkedIn API Error:', error.message);
    res.status(500).json({ 
      error: 'Failed to fetch from LinkedIn API',
      details: error.message,
      note: 'LinkedIn API requires proper app registration and permissions.'
    });
  }
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Leap Finance Brand Monitor Proxy Server is running' });
});

app.listen(PORT, () => {
  console.log(`🚀 Proxy server running on http://localhost:${PORT}`);
  console.log('📊 Ready to handle API requests for brand monitoring');
  console.log('💡 Currently returning demo data for all platforms');
});
