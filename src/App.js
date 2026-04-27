import React, { useState, useEffect } from "react";
import "./App.css";
import { FaBolt, FaHome, FaChartBar, FaFileAlt } from "react-icons/fa";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer
} from "recharts";

function App() {
  const API = "https://recallai-backend.onrender.com";

  // 🔐 Auth
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // 📊 Data
  const [transcript, setTranscript] = useState("");
  const [result, setResult] = useState(null);
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(false);

  // 🔍 Search
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);

  // 💬 Chat
  const [question, setQuestion] = useState("");
  const [chatAnswer, setChatAnswer] = useState("");

  // 🎤 Voice
  const [isListening, setIsListening] = useState(false);

  // 🔐 LOGIN
  const login = async () => {
    const res = await fetch(`${API}/api/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ email, password })
    });

    const data = await res.json();

    if (data.token) {
      localStorage.setItem("token", data.token);
      setToken(data.token);
    } else {
      alert("Login failed");
    }
  };

  // 🆕 SIGNUP
  const signup = async () => {
    const res = await fetch(`${API}/api/auth/signup`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ email, password })
    });

    const data = await res.json();
    alert(data.message);
  };

  // 🚪 LOGOUT
  const logout = () => {
    localStorage.removeItem("token");
    setToken(null);
  };

  // 📥 Fetch meetings
  const fetchMeetings = async () => {
    const res = await fetch(`${API}/api/meetings`);
    const data = await res.json();
    setMeetings(data);
  };

  useEffect(() => {
    if (token) fetchMeetings();
  }, [token]);

  // 🤖 Analyze
  const analyze = async () => {
    if (!transcript) return alert("Enter transcript");

    setLoading(true);

    const res = await fetch(`${API}/api/analyze`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ transcript })
    });

    const data = await res.json();

    if (data.success) {
      setResult(data.data);
      fetchMeetings();
    } else {
      alert("AI failed");
    }

    setLoading(false);
  };

  // 🔍 Search
  const search = async () => {
    const res = await fetch(`${API}/api/search`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ query: searchQuery })
    });

    const data = await res.json();
    setSearchResults(data);
  };

  // 💬 Chat
  const askQuestion = async () => {
    const res = await fetch(`${API}/api/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ question })
    });

    const data = await res.json();
    setChatAnswer(data.answer);
  };

  // 🎤 Voice
  const startVoice = () => {
    try {
      const recognition = new window.webkitSpeechRecognition();
      recognition.lang = "en-US";

      setIsListening(true);

      recognition.onresult = (event) => {
        const text = event.results[0][0].transcript;
        setTranscript(text);
        setIsListening(false);
      };

      recognition.onerror = () => {
        setIsListening(false);
      };

      recognition.start();
    } catch {
      alert("Voice not supported in browser");
    }
  };

  // 📊 Chart
  const chartData = meetings.map((m, i) => ({
    name: `M${i + 1}`,
    actions: m.action_items?.length || 0
  }));

  // 🔐 LOGIN SCREEN
  if (!token) {
    return (
      <div className="login">
        <h2>RecallAI Login</h2>

        <input placeholder="Email" onChange={(e) => setEmail(e.target.value)} />
        <input type="password" placeholder="Password" onChange={(e) => setPassword(e.target.value)} />

        <button onClick={login}>Login</button>
        <button onClick={signup}>Signup</button>
      </div>
    );
  }

  // 🚀 MAIN DASHBOARD
  return (
    <div className="app">

      {/* Sidebar */}
      <div className="sidebar">
        <FaBolt className="icon main-icon" />
        <FaHome className="icon" />
        <FaChartBar className="icon" />
        <FaFileAlt className="icon" />
      </div>

      {/* Main */}
      <div className="main">

        {/* Topbar */}
        <div className="topbar">
          <h2>RecallAI Pro</h2>

          <div>
            <input
              placeholder="Search meetings..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button onClick={search}>Search</button>
            <button onClick={logout}>Logout</button>
          </div>
        </div>

        {/* Stats */}
        <div className="stats">
          <div className="card">📁 Meetings: {meetings.length}</div>
          <div className="card">✅ Tasks: {meetings.reduce((a, m) => a + (m.action_items?.length || 0), 0)}</div>
          <div className="card">📌 Decisions: {meetings.reduce((a, m) => a + (m.decisions?.length || 0), 0)}</div>
        </div>

        {/* Chart */}
        <div className="card">
          <h3>Action Items per Meeting</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={chartData}>
              <XAxis dataKey="name" stroke="#ccc" />
              <YAxis stroke="#ccc" />
              <Tooltip />
              <Bar dataKey="actions" fill="#22c55e" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Chat */}
        <div className="card">
          <h3>💬 Ask Past Meetings</h3>

          <input
            placeholder="Ask a question..."
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
          />

          <button onClick={askQuestion}>Ask</button>

          {chatAnswer && <p>{chatAnswer}</p>}
        </div>

        {/* Input */}
        <div className="inputBox">
          <textarea
            placeholder="Paste meeting transcript..."
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
          />

          <div style={{ display: "flex", gap: "10px" }}>
            <button onClick={analyze}>
              {loading ? "Analyzing..." : "Analyze"}
            </button>

            <button onClick={startVoice}>
              {isListening ? "Listening..." : "🎤 Speak"}
            </button>
          </div>
        </div>

        {/* Results */}
        {result && (
          <div className="grid">
            <Card title="Summary" content={result.summary} />
            <ListCard title="Action Items" items={result.action_items} />
            <ListCard title="Decisions" items={result.decisions} />
            <ListCard title="Follow Ups" items={result.follow_ups} />
          </div>
        )}

        {/* Search Results */}
        {searchResults.map((r, i) => (
          <div key={i} className="card">
            {r.meeting.summary}
          </div>
        ))}

      </div>
    </div>
  );
}

// Components
const Card = ({ title, content }) => (
  <div className="card">
    <h3>{title}</h3>
    <p>{content}</p>
  </div>
);

const ListCard = ({ title, items }) => (
  <div className="card">
    <h3>{title}</h3>
    <ul>
      {items?.map((i, idx) => (
        <li key={idx}>• {i}</li>
      ))}
    </ul>
  </div>
);

export default App;