
import streamlit as st
import pandas as pd
import plotly.express as px
from wordcloud import WordCloud
import matplotlib.pyplot as plt
import re
import base64
from datetime import datetime, timedelta

# This script is a prototype. In a real-world application, API calls would be made
# using libraries like tweepy, praw, google-api-python-client, etc.
# For this demonstration, API calls are mocked to simulate functionality
# without requiring live API keys.

import google.generativeai as genai

# --- AUTHENTICATION & API WRAPPERS ---

def get_gemini_model(api_key):
    """Initializes and returns the Gemini Pro model, handling configuration errors."""
    try:
        genai.configure(api_key=api_key)
        return genai.GenerativeModel('gemini-1.5-flash')
    except Exception as e:
        st.error(f"Error configuring Gemini: {e}")
        return None

def analyze_with_gemini(text, model):
    """Analyzes text for sentiment and keywords using the provided Gemini model."""
    if not text or not isinstance(text, str):
        return "Neutral", 0.5, []
    
    prompt = f"""
    Analyze the following social media mention for sentiment and keywords. The text is: "{text}".
    
    Provide the output in this exact format:
    Sentiment: [Positive/Neutral/Negative]
    Confidence: [A score between 0.0 and 1.0]
    Keywords: [A comma-separated list of 3-5 relevant nouns or adjectives]
    """
    try:
        response = model.generate_content(prompt)
        content = response.text
        
        # Parse the response
        sentiment = re.search(r"Sentiment: (\w+)", content).group(1)
        confidence = float(re.search(r"Confidence: ([\d.]+)", content).group(1))
        keywords = re.search(r"Keywords: (.+)", content).group(1).split(', ')
        
        return sentiment, confidence, keywords
    except Exception as e:
        st.warning(f"Gemini analysis failed: {e}")
        return "Error", 0.0, []

def generate_report_with_gemini(df, model):
    """Generates a markdown report using the Gemini model."""
    if df.empty:
        return "No data available to generate a report."

    sentiment_counts = df["sentiment"].value_counts()
    positive_count = sentiment_counts.get("Positive", 0)
    negative_count = sentiment_counts.get("Negative", 0)
    neutral_count = sentiment_counts.get("Neutral", 0)

    top_positive = df[df['sentiment'] == 'Positive'].sort_values('likes/score', ascending=False).head(3)
    top_negative = df[df['sentiment'] == 'Negative'].sort_values('likes/score', ascending=False).head(3)

    all_keywords = " ".join(df['keywords'].dropna().astype(str))
    try:
        wordcloud = WordCloud(width=400, height=200, background_color='white').generate(all_keywords)
        top_keywords = " , ".join(list(wordcloud.words_.keys())[:5])
    except:
        top_keywords = "Unable to generate keywords"

    report = f"""
# Leap Finance Brand Perception Report
**Generated on: {datetime.now().strftime("%Y-%m-%d")}**

## 1. Overall Sentiment Distribution
- **Positive:** {positive_count} mentions
- **Neutral:** {neutral_count} mentions
- **Negative:** {negative_count} mentions

## 2. Top Comments
### Top 3 Positive Mentions
"""
    for _, row in top_positive.iterrows():
        report += f"- '{row['text']}' (Platform: {row['platform']}, User: {row['username']})\n"
    report += """
### Top 3 Negative Mentions
"""
    for _, row in top_negative.iterrows():
        report += f"- '{row['text']}' (Platform: {row['platform']}, User: {row['username']})\n"

    # Safely calculate total likes
    try:
        total_likes = pd.to_numeric(df['likes/score'], errors='coerce').fillna(0).sum() if 'likes/score' in df.columns else 0
        total_likes_str = str(int(total_likes))
    except:
        total_likes_str = "Error calculating"
    
    report += f"""
## 3. Engagement & Keywords
- **Total Likes/Scores:** {total_likes_str}
- **Total Mentions Analyzed:** {len(df)}
- **Top Trending Keywords:** {top_keywords}

## 4. Actionable Recommendations
1.  **Amplify Positive Feedback**: Share the top positive comments as testimonials on social media to build brand trust.
2.  **Address Negative Concerns**: Proactively reach out to users who left negative feedback to understand their issues and offer solutions. This demonstrates commitment to customer satisfaction.
3.  **Content Strategy**: Create blog posts or FAQs addressing common keywords found in negative comments (e.g., 'slow process') to clarify and manage expectations.
"""
    return report.strip()
# --- FILE & DATA HANDLING ---

