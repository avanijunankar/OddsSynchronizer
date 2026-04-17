import OddsDisplay from "@/components/OddsDisplay";

export default function Home() {
  return (
    <main>
      <div style={{ textAlign: "center", marginBottom: "2rem" }}>
        <h1 id="main-title">Real-Time Synchronizer</h1>
        <p className="subtitle">Live betting odds synchronized via Socket.io</p>
      </div>
      
      <OddsDisplay />

      <footer style={{ marginTop: "4rem", color: "#444", fontSize: "0.8rem" }}>
        &copy; 2024 Advanced Agentic Coding - Task 2
      </footer>
    </main>
  );
}
