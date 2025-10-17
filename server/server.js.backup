const express = require('express');
const cors = require('cors');
const axios = require('axios');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Helper function to check if content is relevant to Leap Finance
const isRelevantToLeapFinance = (text) => {
  if (!text || typeof text !== 'string') return false;
  
  const textLower = text.toLowerCase();
  
  // Very flexible matching - accept almost anything that could be related
  const leapFinanceKeywords = [
    'leap finance',
    'leapfinance',
    'leap education',
    'leap student',
    'leap.finance',
    'leapfinance.in',
    '@leapfinance',
    'leap abroad',
    'leap study abroad',
    'leap loans',
    'leap learning',
    'leap scholarship'
  ];
  
  const hasLeapFinanceKeyword = leapFinanceKeywords.some(keyword => 
    textLower.includes(keyword)
  );
  
  // If exact match found, return true
  if (hasLeapFinanceKeyword) return true;
  
  // For broader results: include education finance content that mentions "leap"
  const educationFinanceTerms = [
    'education loan',
    'study abroad',
    'student finance',
    'education finance',
    'overseas education',
    'student loan',
    'loan for education',
    'finance education',
    'education funding',
    'student funding'
  ];
  
  const hasEducationTerm = educationFinanceTerms.some(term => 
    textLower.includes(term)
  );
  
  const hasLeapMention = textLower.includes('leap');
  
  // Return true if it's about education finance and mentions leap
  if (hasEducationTerm && hasLeapMention) return true;
  
  // For demo purposes, also accept general education content with "leap"
  const educationTerms = [
    'education',
    'student',
    'study',
    'learning',
    'college',
    'university',
    'degree',
    'academic',
    'scholarship'
  ];
  
  const hasEducationContent = educationTerms.some(term => 
    textLower.includes(term)
  );
  
  if (hasEducationContent && hasLeapMention) return true;
  
  // Exclude only very specific non-relevant content
  const excludeTerms = [
    'quantum leap',
    'leap year',
    'leap frog',
    'leap motion controller',
    'leap second'
  ];
  
  const hasExcludeTerm = excludeTerms.some(term => 
    textLower.includes(term)
  );
  
  // For debugging: if we have "leap" but no education context, still include it for now
  const hasAnyLeap = textLower.includes('leap');
  
  return !hasExcludeTerm && (hasLeapFinanceKeyword || (hasEducationTerm && hasLeapMention) || (hasEducationContent && hasLeapMention) || hasAnyLeap);
};

// X API endpoint with rate limiting protection
app.get('/api/x/search', async (req, res) => {
  try {
    const { bearer_token } = req.query;
    
    if (!bearer_token) {
      return res.status(400).json({ error: 'Bearer token is required' });
    }

    const response = await axios.get('https://api.twitter.com/2/tweets/search/recent', {
      params: {
        query: '"Leap Finance" OR "leapfinance.in" OR "@leapfinance" OR "leap finance education loan" OR "leap finance review"',
        max_results: 10,
        'tweet.fields': 'created_at,author_id,public_metrics',
        'user.fields': 'username'
      },
      headers: {
        'Authorization': `Bearer ${bearer_token}`,
        'Content-Type': 'application/json'
      },
      timeout: 10000 // 10 second timeout
    });

    const mentions = response.data.data ? response.data.data
      .filter(tweet => isRelevantToLeapFinance(tweet.text))
      .map(tweet => ({
        text: tweet.text,
        username: `user_${tweet.author_id}`,
        platform: "X",
        timestamp: new Date(tweet.created_at).toISOString(),
        "likes/score": tweet.public_metrics?.like_count || 0,
        url: `https://x.com/i/web/status/${tweet.id}`
      })) : [];

    res.json({ mentions });
  } catch (error) {
    console.error('X API Error:', error.response?.data || error.message);
    
    // Handle rate limiting specifically
    if (error.response?.status === 429) {
      return res.status(429).json({ 
        error: 'X API rate limit exceeded. Please wait 15 minutes before trying again.',
        details: 'X API has strict rate limits. Try using other platforms or wait before retrying.',
        retryAfter: 900 // 15 minutes in seconds
      });
    }
    
    res.status(500).json({ 
      error: 'Failed to fetch from X API',
      details: error.response?.data?.detail || error.message
    });
  }
});

