import { useEffect, useState } from "react";
import "./Newsfeed.css";

export default function NewsFeed() {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchNews = async () => {
    try {
      setLoading(true);
      const response = await fetch("http://localhost:5000/api/news");
      const data = await response.json();
      setNews(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("❌ Error fetching news:", error);
      setNews([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNews();
    const interval = setInterval(fetchNews, 60000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="news-container">
      <div className="news-header">
        <h2>📰 Latest Market News</h2>
        <button onClick={fetchNews} className="refresh-btn">
          Refresh ↻
        </button>
      </div>

      {loading ? (
        <div className="loading">
          <p>Fetching latest news...</p>
        </div>
      ) : news.length === 0 ? (
        <div className="loading">
          <p>No news available right now.</p>
        </div>
      ) : (
        <div className="news-list">
          {news.map((article, index) => (
            <a
              key={index}
              href={article.url}
              target="_blank"
              rel="noopener noreferrer"
              className="news-card"
            >
              <h3 className="headline">{article.headline}</h3>
              <div className="meta">
                <span className="source">{article.source}</span>
                <span className="time">
                  {new Date(article.datetime * 1000).toLocaleDateString()} •{" "}
                  {new Date(article.datetime * 1000).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
