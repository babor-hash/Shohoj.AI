// src/app/page.tsx
"use client";

import { useState } from "react";
import ProtectedRoute from "./components/ProtectedRoute";
import EmailVerification from "./components/EmailVerification";
import { useAuth } from "./context/AuthContext";
import { useUserProfile } from "./context/UserProfileContext";
import APIKeyManager from './components/APIKeyManager';
import ProfileSettings from './components/ProfileSettings'; 
import { useTheme } from './hooks/useTheme';
import Link from "next/link";

export default function Page() {
  const { currentUser, logout } = useAuth();
  const { userProfile } = useUserProfile();
  const { isDarkMode, toggleTheme } = useTheme();
  const [prompt, setPrompt] = useState("");
  const [results, setResults] = useState<any[]>([
    { model: "OpenAI GPT-4o-mini", text: "⚠️ No response generated — no API key connected." },
    { model: "Claude 3.5 Sonnet", text: "⚠️ No response generated — no API key connected." },
    { model: "Google Gemini Pro", text: "⚠️ No response generated — no API key connected." },
    { model: "DeepSeek Chat", text: "⚠️ No response generated — no API key connected." },
  ]);
  const [visibleModels, setVisibleModels] = useState<string[]>([
    "OpenAI GPT-4o-mini",
    "Claude 3.5 Sonnet",
    "Google Gemini Pro",
    "DeepSeek Chat",
  ]);
  const [loadingModels, setLoadingModels] = useState<string[]>([]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Reset results with loading state
    setLoadingModels([
      "OpenAI GPT-4o-mini",
      "Claude 3.5 Sonnet",
      "Google Gemini Pro",
      "DeepSeek Chat",
    ]);

    try {
      const res = await fetch("/api", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt,
          userId: currentUser?.uid
        }),
      });

      if (!res.ok) {
        console.error("API error:", res.status);
        setLoadingModels([]);
        return;
      }

      const data = await res.json();
      setResults(data.results);
    } catch (err) {
      console.error("API fetch failed:", err);
    } finally {
      setLoadingModels([]);
    }
  };

  const toggleModel = (model: string) => {
    setVisibleModels((prev) =>
      prev.includes(model) ? prev.filter((m) => m !== model) : [...prev, model]
    );
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen p-6 transition-colors duration-500 bg-white dark:bg-gray-900 text-black dark:text-white">
        {/* Header + Theme Toggle + User Info */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-center flex-1">
            🤖 Shohoj AI — Multi-Model Answers
          </h1>
          <div className="flex items-center space-x-4">
          <span className="text-sm">
  Welcome, {userProfile?.displayName || currentUser?.email}
  {currentUser?.emailVerified && (
    <span className="ml-2 bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 text-xs px-2 py-1 rounded">
      Verified ✓
    </span>
  )}
</span>
            <Link href="/pricing" className="px-3 py-1 bg-blue-600 rounded hover:bg-blue-700 text-sm text-white">
              Pricing / Subscribe
            </Link>
            <button
              onClick={logout}
              className="px-3 py-1 bg-red-600 rounded hover:bg-red-700 text-sm text-white"
            >
              Logout
            </button>
            <button
              onClick={toggleTheme}
              className={`px-4 py-2 rounded ${
                isDarkMode
                  ? "bg-gray-700 hover:bg-gray-600 text-white"
                  : "bg-gray-200 hover:bg-gray-300 text-black"
              }`}
            >
              {isDarkMode ? "Light Mode" : "Dark Mode"}
            </button>
          </div>
        </div>

        {/* Email Verification Banner */}
        <EmailVerification />
        
        {/* API Key Manager Component */}
        <APIKeyManager />

        {/* Profile Settings Component */}
        <ProfileSettings />

        {/* Input Form */}
        <form
          onSubmit={handleSubmit}
          className="flex justify-center mb-8 space-x-2"
        >
          <input
            type="text"
            placeholder="Ask me anything..."
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            className="w-1/2 p-2 rounded border bg-white dark:bg-gray-800 text-black dark:text-white border-gray-400 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            className="px-4 py-2 bg-blue-600 rounded hover:bg-blue-700 text-white"
          >
            Submit
          </button>
        </form>

        {/* Toggle Buttons */}
        <div className="flex justify-center space-x-2 mb-6 flex-wrap">
          {[
            "OpenAI GPT-4o-mini",
            "Claude 3.5 Sonnet",
            "Google Gemini Pro",
            "DeepSeek Chat",
          ].map((model) => (
            <button
              key={model}
              onClick={() => toggleModel(model)}
              className={`px-3 py-1 rounded text-white ${
                visibleModels.includes(model)
                  ? "bg-red-600 hover:bg-red-700"
                  : "bg-green-600 hover:bg-green-700"
              }`}
            >
              {visibleModels.includes(model) ? `Hide ${model}` : `Show ${model}`}
            </button>
          ))}
        </div>

        {/* Results */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 h-[70vh]">
          {results
            .filter((r) => visibleModels.includes(r.model))
            .map((r, idx) => (
              <div
                key={idx}
                className="p-4 rounded shadow-lg border flex flex-col bg-gray-100 dark:bg-gray-800 border-gray-300 dark:border-gray-700"
              >
                <h2 className="text-xl font-semibold mb-2">{r.model}</h2>
                <div className="flex-1 overflow-y-auto">
                  {loadingModels.includes(r.model) ? (
                    <div className="flex justify-center items-center h-full">
                      <div
                        className="w-8 h-8 border-4 border-t-transparent rounded-full animate-spin border-gray-600 dark:border-white"
                      ></div>
                    </div>
                  ) : (
                    <p className="whitespace-pre-wrap">{r.text}</p>
                  )}
                </div>
              </div>
            ))}
        </div>
      </div>
    </ProtectedRoute>
  );
}