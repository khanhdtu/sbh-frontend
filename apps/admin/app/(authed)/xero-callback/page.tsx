"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

function XeroCallbackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [message, setMessage] = useState("");

  useEffect(() => {
    // Execute immediately when component mounts
    const handleCallback = async () => {
      try {
        const code = searchParams.get("code");
        const state = searchParams.get("session_state");

        if (!code || !state) {
          setStatus("error");
          setMessage("Missing required parameters (code or state)");
          return;
        }

        const callbackUrl = `https://dev-sbh-be.yellowocean-92ab1503.australiaeast.azurecontainerapps.io/api/xero/callback?code=${encodeURIComponent(code)}&session_state=${encodeURIComponent(state)}`;

        const response = await fetch(callbackUrl, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
        });

        if (response.ok) {
          setStatus("success");
          setMessage("Xero integration completed successfully!");
          // Redirect to admin home page after 2 seconds
          setTimeout(() => {
            router.push("/");
          }, 2000);
        } else {
          const errorData = await response.json().catch(() => ({}));
          setStatus("error");
          setMessage(errorData?.message || "Failed to complete Xero integration");
        }
      } catch {
        setStatus("error");
        setMessage("An unexpected error occurred during Xero integration");
      }
    };

    handleCallback();
  }, [searchParams, router]);

  return (
    <div className="flex items-center justify-center p-4 overflow-hidden">
      <div className="w-full max-w-lg">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="mx-auto h-12 w-12 bg-blue-600 rounded-full flex items-center justify-center mb-3">
            <svg
              className="h-6 w-6 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13 10V3L4 14h7v7l9-11h-7z"
              />
            </svg>
          </div>
          <h1 className="text-xl font-bold text-gray-900 mb-1">Xero Integration</h1>
          <p className="text-sm text-gray-600">Connecting your Xero account to the system</p>
        </div>

        {/* Status Card */}
        <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
          <div className="flex flex-col items-center space-y-4">
            {status === "loading" && (
              <>
                <div className="relative">
                  <div className="h-12 w-12 animate-spin rounded-full border-4 border-blue-200 border-t-blue-600"></div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="h-6 w-6 bg-blue-600 rounded-full animate-pulse"></div>
                  </div>
                </div>
                <div className="text-center">
                  <h3 className="text-base font-semibold text-gray-900 mb-1">
                    Processing Integration
                  </h3>
                  <p className="text-sm text-gray-600">
                    Please wait while we connect your Xero account...
                  </p>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-1.5">
                  <div
                    className="bg-blue-600 h-1.5 rounded-full animate-pulse"
                    style={{ width: "60%" }}
                  ></div>
                </div>
              </>
            )}

            {status === "success" && (
              <>
                <div className="h-12 w-12 rounded-full bg-green-500 flex items-center justify-center shadow-lg">
                  <svg
                    className="h-6 w-6 text-white"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={3}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                </div>
                <div className="text-center">
                  <h3 className="text-base font-semibold text-green-700 mb-1">
                    Integration Successful!
                  </h3>
                  <p className="text-sm text-green-600 font-medium mb-1">{message}</p>
                  <p className="text-xs text-gray-500">Redirecting you to the dashboard...</p>
                </div>
                <div className="flex items-center space-x-2 text-xs text-gray-500">
                  <div className="h-1.5 w-1.5 bg-green-500 rounded-full animate-pulse"></div>
                  <span>Redirecting in progress</span>
                </div>
              </>
            )}

            {status === "error" && (
              <>
                <div className="h-12 w-12 rounded-full bg-red-500 flex items-center justify-center shadow-lg">
                  <svg
                    className="h-6 w-6 text-white"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={3}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </div>
                <div className="text-center">
                  <h3 className="text-base font-semibold text-red-700 mb-1">Integration Failed</h3>
                  <p className="text-sm text-red-600 font-medium mb-2">{message}</p>
                  <p className="text-xs text-gray-500 mb-4">
                    Please try again or contact support if the issue persists.
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row gap-2 w-full">
                  <button
                    onClick={() => window.location.reload()}
                    className="flex-1 rounded-lg bg-blue-600 px-3 py-2 text-xs font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
                  >
                    Try Again
                  </button>
                  <button
                    onClick={() => router.push("/")}
                    className="flex-1 rounded-lg bg-gray-100 px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-colors"
                  >
                    Return to Dashboard
                  </button>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-4">
          <p className="text-xs text-gray-500">
            This page will automatically redirect once the integration is complete
          </p>
        </div>
      </div>
    </div>
  );
}

export default function XeroCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center p-4 overflow-hidden">
          <div className="w-full max-w-lg">
            <div className="text-center mb-6">
              <div className="mx-auto h-12 w-12 bg-blue-600 rounded-full flex items-center justify-center mb-3">
                <svg
                  className="h-6 w-6 text-white animate-spin"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                  />
                </svg>
              </div>
              <h1 className="text-xl font-bold text-gray-900 mb-1">Loading...</h1>
            </div>
          </div>
        </div>
      }
    >
      <XeroCallbackContent />
    </Suspense>
  );
}