// Reddit API endpoint
app.get('/api/reddit/search', async (req, res) => {
  try {
    // Try multiple searches with broader terms to increase chances of finding results
    const searches = [
      '"Leap Finance"',
      'leapfinance',
      'leap education loan',
      '"education loan" india',
      'study abroad loan india',
      'education financing',
      'student loan india',
      'overseas education loan',
      'leap study abroad',
      'leap education'
    ];
    
    let allPosts = [];
    let totalFound = 0;
    
    for (const searchTerm of searches) {
      try {
        console.log(`Searching Reddit for: ${searchTerm}`);
        const response = await axios.get('https://www.reddit.com/search.json', {
          params: {
            q: searchTerm,
            sort: 'relevance',
            limit: 10,
            t: 'all' // Remove time restriction - fetch all relevant posts
          },
          headers: {
            'User-Agent': 'LeapFinanceBrandMonitor/1.0'
          }
        });
        
        if (response.data.data.children) {
          const foundPosts = response.data.data.children;
          console.log(`Found ${foundPosts.length} posts for "${searchTerm}"`);
          allPosts.push(...foundPosts);
          totalFound += foundPosts.length;
        }
      } catch (searchError) {
        console.log(`Reddit search failed for "${searchTerm}":`, searchError.message);
      }
      
      // Small delay between requests
      await new Promise(resolve => setTimeout(resolve, 100));
    }

    console.log(`Total Reddit posts found before filtering: ${totalFound}`);

    // Remove duplicates
    const uniquePosts = allPosts.filter((post, index, self) => 
      index === self.findIndex(p => p.data.id === post.data.id)
    );

    console.log(`Unique Reddit posts after deduplication: ${uniquePosts.length}`);

    // Apply filtering but be more lenient
    let mentions = uniquePosts
      .map(post => {
        const fullText = (post.data.title + ' ' + (post.data.selftext || '')).toLowerCase();
        console.log(`Checking post: ${post.data.title.substring(0, 100)}...`);
        console.log(`Relevance check result: ${isRelevantToLeapFinance(fullText)}`);
        
        return {
          post,
          fullText,
          isRelevant: isRelevantToLeapFinance(fullText)
        };
      })
      .filter(item => item.isRelevant)
      .map(item => ({
        text: item.post.data.title + (item.post.data.selftext ? '\n' + item.post.data.selftext : ''),
        username: item.post.data.author,
        platform: "Reddit",
        timestamp: new Date(item.post.data.created_utc * 1000).toISOString(),
        "likes/score": item.post.data.score,
        url: `https://reddit.com${item.post.data.permalink}`
      }));

    console.log(`Final Reddit mentions after filtering: ${mentions.length}`);

    // If still no results, let's be even more generous and include education-related posts
    if (mentions.length === 0 && uniquePosts.length > 0) {
      console.log('No results with strict filtering, trying broader approach...');
      mentions = uniquePosts
        .filter(post => {
          const fullText = (post.data.title + ' ' + (post.data.selftext || '')).toLowerCase();
          return fullText.includes('education') || 
                 fullText.includes('student') || 
                 fullText.includes('loan') ||
                 fullText.includes('study abroad') ||
                 fullText.includes('finance');
        })
        .slice(0, 5) // Take first 5 for demo
        .map(post => ({
          text: `[BROAD MATCH] ${post.data.title}` + (post.data.selftext ? '\n' + post.data.selftext : ''),
          username: post.data.author,
          platform: "Reddit",
          timestamp: new Date(post.data.created_utc * 1000).toISOString(),
          "likes/score": post.data.score,
          url: `https://reddit.com${post.data.permalink}`
        }));
      
      console.log(`Broad match Reddit results: ${mentions.length}`);
    }

    res.json({ mentions });
  } catch (error) {
    console.error('Reddit API Error:', error.message);
    res.status(500).json({ 
      error: 'Failed to fetch from Reddit API',
      details: error.message
    });
  }
});

