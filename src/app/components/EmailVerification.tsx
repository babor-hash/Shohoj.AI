// src/app/components/EmailVerification.tsx
'use client';

import { useAuth } from '../context/AuthContext';
import { useState } from 'react';

export default function EmailVerification() {
  const { currentUser, sendVerificationEmail } = useAuth();
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleResendVerification = async () => {
    setLoading(true);
    setMessage('');
    try {
      await sendVerificationEmail();
      setMessage('Verification email sent! Check your inbox.');
    } catch (error: any) {
      setMessage('Error sending verification email: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  if (!currentUser || currentUser.emailVerified) {
    return null;
  }

  return (
    <div className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-3 rounded relative mb-4">
      <strong className="font-bold">Email Not Verified! </strong>
      <span className="block sm:inline">
        Please verify your email address to access all features.
      </span>
      <button
        onClick={handleResendVerification}
        disabled={loading}
        className="ml-2 px-3 py-1 bg-yellow-600 text-white rounded hover:bg-yellow-700 disabled:opacity-50 text-sm"
      >
        {loading ? 'Sending...' : 'Resend Verification Email'}
      </button>
      {message && <p className="mt-2 text-sm">{message}</p>}
    </div>
  );
}