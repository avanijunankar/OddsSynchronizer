"use client";

import { useEffect, useState, useRef } from "react";
import { io } from "socket.io-client";

export default function OddsDisplay() {
  const [odds, setOdds] = useState("0.00");
  const [trend, setTrend] = useState(""); // 'up', 'down', or ''
  const [mounted, setMounted] = useState(false);
  const [connected, setConnected] = useState(false);
  
  const prevOddsRef = useRef(null);
  const socketRef = useRef(null);
  const trendTimerRef = useRef(null);

  useEffect(() => {
    setMounted(true);
    
    // Connect to the separate Socket.io server
    socketRef.current = io("http://localhost:3001", {
      transports: ["websocket"], // Use websocket for better performance and reliability
      reconnectionAttempts: 5,
    });

    socketRef.current.on("connect", () => {
      console.log("Connected to odds server");
      setConnected(true);
    });

    socketRef.current.on("disconnect", () => {
      setConnected(false);
    });

    socketRef.current.on("odds-update", (newOdds) => {
      // Logic to determine trend
      if (prevOddsRef.current !== null) {
        const prev = parseFloat(prevOddsRef.current);
        const current = parseFloat(newOdds);
        
        if (current > prev) {
          setTrend("up");
        } else if (current < prev) {
          setTrend("down");
        }
      }

      setOdds(newOdds);
      prevOddsRef.current = newOdds;

      // Clear existing timer if a new update arrives fast
      if (trendTimerRef.current) {
        clearTimeout(trendTimerRef.current);
      }

      // Reset trend after animation completes
      trendTimerRef.current = setTimeout(() => {
        setTrend("");
        trendTimerRef.current = null;
      }, 1000);
    });

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
      if (trendTimerRef.current) {
        clearTimeout(trendTimerRef.current);
      }
    };
  }, []);

  // Avoid hydration mismatch by not rendering dynamic content on server
  if (!mounted) {
    return (
      <div className="odds-container">
        <div className="odds-card">
          <h2 className="odds-title">Live Match Odds</h2>
          <div className="odds-value">
            <span className="odds-symbol">×</span>
            --.--
          </div>
          <div className="odds-status">
            <span className="trend-text">Initializing...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="odds-container">
      <div className="odds-card" style={{ opacity: connected ? 1 : 0.7 }}>
        <h2 className="odds-title">Live Match Odds</h2>
        <div className={`odds-value ${trend} ${!connected ? 'disconnected' : ''}`}>
          <span className="odds-symbol">×</span>
          {connected ? odds : "0.00"}
        </div>
        <div className="odds-status">
          {!connected && <span className="trend-text">Reconnecting...</span>}
          {connected && trend === "up" && <span className="trend-text up">Odds Rising ↑</span>}
          {connected && trend === "down" && <span className="trend-text down">Odds Falling ↓</span>}
          {connected && !trend && <span className="trend-text">Updating Live...</span>}
        </div>
      </div>

      <style jsx>{`
        .odds-container {
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 2rem;
          perspective: 1000px;
        }
        .odds-card {
          background: rgba(255, 255, 255, 0.05);
          backdrop-filter: blur(12px);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 24px;
          padding: 3rem;
          width: 320px;
          text-align: center;
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
          transition: transform 0.3s ease;
        }
        .odds-card:hover {
          transform: translateY(-5px);
          border-color: rgba(255, 255, 255, 0.2);
        }
        .odds-title {
          font-size: 0.9rem;
          text-transform: uppercase;
          letter-spacing: 2px;
          color: #888;
          margin-bottom: 1.5rem;
        }
        .odds-value {
          font-size: 4rem;
          font-weight: 800;
          color: #fff;
          margin: 1rem 0;
          transition: all 0.3s ease;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
        }
        .odds-symbol {
          font-size: 2rem;
          color: #666;
        }
        .odds-value.up {
          color: #00ff88;
          animation: flash-green 1s ease-out forwards;
        }
        .odds-value.down {
          color: #ff4444;
          animation: flash-red 1s ease-out forwards;
        }
        .odds-status {
          margin-top: 1.5rem;
          height: 1.5rem;
          font-weight: 500;
        }
        .trend-text {
          font-size: 0.9rem;
          color: #555;
        }
        .trend-text.up {
          color: #00ff88;
        }
        .trend-text.down {
          color: #ff4444;
        }

        @keyframes flash-green {
          0% { text-shadow: 0 0 0px #00ff88; transform: scale(1); }
          50% { text-shadow: 0 0 30px #00ff88; transform: scale(1.1); }
          100% { text-shadow: 0 0 0px #00ff88; transform: scale(1); }
        }
        @keyframes flash-red {
          0% { text-shadow: 0 0 0px #ff4444; transform: scale(1); }
          50% { text-shadow: 0 0 30px #ff4444; transform: scale(1.1); }
          100% { text-shadow: 0 0 0px #ff4444; transform: scale(1); }
        }
      `}</style>
    </div>
  );
}