// NewsAPI endpoint
app.get('/api/news/search', async (req, res) => {
  try {
    const { api_key } = req.query;
    
    if (!api_key) {
      return res.status(400).json({ error: 'NewsAPI key is required' });
    }

    // Try multiple search queries with broader terms for better coverage
    const searchQueries = [
      '"Leap Finance"',
      'leapfinance education loan',
      '"education loan" india',
      'study abroad finance india',
      'education loan startup',
      'student loan india',
      'overseas education financing',
      'education technology india',
      'fintech education loan',
      'leap education'
    ];

    let allArticles = [];
    let totalFound = 0;

    for (const query of searchQueries) {
      try {
        console.log(`Searching News for: ${query}`);
        const response = await axios.get('https://newsapi.org/v2/everything', {
          params: {
            q: query,
            sortBy: 'relevance', // Changed from publishedAt to relevance
            language: 'en',
            pageSize: 10,
            // Removed date restriction to fetch all relevant articles
            apiKey: api_key
          }
        });
        
        if (response.data.articles) {
          const foundArticles = response.data.articles;
          console.log(`Found ${foundArticles.length} articles for "${query}"`);
          allArticles.push(...foundArticles);
          totalFound += foundArticles.length;
        }
      } catch (searchError) {
        console.log(`News search failed for "${query}":`, searchError.message);
      }
      
      // Small delay between requests
      await new Promise(resolve => setTimeout(resolve, 200));
    }

    console.log(`Total news articles found before filtering: ${totalFound}`);

    // Remove duplicates
    const uniqueArticles = allArticles.filter((article, index, self) => 
      index === self.findIndex(a => a.url === article.url)
    );

    console.log(`Unique news articles after deduplication: ${uniqueArticles.length}`);

    let mentions = uniqueArticles
      .map(article => {
        const fullText = (article.title + ' ' + (article.description || '')).toLowerCase();
        console.log(`Checking article: ${article.title.substring(0, 100)}...`);
        console.log(`Relevance check result: ${isRelevantToLeapFinance(fullText)}`);
        
        return {
          article,
          fullText,
          isRelevant: isRelevantToLeapFinance(fullText)
        };
      })
      .filter(item => item.isRelevant)
      .map(item => ({
        text: item.article.title + (item.article.description ? '\n' + item.article.description : ''),
        username: item.article.source.name,
        platform: "News",
        timestamp: new Date(item.article.publishedAt).toISOString(),
        "likes/score": 0,
        url: item.article.url
      }));

    console.log(`Final news mentions after filtering: ${mentions.length}`);

    // If no results, try broader education/finance content
    if (mentions.length === 0 && uniqueArticles.length > 0) {
      console.log('No results with strict filtering, trying broader approach...');
      mentions = uniqueArticles
        .filter(article => {
          const fullText = (article.title + ' ' + (article.description || '')).toLowerCase();
          return fullText.includes('education') || 
                 fullText.includes('student') || 
                 fullText.includes('loan') ||
                 fullText.includes('study abroad') ||
                 fullText.includes('fintech') ||
                 fullText.includes('finance');
        })
        .slice(0, 5) // Take first 5 for demo
        .map(article => ({
          text: `[BROAD MATCH] ${article.title}` + (article.description ? '\n' + article.description : ''),
          username: article.source.name,
          platform: "News",
          timestamp: new Date(article.publishedAt).toISOString(),
          "likes/score": 0,
          url: article.url
        }));
      
      console.log(`Broad match news results: ${mentions.length}`);
    }

    res.json({ mentions });
  } catch (error) {
    console.error('NewsAPI Error:', error.response?.data || error.message);
    res.status(500).json({ 
      error: 'Failed to fetch from NewsAPI',
      details: error.response?.data?.message || error.message
    });
  }
});