def initialize_data_files():
    """Creates empty CSV files if they don't exist to ensure the app can load them."""
    data_files = [
        "manual_data.csv", "x_mentions.csv", "reddit_mentions.csv",
        "news_mentions.csv", "youtube_mentions.csv", "social_searcher_mentions.csv"
    ]
    for filename in data_files:
        try:
            # Tries to read, if it fails, it means the file doesn't exist.
            pd.read_csv(filename)
        except FileNotFoundError:
            # Create an empty dataframe with the correct columns and save it.
            df = pd.DataFrame(columns=[
                "text", "username", "platform", "timestamp",
                "likes/score", "url", "sentiment", "confidence", "keywords"
            ])
            df.to_csv(filename, index=False)

def load_all_data():
    """Loads and concatenates data from all CSV files into a single DataFrame."""
    all_dfs = []
    data_files = [
        "manual_data.csv", "x_mentions.csv", "reddit_mentions.csv",
        "news_mentions.csv", "youtube_mentions.csv", "social_searcher_mentions.csv"
    ]
    for filename in data_files:
        try:
            df = pd.read_csv(filename)
            if not df.empty:
                # Clean and validate the data
                if 'timestamp' in df.columns:
                    df['timestamp'] = pd.to_datetime(df['timestamp'], errors='coerce')
                # Ensure likes/score column is numeric
                if 'likes/score' in df.columns:
                    df['likes/score'] = pd.to_numeric(df['likes/score'], errors='coerce').fillna(0)
                all_dfs.append(df)
        except FileNotFoundError:
            # If a file is missing, we just skip it. initialize_data_files should prevent this.
            pass
    if not all_dfs:
        return pd.DataFrame()
    
    # Filter out empty dataframes before concatenating
    non_empty_dfs = [df for df in all_dfs if not df.empty]
    if not non_empty_dfs:
        return pd.DataFrame()
    
    return pd.concat(non_empty_dfs, ignore_index=True)

import tweepy
import praw
import requests
from googleapiclient.discovery import build

# --- API-BASED DATA FETCHING ---

def fetch_x_mentions(api_key, query="Leap Finance", count=12):
    """Fetches recent tweets mentioning the query string."""
    try:
        client = tweepy.Client(bearer_token=api_key)
        tweets = client.search_recent_tweets(query=query, max_results=count).data or []
        data = []
        for tweet in tweets:
            data.append({
                "text": tweet.text,
                "username": tweet.author_id,
                "platform": "X",
                "timestamp": tweet.created_at,
                "likes/score": tweet.public_metrics['like_count'],
                "url": f"https://x.com/anyuser/status/{tweet.id}"
            })
        return pd.DataFrame(data)
    except Exception as e:
        st.error(f"X (Twitter) API error: {e}")
        return pd.DataFrame()

def fetch_reddit_mentions(client_id, client_secret, query="Leap Finance", limit=5):
    """Fetches recent Reddit comments and posts mentioning the query string."""
    try:
        reddit = praw.Reddit(client_id=client_id, client_secret=client_secret, user_agent="LeapFinance Brand Monitor v1")
        mentions = []
        for submission in reddit.subreddit("all").search(query, limit=limit):
            mentions.append({
                "text": submission.title,
                "username": submission.author.name if submission.author else "[deleted]",
                "platform": "Reddit",
                "timestamp": datetime.fromtimestamp(submission.created_utc),
                "likes/score": submission.score,
                "url": submission.permalink
            })
        return pd.DataFrame(mentions)
    except Exception as e:
        st.error(f"Reddit API error: {e}")
        return pd.DataFrame()

def fetch_news_mentions(api_key, query="Leap Finance", count=5):
    """Fetches news articles mentioning the query string from NewsAPI."""
    try:
        url = f"https://newsapi.org/v2/everything?q={query}&apiKey={api_key}&pageSize={count}"
        response = requests.get(url)
        articles = response.json().get("articles", [])
        data = []
        for article in articles:
            data.append({
                "text": article["title"],
                "username": article["source"]["name"],
                "platform": "News",
                "timestamp": article["publishedAt"],
                "likes/score": 0, # News articles dont have likes
                "url": article["url"]
            })
        return pd.DataFrame(data)
    except Exception as e:
        st.error(f"NewsAPI error: {e}")
        return pd.DataFrame()

