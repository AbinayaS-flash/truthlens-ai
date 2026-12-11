
import { useState, useEffect } from "react";
import axios from "axios";
import { auth } from "../firebase";
import { signOut, onAuthStateChanged } from "firebase/auth";
import { useNavigate } from "react-router-dom";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import "katex/dist/katex.min.css";

function Home() {
  const [query, setQuery] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [userEmail, setUserEmail] = useState("");
  const [currentStep, setCurrentStep] = useState(-1);
  const [history, setHistory] = useState([]);

  const navigate = useNavigate();

  const pipelineSteps = [
    "Searching Trusted Sources",
    "Ranking Sources",
    "Fact Verification",
    "Bias Detection",
    "Confidence Calculation",
    "Generating Final Answer",
  ];

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setUserEmail(user.email);
      }
    });

    return () => unsubscribe();
  }, []);

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/login");
  };

  async function searchTruth() {
    if (!query.trim() || loading) return;

    try {
      setLoading(true);
      setResult(null);
      setCurrentStep(0);

      // Pipeline animation
      for (let i = 0; i < 4; i++) {
        setCurrentStep(i);
        await new Promise((r) => setTimeout(r, 300));
      }

      const response = await axios.get("/api/truthlens", {
        params: { query },
      });

      console.log("TRUTHLENS API RESPONSE:", response.data);
      console.log("CONFIDENCE:", response.data.confidence);

      setCurrentStep(4);
      await new Promise((r) => setTimeout(r, 300));

      setCurrentStep(5);
      setResult(response.data);

      // Save recent searches
      setHistory((prev) => {
        const updated = [
          query,
          ...prev.filter(
            (item) => item.toLowerCase() !== query.toLowerCase()
          ),
        ];

        return updated.slice(0, 6);
      });

    } catch (err) {
      console.error("TruthLens API Error:", err);
      setResult(null);
    } finally {
      setLoading(false);
    }
  }

  const confidence = Number(result?.confidence) || 0;

  const verdict =
    confidence >= 80
      ? {
          icon: "✅",
          text: "LIKELY TRUE",
          color: "text-green-400",
        }
      : confidence >= 50
      ? {
          icon: "⚠️",
          text: "PARTIALLY VERIFIED",
          color: "text-yellow-400",
        }
      : {
          icon: "❌",
          text: "LOW CONFIDENCE",
          color: "text-red-400",
        };

  // Markdown renderer for answers
  const markdownComponents = {
    h1: ({ children }) => (
      <h1 className="text-2xl font-bold text-white mt-7 mb-4">
        {children}
      </h1>
    ),

    h2: ({ children }) => (
      <h2 className="text-xl font-bold text-cyan-400 mt-7 mb-4 pb-2 border-b border-gray-700">
        {children}
      </h2>
    ),

    h3: ({ children }) => (
      <h3 className="text-lg font-semibold text-white mt-6 mb-3">
        {children}
      </h3>
    ),

    h4: ({ children }) => (
      <h4 className="text-base font-semibold text-cyan-300 mt-4 mb-2">
        {children}
      </h4>
    ),

    p: ({ children }) => (
      <p className="text-gray-200 text-[15px] leading-8 mb-5">
        {children}
      </p>
    ),

    strong: ({ children }) => (
      <strong className="font-bold text-cyan-300">
        {children}
      </strong>
    ),

    em: ({ children }) => (
      <em className="italic text-gray-300">
        {children}
      </em>
    ),

    ul: ({ children }) => (
      <ul className="list-disc pl-6 space-y-2 mb-5 text-gray-200">
        {children}
      </ul>
    ),

    ol: ({ children }) => (
      <ol className="list-decimal pl-6 space-y-2 mb-5 text-gray-200">
        {children}
      </ol>
    ),

    li: ({ children }) => (
      <li className="leading-7 pl-1">
        {children}
      </li>
    ),

    table: ({ children }) => (
      <div className="overflow-x-auto my-6 rounded-xl border border-gray-700">
        <table className="w-full text-left text-sm border-collapse">
          {children}
        </table>
      </div>
    ),

    thead: ({ children }) => (
      <thead className="bg-gray-800 text-cyan-300">
        {children}
      </thead>
    ),

    tbody: ({ children }) => (
      <tbody className="divide-y divide-gray-700">
        {children}
      </tbody>
    ),

    tr: ({ children }) => (
      <tr className="hover:bg-gray-700/40 transition-colors">
        {children}
      </tr>
    ),

    th: ({ children }) => (
      <th className="px-4 py-4 border-b border-gray-700 font-semibold whitespace-nowrap">
        {children}
      </th>
    ),

    td: ({ children }) => (
      <td className="px-4 py-3 border-b border-gray-800 text-gray-200">
        {children}
      </td>
    ),

    blockquote: ({ children }) => (
      <blockquote className="border-l-4 border-cyan-500 pl-4 py-2 my-5 bg-gray-900/60 rounded-r-lg text-gray-300">
        {children}
      </blockquote>
    ),

    a: ({ href, children }) => (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="text-cyan-400 hover:text-cyan-300 underline underline-offset-4"
      >
        {children}
      </a>
    ),

    code: ({ children, className }) => (
      <code
        className={`${className || ""} bg-gray-900 text-cyan-300 px-2 py-1 rounded text-sm`}
      >
        {children}
      </code>
    ),

    hr: () => (
      <hr className="border-gray-700 my-6" />
    ),
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-950 via-black to-gray-950 text-white">

      {/* HEADER */}
      <div className="w-full bg-gray-900 border-b border-gray-800 shadow-lg">
        <div className="flex justify-between items-center px-6 py-4">

          <h1 className="text-3xl font-bold text-cyan-400">
            TruthLens AI
          </h1>

          <div className="flex items-center gap-4">
            <span>{userEmail || "User"}</span>

            <button
              onClick={handleLogout}
              className="bg-red-500 hover:bg-red-600 px-4 py-2 rounded-lg transition"
            >
              Logout
            </button>
          </div>

        </div>
      </div>

      {/* MAIN CONTENT */}
      <div className="flex flex-col items-center mt-16 px-4 pb-12">

        {/* SEARCH SECTION */}
        <div className="w-full max-w-3xl bg-gray-900/70 rounded-2xl p-8 border border-gray-800">

          <h2 className="text-2xl text-center mb-6">
            Ask anything. We verify truth.
          </h2>

          <div className="flex gap-3">

            <input
              className="flex-1 min-w-0 p-4 rounded-xl bg-gray-800 border border-gray-700 focus:outline-none focus:border-cyan-500"
              placeholder="Ask your question..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && searchTruth()}
            />

            <button
              onClick={searchTruth}
              disabled={loading}
              className="bg-cyan-500 hover:bg-cyan-600 disabled:opacity-50 px-8 rounded-xl font-semibold transition"
            >
              {loading ? "Searching..." : "Search"}
            </button>

          </div>

          {/* VERIFICATION PIPELINE */}
          {loading && (
            <div className="mt-8 bg-gray-950 rounded-xl border border-gray-700 p-6">

              <h3 className="text-xl text-cyan-400 mb-4">
                AI Verification Pipeline
              </h3>

              {pipelineSteps.map((item, index) => (
                <div
                  key={index}
                  className="flex justify-between py-2"
                >
                  <span>{item}</span>

                  {currentStep > index ? (
                    <span className="text-green-400">✓</span>
                  ) : currentStep === index ? (
                    <span className="text-yellow-400 animate-pulse">
                      Processing...
                    </span>
                  ) : (
                    <span className="text-gray-500">
                      Waiting
                    </span>
                  )}
                </div>
              ))}

            </div>
          )}

        </div>

        {/* RESULT SECTION */}
        {result && (
          <div className="w-full max-w-4xl mt-8">

            {/* VERDICT AND ANSWER */}
            <div className="bg-gray-900/70 rounded-2xl p-6 md:p-8 border border-gray-800">

              {/* VERDICT */}
              <div className="text-center mb-8">

                <div className="text-6xl mb-2">
                  {verdict.icon}
                </div>

                <h2 className={`text-3xl font-bold ${verdict.color}`}>
                  {verdict.text}
                </h2>

              </div>

              {/* ANSWER */}
              <h3 className="text-xl font-semibold text-green-400 mb-5">
                Answer
              </h3>

              <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-5 md:p-6 overflow-hidden">

                <div className="answer-markdown break-words">

                  <ReactMarkdown
                    remarkPlugins={[remarkGfm, remarkMath]}
                    rehypePlugins={[rehypeKatex]}
                    components={markdownComponents}
                  >
                    {result.answer || "No answer available."}
                  </ReactMarkdown>

                </div>

              </div>

              {/* AI SUMMARY */}
              <div className="mt-8 space-y-6">

                {/* CONFIDENCE */}
                <div className="bg-gray-800 rounded-xl p-5">

                  <div className="flex justify-between mb-3">

                    <span className="text-lg">
                      🎯 Confidence
                    </span>

                    <span className="font-bold text-green-400">
                      {result.confidence}%
                    </span>

                  </div>

                  <div className="w-full bg-gray-700 rounded-full h-4 overflow-hidden">

                    <div
                      className="bg-green-500 h-4 rounded-full transition-all duration-700"
                      style={{
                        width: `${Math.min(100, Math.max(0, confidence))}%`,
                      }}
                    />

                  </div>

                </div>

                {/* FACT CHECK */}
                <div className="bg-gray-800 rounded-xl p-5 flex justify-between items-center gap-4">

                  <div>
                    <h3 className="font-semibold text-cyan-400">
                      ✔ Fact Check
                    </h3>

                    <p className="text-gray-400 mt-2">
                      {result.fact_check_status}
                    </p>
                  </div>

                  <div className="text-3xl font-bold text-green-400">
                    {result.fact_check_score}
                  </div>

                </div>

                {/* BIAS */}
                <div className="bg-gray-800 rounded-xl p-5 flex justify-between items-center gap-4">

                  <div>
                    <h3 className="font-semibold text-yellow-400">
                      ⚖ Bias
                    </h3>

                    <p className="text-gray-400 mt-2">
                      Sentiment Analysis
                    </p>
                  </div>

                  <div className="text-2xl font-bold text-yellow-400">
                    {result.bias}
                  </div>

                </div>

              </div>

            </div>

            {/* TRUSTED SOURCES */}
            {result.results?.length > 0 && (

              <div className="mt-10">

                <h2 className="text-3xl font-bold text-cyan-400 mb-6">
                  🌐 Trusted Sources
                </h2>

                <div className="space-y-5">

                  {result.results.map((item, index) => {

                    const trust = Math.round(item.score * 100);

                    return (
                      <a
                        key={index}
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block bg-gray-900 border border-gray-700 rounded-2xl p-6 hover:border-cyan-400 transition-all duration-300"
                      >

                        <div className="flex justify-between items-start gap-4">

                          <div className="flex-1 min-w-0">

                            <h3 className="text-xl font-semibold text-white">
                              {item.title}
                            </h3>

                            <p className="text-gray-400 text-sm mt-2 break-all">
                              {item.url}
                            </p>

                            <div className="mt-5">

                              <div className="flex justify-between mb-2">

                                <span className="text-sm text-gray-300">
                                  Trust Score
                                </span>

                                <span className="font-bold text-green-400">
                                  {trust}%
                                </span>

                              </div>

                              <div className="w-full bg-gray-700 rounded-full h-3 overflow-hidden">

                                <div
                                  className="bg-green-500 h-3 rounded-full"
                                  style={{
                                    width: `${Math.min(100, Math.max(0, trust))}%`,
                                  }}
                                />

                              </div>

                            </div>

                          </div>

                          <div className="text-right shrink-0">

                            <div className="text-green-400 font-bold">
                              {trust >= 90
                                ? "Highly Trusted"
                                : trust >= 75
                                ? "Trusted"
                                : "Medium Trust"}
                            </div>

                            <div className="text-cyan-400 mt-6">
                              Open →
                            </div>

                          </div>

                        </div>

                      </a>
                    );
                  })}

                </div>

              </div>

            )}

          </div>
        )}

      </div>

    </div>
  );
}

export default Home;