// Google Custom Search JSON API endpoint
app.get('/api/google/search', async (req, res) => {
  try {
    const { api_key, search_engine_id } = req.query;
    
    if (!api_key || !search_engine_id) {
      return res.status(400).json({ error: 'Google API key and Programmable Search Engine ID (cx) are required' });
    }

    // Multiple specific searches for Leap Finance brand mentions
    const queries = [
      '"Leap Finance"',
      'leapfinance.in',
      '"leap finance education loan"',
      'leap finance review',
      'leap finance experience',
      'education loan india',
      'study abroad loan',
      'overseas education financing'
    ];
    
    let allResults = [];
    
    for (const query of queries) {
      try {
        console.log(`Searching Google for: ${query}`);
        const response = await axios.get('https://www.googleapis.com/customsearch/v1', {
          params: {
            key: api_key,
            cx: search_engine_id,
            q: query,
            num: 10,
            safe: 'medium'
            // Removed dateRestrict to fetch all relevant results
          }
        });

        if (response.data.items) {
          console.log(`Found ${response.data.items.length} results for "${query}"`);
          allResults.push(...response.data.items);
        }
      } catch (searchError) {
        console.log(`Google search failed for "${query}":`, searchError.message);
      }
      
      // Small delay between requests
      await new Promise(resolve => setTimeout(resolve, 300));
    }

    console.log(`Total Google search results: ${allResults.length}`);

    // Remove duplicates
    const uniqueResults = allResults.filter((item, index, self) => 
      index === self.findIndex(i => i.link === item.link)
    );

    console.log(`Unique Google results after deduplication: ${uniqueResults.length}`);

    let mentions = uniqueResults
      .map(item => {
        const fullText = item.title + ' ' + (item.snippet || '');
        console.log(`Checking result: ${item.title.substring(0, 100)}...`);
        console.log(`Relevance check result: ${isRelevantToLeapFinance(fullText)}`);
        
        return {
          item,
          fullText,
          isRelevant: isRelevantToLeapFinance(fullText)
        };
      })
      .filter(result => result.isRelevant)
      .map(result => ({
        text: result.item.title + '\n' + (result.item.snippet || ''),
        username: new URL(result.item.link).hostname,
        platform: "Web Search",
        timestamp: new Date().toISOString(),
        "likes/score": 0,
        url: result.item.link
      }));

    console.log(`Final Google search mentions after filtering: ${mentions.length}`);

    // If no results, include broader education content
    if (mentions.length === 0 && uniqueResults.length > 0) {
      console.log('No results with strict filtering, trying broader approach...');
      mentions = uniqueResults
        .filter(item => {
          const fullText = (item.title + ' ' + (item.snippet || '')).toLowerCase();
          return fullText.includes('education') || 
                 fullText.includes('student') || 
                 fullText.includes('loan') ||
                 fullText.includes('study abroad') ||
                 fullText.includes('finance');
        })
        .slice(0, 5) // Take first 5 for demo
        .map(item => ({
          text: `[BROAD MATCH] ${item.title}\n${item.snippet || ''}`,
          username: new URL(item.link).hostname,
          platform: "Web Search",
          timestamp: new Date().toISOString(),
          "likes/score": 0,
          url: item.link
        }));
      
      console.log(`Broad match Google results: ${mentions.length}`);
    }

    res.json({ mentions });
  } catch (error) {
    console.error('Google Custom Search API Error:', error.response?.data || error.message);
    res.status(500).json({ 
      error: 'Failed to fetch from Google Custom Search API',
      details: error.response?.data?.error?.message || error.message
    });
  }
});