def fetch_youtube_mentions(client_id, client_secret, query="Leap Finance", max_results=5):
    """Fetches YouTube comments mentioning the query string."""
    # This is a simplified example. A real implementation would require a full OAuth2 flow.
    st.warning("YouTube data fetching is a placeholder and does not use live API calls in this version.")
    return pd.DataFrame() # Returning empty for now

def fetch_social_searcher_mentions(api_key, query="Leap Finance", count=5):
    """Fetches social media mentions from Social Searcher API."""
    try:
        url = f"https://api.social-searcher.com/v2/search?q={query}&key={api_key}&limit={count}"
        response = requests.get(url)
        posts = response.json().get("posts", [])
        data = []
        for post in posts:
            data.append({
                "text": post.get("text", ""),
                "username": post.get("user", {}).get("name", ""),
                "platform": "Social Searcher",
                "timestamp": post.get("posted"),
                "likes/score": post.get("metrics", {}).get("likes", 0),
                "url": post.get("url", "")
            })
        return pd.DataFrame(data)
    except Exception as e:
        st.error(f"Social Searcher API error: {e}")
        return pd.DataFrame()

# --- UI & DASHBOARD TABS ---

def setup_sidebar():
    """Sets up the Streamlit sidebar with the Settings tab for API key management."""
    with st.sidebar:
        st.header("⚙️ Settings")
        st.caption("Enter API keys below. They are stored in the session and are not persisted.")

        # Use session state to pre-fill text inputs if keys already exist
        st_keys = st.session_state.get("api_keys", {})

        api_keys = {
            "gemini": st.text_input("Gemini API Key", type="password", value=st_keys.get("gemini", ""), help="[Get from Google AI Studio](https://aistudio.google.com/app/apikey)"),
            "x": st.text_input("X API Bearer Token", type="password", value=st_keys.get("x", ""), help="[Get from X Developer Portal](https://developer.x.com/)"),
            "reddit_id": st.text_input("Reddit Client ID", type="password", value=st_keys.get("reddit_id", ""), help="[Create an app on Reddit](https://www.reddit.com/prefs/apps)"),
            "reddit_secret": st.text_input("Reddit Client Secret", type="password", value=st_keys.get("reddit_secret", "")),
            "news": st.text_input("NewsAPI Key", type="password", value=st_keys.get("news", ""), help="[Get from NewsAPI.org](https://newsapi.org/)"),
            "youtube_client_id": st.text_input("YouTube OAuth Client ID", type="password", value=st_keys.get("youtube_client_id", ""), help="[Get from Google Cloud Console](https://console.cloud.google.com/apis/credentials)"),
            "youtube_client_secret": st.text_input("YouTube OAuth Client Secret", type="password", value=st_keys.get("youtube_client_secret", "")),
            "social_searcher": st.text_input("Social Searcher API Key", type="password", value=st_keys.get("social_searcher", ""), help="[Get from Social-Searcher.com](https://www.social-searcher.com/)")
        }

        if st.button("Save API Keys"):
            st.session_state.api_keys = api_keys
            st.success("API keys saved for this session!")
            # Little bit of UX, forces other components to see the new keys
            st.rerun()

        st.markdown("---")
        st.info("Project Due Date: **July 31, 2025**")

