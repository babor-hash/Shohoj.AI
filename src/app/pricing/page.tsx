// src/app/pricing/page.tsx
"use client";

import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import ProtectedRoute from "../components/ProtectedRoute";

export default function PricingPage() {
  const { currentUser } = useAuth();
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!currentUser) setMessage("Please log in to subscribe.");
  }, [currentUser]);

  const handleSubscribe = async (plan: string) => {
    if (!currentUser?.uid) {
      setMessage("Please log in to subscribe.");
      return;
    }

    setMessage("Processing payment...");

    try {
      const res = await fetch("/api/create-payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: currentUser.uid, plan }),
      });

      if (!res.ok) {
        throw new Error("Failed to initiate payment");
      }

      const { GatewayPageURL } = await res.json();
      if (GatewayPageURL) {
        window.location.href = GatewayPageURL; // Redirect to SSLCOMMERZ gateway
      } else {
        throw new Error("Invalid payment URL");
      }
    } catch (error: any) {
      setMessage(`Payment error: ${error.message}`);
    }
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen p-6 bg-gray-900 text-white flex items-center justify-center">
        <div className="bg-gray-800 p-8 rounded-lg shadow-lg max-w-md w-full">
          <h1 className="text-3xl font-bold mb-6 text-center">Shohoj AI Pricing</h1>
          {message && <p className="text-yellow-400 text-center mb-4">{message}</p>}
          <div className="space-y-6">
            {/* Monthly Plan */}
            <div className="bg-green-900 p-4 rounded-lg text-center">
              <h2 className="text-2xl font-semibold">Monthly Plan</h2>
              <p className="text-3xl font-bold mt-2">1500 BDT</p>
              <p className="text-sm text-gray-300 mt-2">Per Month</p>
              <ul className="mt-4 text-sm space-y-2">
                <li>✅ 3M Tokens/Month</li>
                <li>✅ All Premium Models</li>
                <li>✅ Side-by-Side Comparisons</li>
              </ul>
              <button
                onClick={() => handleSubscribe("monthly")}
                className="mt-4 w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded"
              >
                Subscribe Monthly
              </button>
            </div>

            {/* Yearly Plan */}
            <div className="bg-green-900 p-4 rounded-lg text-center">
              <h2 className="text-2xl font-semibold">Yearly Plan</h2>
              <p className="text-3xl font-bold mt-2">18000 BDT</p>
              <p className="text-sm text-gray-300 mt-2">Save 17% + Quarterly Webinars</p>
              <ul className="mt-4 text-sm space-y-2">
                <li>✅ 36M Tokens/Year</li>
                <li>✅ All Premium Models</li>
                <li>✅ Side-by-Side Comparisons</li>
                <li>✅ Quarterly Expert Webinars</li>
              </ul>
              <button
                onClick={() => handleSubscribe("yearly")}
                className="mt-4 w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded"
              >
                Subscribe Yearly
              </button>
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}