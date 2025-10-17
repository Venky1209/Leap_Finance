// Gemini AI Service
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent';

export const analyzeWithGemini = async (text, apiKey) => {
  if (!text || typeof text !== 'string' || text.trim().length === 0) {
    console.warn('Empty or invalid text provided for Gemini analysis');
    return { sentiment: 'Neutral', confidence: 0.5, keywords: [] };
  }

  if (!apiKey || apiKey.trim().length === 0) {
    console.error('Gemini API key is missing or empty');
    return { sentiment: 'Error', confidence: 0.0, keywords: ['API Key Missing'] };
  }

  // Clean and truncate text for better analysis
  const cleanText = text.trim().substring(0, 500); // Limit to 500 characters

  const prompt = `
    Analyze this social media mention specifically about "Leap Finance" (an Indian education loan and study abroad company):
    
    Text: "${cleanText}"
    
    Instructions:
    1. Determine if this is actually about Leap Finance company (not generic "leap" or "finance" terms)
    2. If it's about Leap Finance, analyze the sentiment as Positive, Neutral, or Negative
    3. If it's NOT about Leap Finance, mark as "Irrelevant"
    4. Extract 3-5 relevant keywords related to the content
    5. Provide confidence score (0.0 to 1.0)
    
    Respond in exactly this format:
    Sentiment: [Positive/Neutral/Negative/Irrelevant]
    Confidence: [0.0-1.0]
    Keywords: [keyword1, keyword2, keyword3]
  `;

  try {
    const response = await fetch(`${GEMINI_API_URL}?key=${apiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: prompt
          }]
        }],
        generationConfig: {
          temperature: 0.1, // Low temperature for consistent analysis
          maxOutputTokens: 200,
          topP: 0.8,
          topK: 10
        }
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`Gemini API error: ${response.status} - ${errorText}`);
      
      if (response.status === 401) {
        return { sentiment: 'Error', confidence: 0.0, keywords: ['Invalid API Key'] };
      } else if (response.status === 429) {
        return { sentiment: 'Error', confidence: 0.0, keywords: ['Rate Limit Exceeded'] };
      } else if (response.status === 400) {
        return { sentiment: 'Error', confidence: 0.0, keywords: ['Bad Request'] };
      }
      
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    
    if (!data.candidates || !data.candidates[0] || !data.candidates[0].content) {
      console.error('Invalid Gemini API response structure:', data);
      return { sentiment: 'Error', confidence: 0.0, keywords: ['Invalid Response'] };
    }

    const content = data.candidates[0].content.parts[0].text;

    // Parse the response with better error handling
    const sentimentMatch = content.match(/Sentiment:\s*(\w+)/i);
    const confidenceMatch = content.match(/Confidence:\s*([\d.]+)/i);
    const keywordsMatch = content.match(/Keywords:\s*(.+)/i);

    const sentiment = sentimentMatch ? sentimentMatch[1] : 'Neutral';
    const confidence = confidenceMatch ? Math.min(Math.max(parseFloat(confidenceMatch[1]), 0.0), 1.0) : 0.5;
    const keywords = keywordsMatch 
      ? keywordsMatch[1].split(',').map(k => k.trim()).filter(k => k.length > 0).slice(0, 5)
      : [];

    // Log successful analysis for debugging
    console.log(`Gemini analysis completed: ${sentiment} (${confidence}) - Keywords: ${keywords.join(', ')}`);

    return { sentiment, confidence, keywords };
  } catch (error) {
    console.error('Gemini analysis failed:', error.message);
    
    // Return more specific error information
    if (error.message.includes('fetch')) {
      return { sentiment: 'Error', confidence: 0.0, keywords: ['Network Error'] };
    } else if (error.message.includes('API key')) {
      return { sentiment: 'Error', confidence: 0.0, keywords: ['API Key Error'] };
    } else {
      return { sentiment: 'Error', confidence: 0.0, keywords: ['Analysis Failed'] };
    }
  }
};

export const generateReportWithGemini = async (mentions, apiKey) => {
  if (!mentions || mentions.length === 0) {
    return "No data available to generate a report.";
  }

  const sentimentCounts = mentions.reduce((acc, mention) => {
    acc[mention.sentiment] = (acc[mention.sentiment] || 0) + 1;
    return acc;
  }, {});

  const positiveCount = sentimentCounts.Positive || 0;
  const negativeCount = sentimentCounts.Negative || 0;
  const neutralCount = sentimentCounts.Neutral || 0;

  const topPositive = mentions
    .filter(m => m.sentiment === 'Positive')
    .sort((a, b) => (parseInt(b['likes/score']) || 0) - (parseInt(a['likes/score']) || 0))
    .slice(0, 3);

  const topNegative = mentions
    .filter(m => m.sentiment === 'Negative')
    .sort((a, b) => (parseInt(b['likes/score']) || 0) - (parseInt(a['likes/score']) || 0))
    .slice(0, 3);

  const allKeywords = mentions
    .map(m => m.keywords)
    .filter(k => k)
    .join(' ')
    .split(' ')
    .slice(0, 5)
    .join(', ');

  const totalLikes = mentions.reduce((sum, mention) => {
    return sum + (parseInt(mention['likes/score']) || 0);
  }, 0);

  const report = `
# Leap Finance Brand Perception Report
**Generated on: ${new Date().toLocaleDateString()}**

## 1. Overall Sentiment Distribution
- **Positive:** ${positiveCount} mentions
- **Neutral:** ${neutralCount} mentions
- **Negative:** ${negativeCount} mentions

## 2. Top Comments
### Top 3 Positive Mentions
${topPositive.map(mention => 
  `- '${mention.text}' (Platform: ${mention.platform}, User: ${mention.username})`
).join('\n')}

### Top 3 Negative Mentions
${topNegative.map(mention => 
  `- '${mention.text}' (Platform: ${mention.platform}, User: ${mention.username})`
).join('\n')}

## 3. Engagement & Keywords
- **Total Likes/Scores:** ${totalLikes}
- **Total Mentions Analyzed:** ${mentions.length}
- **Top Trending Keywords:** ${allKeywords}

## 4. Actionable Recommendations
1. **Amplify Positive Feedback**: Share the top positive comments as testimonials on social media to build brand trust.
2. **Address Negative Concerns**: Proactively reach out to users who left negative feedback to understand their issues and offer solutions.
3. **Content Strategy**: Create blog posts or FAQs addressing common keywords found in negative comments to clarify and manage expectations.
  `.trim();

  return report;
};