def tab_manual_analysis():
    """UI for the Manual Analysis tab."""
    st.header("✍️ Manual Analysis")
    st.caption("For platforms without a free public API (e.g., Instagram, LinkedIn).")

    platform_options = {
        "Instagram": "https://www.instagram.com/leap_finance/",
        "LinkedIn": "https://www.linkedin.com/company/leapfinance",
        "Quora": "https://www.quora.com/search?q=Leap%20Finance",
        "X": "https://x.com/leapfinance"
    }
    platform = st.selectbox("Select Platform", options=list(platform_options.keys()))

    st.link_button(f"Visit Leap Finance on {platform}", url=platform_options[platform])

    with st.form("manual_entry_form"):
        comments = st.text_area("Paste Comments (one per line)", height=150, placeholder="Leap Finance's loan process was seamless!\nTheir customer service is very slow.")
        post_url = st.text_input("Post URL (Optional)")
        days_posted = st.number_input("Days Since Posted", min_value=0, value=1)
        likes_input = st.text_input("Likes (e.g., '50 likes' or just '50')")

        submitted = st.form_submit_button("Analyze and Save Data")

        if submitted:
            if not st.session_state.get("api_keys", {}).get("gemini"):
                st.error("A Gemini API Key is required for analysis. Please add it in the Settings sidebar.")
                return
            if not comments:
                st.warning("Please paste at least one comment.")
                return

            likes_match = re.search(r"(\d+)", likes_input)
            likes = int(likes_match.group(1)) if likes_match else 0

            comment_list = [c.strip() for c in comments.split('\n') if c.strip()]
            st.info(f"Analyzing {len(comment_list)} comments with Gemini...")

            # Initialize Gemini model
            gemini_model = get_gemini_model(st.session_state.api_keys["gemini"])
            if not gemini_model:
                st.error("Failed to initialize Gemini model. Please check your API key.")
                return

            results = []
            for comment in comment_list:
                sentiment, confidence, keywords = analyze_with_gemini(comment, gemini_model)
                results.append({
                    "text": comment, "username": "manual_entry", "platform": platform,
                    "timestamp": datetime.now() - timedelta(days=days_posted),
                    "likes/score": likes / len(comment_list) if comment_list else 0, # Distribute likes
                    "url": post_url, "sentiment": sentiment, "confidence": confidence,
                    "keywords": ", ".join(keywords) if keywords else ""
                })

            df = pd.DataFrame(results)
            try:
                import os
                file_exists = os.path.exists("manual_data.csv")
                df.to_csv("manual_data.csv", mode='a', header=not file_exists, index=False)
            except Exception as e:
                df.to_csv("manual_data.csv", index=False)
            st.success(f"Analysis complete! {len(df)} records saved to `manual_data.csv`.")
            st.dataframe(df)

def run_api_fetching():
    """UI for the API-based data fetching tab."""
    st.header("📥 Fetch New Mentions from APIs")
    st.caption("Fetches recent mentions from platforms with configured API keys.")

    if st.button("Fetch Data From All Enabled APIs"):
        api_keys = st.session_state.get("api_keys", {})
        if not any(api_keys.values()):
            st.error("Please enter at least one API key in the Settings sidebar.")
            return

        with st.spinner("Fetching data from APIs..."):
            api_keys = st.session_state.get("api_keys", {})
            all_new_data = []

            # Fetch from X
            if api_keys.get("x"):
                all_new_data.append(fetch_x_mentions(api_keys["x"]))

            # Fetch from Reddit
            if api_keys.get("reddit_id") and api_keys.get("reddit_secret"):
                all_new_data.append(fetch_reddit_mentions(api_keys["reddit_id"], api_keys["reddit_secret"]))

            # Fetch from NewsAPI
            if api_keys.get("news"):
                all_new_data.append(fetch_news_mentions(api_keys["news"]))

            # Fetch from YouTube (placeholder)
            if api_keys.get("youtube_client_id") and api_keys.get("youtube_client_secret"):
                all_new_data.append(fetch_youtube_mentions(api_keys["youtube_client_id"], api_keys["youtube_client_secret"]))

            # Fetch from Social Searcher
            if api_keys.get("social_searcher"):
                all_new_data.append(fetch_social_searcher_mentions(api_keys["social_searcher"]))

            df_new = pd.concat(all_new_data, ignore_index=True)

            if df_new.empty:
                st.warning("No new data fetched. Check your API keys or the mock data functions.")
                return

            if not st.session_state.get("api_keys", {}).get("gemini"):
                st.error("A Gemini API Key is required to analyze fetched data. Process stopped.")
                return

            st.info("Analyzing fetched data with Gemini...")
            
            # Initialize Gemini model
            gemini_model = get_gemini_model(st.session_state.api_keys["gemini"])
            if not gemini_model:
                st.error("Failed to initialize Gemini model. Please check your API key.")
                return
            
            analysis = [analyze_with_gemini(text, gemini_model) for text in df_new["text"]]
            df_new["sentiment"] = [res[0] for res in analysis]
            df_new["confidence"] = [res[1] for res in analysis]
            df_new["keywords"] = [", ".join(res[2]) for res in analysis]

            for platform_name, group in df_new.groupby('platform'):
                filename = f"{platform_name.lower().replace(' ', '_')}_mentions.csv"
                try:
                    import os
                    file_exists = os.path.exists(filename)
                    group.to_csv(filename, mode='a', header=not file_exists, index=False)
                except Exception as e:
                    group.to_csv(filename, index=False)

            st.success(f"Successfully fetched and saved {len(df_new)} new mentions.")
            st.dataframe(df_new)


