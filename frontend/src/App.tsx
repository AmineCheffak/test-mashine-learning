import { useState } from "react";

import Background from "./components/Background";
import Header from "./components/Header";
import Hero from "./components/Hero";
import MessageForm from "./components/MessageForm";
import ResultCard from "./components/ResultCard";
import Footer from "./components/Footer";

import type { PredictionResponse } from "./types/prediction";

import "./index.css";

function App() {
  const [message, setMessage] = useState("");
  const [result, setResult] = useState<PredictionResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const analyzeMessage = async () => {
    if (!message.trim() || loading) return;

    setLoading(true);
    setResult(null);
    setError("");

    try {
      const response = await fetch("/api/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: message.trim() }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Analysis failed");
      }

      setResult(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to connect to API"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-white">
      <Background />

      <Header />

      <main className="relative z-10 mx-auto max-w-7xl px-6">
        <Hero />

        <section className="relative z-10 mx-auto grid max-w-5xl grid-cols-1 gap-6 lg:grid-cols-2">
          <MessageForm
            message={message}
            loading={loading}
            onMessageChange={setMessage}
            onSubmit={analyzeMessage}
          />

          <ResultCard
            result={result}
            loading={loading}
            error={error}
          />
        </section>

        <Footer />
      </main>
    </div>
  );
}

export default App;