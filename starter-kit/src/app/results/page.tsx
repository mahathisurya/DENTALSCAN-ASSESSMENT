"use client";

import React, { useState, useEffect } from "react";
import { CheckCircle2, MessageCircle, Download, ArrowLeft } from "lucide-react";
import MessagingSidebar from "@/components/MessagingSidebar";
import { useRouter, useSearchParams } from "next/navigation";

export default function ResultsPage() {
  const [isMessagingOpen, setIsMessagingOpen] = useState(false);
  const [patientId, setPatientId] = useState<string>("patient-demo-123");
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const id = searchParams.get("patientId");
    if (id) {
      setPatientId(id);
    }

    const scanId = searchParams.get("scanId");
    if (scanId) {
      fetch("/api/notify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scanId,
          userId: patientId,
          status: "completed",
        }),
      }).catch((err) => console.error("Failed to send notification:", err));
    }
  }, [searchParams, patientId]);

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-4xl mx-auto p-6">
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={() => router.push("/")}
            className="text-zinc-400 hover:text-white transition-colors"
          >
            <ArrowLeft size={24} />
          </button>
          <h1 className="text-2xl font-bold text-blue-400">Scan Results</h1>
        </div>

        <div className="bg-zinc-900 rounded-2xl p-8 border border-zinc-800 mb-6">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center">
              <CheckCircle2 size={32} className="text-green-500" />
            </div>
            <div>
              <h2 className="text-xl font-bold">Scan Completed Successfully!</h2>
              <p className="text-zinc-400">Your dental scan has been uploaded and is being processed.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <div className="bg-zinc-800 rounded-lg p-4">
              <p className="text-zinc-400 text-sm mb-1">Scan ID</p>
              <p className="font-mono text-sm">{searchParams.get("scanId") || "SCAN-2026-001"}</p>
            </div>
            <div className="bg-zinc-800 rounded-lg p-4">
              <p className="text-zinc-400 text-sm mb-1">Date</p>
              <p className="text-sm">{new Date().toLocaleDateString()}</p>
            </div>
            <div className="bg-zinc-800 rounded-lg p-4">
              <p className="text-zinc-400 text-sm mb-1">Status</p>
              <p className="text-green-500 text-sm font-medium">Processing</p>
            </div>
          </div>

          <div className="border-t border-zinc-800 pt-6">
            <h3 className="font-semibold mb-4">What happens next?</h3>
            <ul className="space-y-3 text-sm text-zinc-400">
              <li className="flex items-start gap-2">
                <span className="text-blue-400 mt-0.5">•</span>
                <span>Your dentist will review your scan within 24-48 hours</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-400 mt-0.5">•</span>
                <span>You'll receive a notification when the analysis is ready</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-400 mt-0.5">•</span>
                <span>Use the messaging feature to ask any questions</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            onClick={() => setIsMessagingOpen(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-4 rounded-xl font-medium flex items-center justify-center gap-2 transition-colors"
          >
            <MessageCircle size={20} />
            Message Your Dentist
          </button>

          <button
            onClick={() => alert("Download feature coming soon!")}
            className="bg-zinc-800 hover:bg-zinc-700 text-white px-6 py-4 rounded-xl font-medium flex items-center justify-center gap-2 transition-colors"
          >
            <Download size={20} />
            Download Report
          </button>
        </div>

        <div className="mt-8 bg-zinc-900 rounded-xl p-6 border border-zinc-800">
          <h3 className="font-semibold mb-3 flex items-center gap-2">
            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
            AI Analysis In Progress
          </h3>
          <p className="text-sm text-zinc-400 mb-4">
            Our advanced AI is analyzing your dental images to detect potential issues and provide insights.
          </p>
          <div className="bg-zinc-800 rounded-lg p-4">
            <div className="flex justify-between text-xs text-zinc-500 mb-2">
              <span>Processing...</span>
              <span>75%</span>
            </div>
            <div className="w-full bg-zinc-700 rounded-full h-2">
              <div className="bg-blue-500 h-2 rounded-full transition-all duration-500" style={{ width: "75%" }}></div>
            </div>
          </div>
        </div>
      </div>

      <MessagingSidebar
        patientId={patientId}
        isOpen={isMessagingOpen}
        onClose={() => setIsMessagingOpen(false)}
      />
    </div>
  );
}