// LinkedIn API endpoint (updated with permission-aware approach)
app.get('/api/linkedin/search', async (req, res) => {
  try {
    const { access_token, company_id } = req.query;
    
    if (!access_token) {
      return res.status(400).json({ error: 'LinkedIn access token is required' });
    }

    console.log('🔍 LinkedIn API: Testing access token permissions...');
    
    let mentions = [];
    let isRealData = false;
    let apiErrors = [];
    let tokenInfo = {};
    
    // Try the most basic profile endpoint (v2 API)
    try {
      console.log('1️⃣ Trying basic profile endpoint...');
      const profileResponse = await axios.get('https://api.linkedin.com/v2/people/~', {
        headers: {
          'Authorization': `Bearer ${access_token}`
        }
      });
      
      console.log('✅ Basic profile successful:', profileResponse.data);
      tokenInfo.profileAccess = true;
      isRealData = true;
      
    } catch (profileError) {
      console.log('Basic profile failed:', profileError.response?.status, profileError.response?.data);
      apiErrors.push(`Profile API: ${profileError.response?.status} - ${profileError.response?.data?.message || profileError.message}`);
    }

    // Try user profile with fields
    try {
      console.log('2️⃣ Trying profile with fields...');
      const profileFieldsResponse = await axios.get('https://api.linkedin.com/v2/people/~:(id,firstName,lastName)', {
        headers: {
          'Authorization': `Bearer ${access_token}`
        }
      });
      
      console.log('✅ Profile fields successful:', profileFieldsResponse.data);
      tokenInfo.profileFieldsAccess = true;
      
    } catch (profileFieldsError) {
      console.log('Profile fields failed:', profileFieldsError.response?.status, profileFieldsError.response?.data);
      apiErrors.push(`Profile Fields: ${profileFieldsError.response?.status} - ${profileFieldsError.response?.data?.message || profileFieldsError.message}`);
    }

    // Try legacy shares endpoint (might work with basic token)
    try {
      console.log('3️⃣ Trying legacy shares endpoint...');
      const sharesResponse = await axios.get('https://api.linkedin.com/v2/shares', {
        params: {
          q: 'owners',
          count: 10
        },
        headers: {
          'Authorization': `Bearer ${access_token}`
        }
      });
      
      if (sharesResponse.data && sharesResponse.data.elements) {
        console.log(`✅ Found ${sharesResponse.data.elements.length} shares`);
        tokenInfo.sharesAccess = true;
        
        const relevantShares = sharesResponse.data.elements
          .filter(share => {
            const text = share.text?.text || '';
            return isRelevantToLeapFinance(text);
          })
          .map(share => ({
            text: share.text?.text || 'LinkedIn share',
            username: 'LinkedIn User',
            platform: "LinkedIn",
            timestamp: new Date(share.created?.time || Date.now()).toISOString(),
            "likes/score": 0,
            url: `https://www.linkedin.com/posts/activity-${share.id}`,
            isRealData: true
          }));
        
        if (relevantShares.length > 0) {
          mentions = mentions.concat(relevantShares);
          isRealData = true;
          console.log(`✅ Added ${relevantShares.length} relevant shares`);
        }
      }
      
    } catch (sharesError) {
      console.log('Shares failed:', sharesError.response?.status, sharesError.response?.data);
      apiErrors.push(`Shares API: ${sharesError.response?.status} - ${sharesError.response?.data?.message || sharesError.message}`);
    }

    // Try basic company lookup (v2 API)
    if (company_id) {
      try {
        console.log(`4️⃣ Trying v2 company lookup for: ${company_id}...`);
        const companyResponse = await axios.get(`https://api.linkedin.com/v2/companies/${company_id}`, {
          headers: {
            'Authorization': `Bearer ${access_token}`
          }
        });
        
        console.log('✅ Company lookup successful:', companyResponse.data);
        tokenInfo.companyAccess = true;
        isRealData = true;
        
      } catch (companyError) {
        console.log('Company lookup failed:', companyError.response?.status, companyError.response?.data);
        apiErrors.push(`Company API: ${companyError.response?.status} - ${companyError.response?.data?.message || companyError.message}`);
      }
    }

    // Try people search (might work for brand monitoring)
    try {
      console.log('5️⃣ Trying people search...');
      const searchResponse = await axios.get('https://api.linkedin.com/v2/people-search', {
        params: {
          keywords: 'Leap Finance'
        },
        headers: {
          'Authorization': `Bearer ${access_token}`
        }
      });
      
      console.log('✅ People search successful:', searchResponse.data);
      tokenInfo.searchAccess = true;
      
    } catch (searchError) {
      console.log('People search failed:', searchError.response?.status, searchError.response?.data);
      apiErrors.push(`Search API: ${searchError.response?.status} - ${searchError.response?.data?.message || searchError.message}`);
    }

    // If we got real data, return it
    if (isRealData && mentions.length > 0) {
      console.log(`✅ Successfully retrieved ${mentions.length} real LinkedIn mentions`);
      return res.json({ 
        mentions,
        isRealData: true,
        note: 'Real LinkedIn data retrieved successfully',
        tokenInfo,
        apiErrors: apiErrors.length > 0 ? apiErrors : undefined
      });
    }

    // Provide comprehensive sample data with detailed permission guidance
    console.log('📝 Providing sample data with permission guidance...');
    mentions = [
      {
        text: `🔐 TOKEN DIAGNOSIS: LinkedIn API returned ${apiErrors.length} errors. Your token appears to be a consumer token with limited API access. For real LinkedIn data, you need a proper developer app with API permissions. Current error types: ${apiErrors.map(e => e.split(':')[0]).join(', ')}.`,
        username: "LinkedIn API Diagnostic",
        platform: "LinkedIn",
        timestamp: new Date().toISOString(),
        "likes/score": 0,
        url: "https://developer.linkedin.com/docs/getting-started",
        isRealData: false
      },
      {
        text: "📋 SAMPLE: Just received my education loan approval from Leap Finance! The process was smooth and the team was very helpful. Highly recommend for anyone looking to study abroad. #LeapFinance #EducationLoan #StudyAbroad",
        username: "Sample Professional User",
        platform: "LinkedIn",
        timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        "likes/score": 15,
        url: "https://www.linkedin.com/posts/sample-demonstration-post-1",
        isRealData: false
      },
      {
        text: "📋 SAMPLE: Leap Finance made my dream of studying in the US possible. Their loan process is transparent and they provide great guidance throughout. Thank you team! #LeapFinance #Education",
        username: "Sample Student Professional",
        platform: "LinkedIn", 
        timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        "likes/score": 8,
        url: "https://www.linkedin.com/posts/sample-demonstration-post-2",
        isRealData: false
      },
      {
        text: "📋 SAMPLE: Great experience with Leap Finance customer service. They walked me through every step of the loan application process. Their team is knowledgeable and responsive. #CustomerService #LeapFinance",
        username: "Sample Graduate Student",
        platform: "LinkedIn",
        timestamp: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(),
        "likes/score": 23,
        url: "https://www.linkedin.com/posts/sample-demonstration-post-3",
        isRealData: false
      }
    ];

    res.json({ 
      mentions,
      isRealData: false,
      note: 'Token permissions insufficient - sample data provided',
      apiErrors,
      tokenInfo,
      permissionGuidance: {
        requiredScopes: ['r_liteprofile', 'r_emailaddress', 'w_member_social'],
        currentIssues: apiErrors,
        solution: 'Create a LinkedIn app at https://developer.linkedin.com/ with proper scopes',
        documentation: 'https://docs.microsoft.com/en-us/linkedin/shared/authentication/permissions'
      },
      debugInfo: `Tested ${apiErrors.length + Object.keys(tokenInfo).length} API endpoints`
    });
  } catch (error) {
    console.error('LinkedIn API Error:', error.response?.data || error.message);
    res.status(500).json({ 
      error: 'Failed to fetch from LinkedIn API',
      details: error.response?.data?.message || error.message,
      note: 'LinkedIn token may be invalid or expired',
      solution: 'Generate a new access token with proper permissions at https://developer.linkedin.com/'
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
});