def main():
    """Main function to run the Streamlit application."""
    st.set_page_config(page_title="Leap Finance Brand Monitor", page_icon="🦎", layout="wide")
    st.title("Leap Finance Brand Perception Dashboard")

    # Initialize session state for API keys if it doesn't exist
    if 'api_keys' not in st.session_state:
        st.session_state.api_keys = {}

    setup_sidebar()
    initialize_data_files()
    master_df = load_all_data()

    # Define the dashboard tabs
    tab_overview, tab_recent, tab_specific, tab_manual, tab_api, tab_report = st.tabs([
        "📊 Overview", "⏱️ Recent Mentions", "🔍 Specific Analysis",
        "✍️ Manual Analysis", "📥 API Data Fetching", "📄 Generate Report"
    ])

    with tab_overview:
        st.header("Dashboard Overview")
        if master_df.empty:
            st.warning("No data available. Add data via 'Manual Analysis' or 'API Data Fetching'.")
        else:
            col1, col2 = st.columns(2)
            with col1:
                st.subheader("Overall Sentiment Distribution")
                sentiment_counts = master_df["sentiment"].value_counts()
                fig = px.pie(sentiment_counts, values=sentiment_counts.values, names=sentiment_counts.index,
                             title="Overall Sentiment", color=sentiment_counts.index,
                             color_discrete_map={'Positive':'#2ca02c', 'Negative':'#d62728', 'Neutral':'#7f7f7f'})
                st.plotly_chart(fig, use_container_width=True)
            with col2:
                st.subheader("Engagement Metrics")
                try:
                    # Safely calculate total likes with error handling
                    if 'likes/score' in master_df.columns:
                        total_likes = pd.to_numeric(master_df['likes/score'], errors='coerce').fillna(0).sum()
                        st.metric("Total Likes / Upvotes", f"{int(total_likes)}")
                    else:
                        st.metric("Total Likes / Upvotes", "0")
                except Exception as e:
                    st.metric("Total Likes / Upvotes", "Error calculating")
                    st.error(f"Error calculating likes: {str(e)}")
                
                st.metric("Total Mentions", f"{len(master_df)}")
                st.write("Mentions per Platform:")
                if 'platform' in master_df.columns:
                    st.dataframe(master_df['platform'].value_counts())
                else:
                    st.write("No platform data available")

    with tab_recent:
        st.header("Recent Mentions")
        if master_df.empty: st.warning("No data to display.")
        else:
            time_filter = st.selectbox("Filter by Time", ["All Time", "Last 24 Hours", "Last 48 Hours"])
            now = pd.to_datetime(datetime.now()) # Use timezone-unaware for compatibility
            filtered_df = master_df.copy()
            if time_filter != "All Time":
                hours = 24 if "24" in time_filter else 48
                # Ensure timestamp is tz-unaware before comparison
                filtered_df['timestamp'] = pd.to_datetime(filtered_df['timestamp']).dt.tz_localize(None)
                filtered_df = filtered_df[filtered_df['timestamp'] > (now - timedelta(hours=hours))]
            
            st.dataframe(filtered_df[['text', 'platform', 'username', 'timestamp', 'sentiment']])


    with tab_specific:
        st.header("Specific Platform Analysis")
        if master_df.empty: st.warning("No data to analyze.")
        else:
            platform = st.selectbox("Select a Platform", options=master_df['platform'].unique())
            platform_df = master_df[master_df['platform'] == platform]
            st.dataframe(platform_df)
            # Further analysis for this platform can be added here (charts, word clouds, etc.)


    with tab_manual:
        tab_manual_analysis()

    with tab_api:
        run_api_fetching()

    with tab_report:
        st.header("Generate Summary Report")
        if st.button("Generate Report with Gemini (Mocked)"):
            if master_df.empty:
                st.error("Cannot generate report with no data.")
            elif not st.session_state.get("api_keys", {}).get("gemini"):
                st.error("A Gemini API Key is required to generate reports.")
            else:
                with st.spinner("Generating report..."):
                    # Initialize Gemini model
                    gemini_model = get_gemini_model(st.session_state.api_keys["gemini"])
                    if not gemini_model:
                        st.error("Failed to initialize Gemini model. Please check your API key.")
                        return
                    
                    report_md = generate_report_with_gemini(master_df, gemini_model)
                    st.session_state.report = report_md
                    st.markdown(report_md)
        if "report" in st.session_state:
             st.download_button("Download Report (MD)", st.session_state.report, "brand_report.md")


    # Footer
    st.markdown("---")
    st.caption("Powered by Python, Streamlit, and various data APIs. AI analysis via Google Gemini.")

if __name__ == "__main__":
    main()

