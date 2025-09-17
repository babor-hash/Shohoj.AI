// src/app/verify/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { applyActionCode } from 'firebase/auth';
import { auth } from '../lib/firebase';

export default function VerifyEmailPage() {
  const router = useRouter();
  const [message, setMessage] = useState('Verifying your email...');
  const [error, setError] = useState('');

  useEffect(() => {
    const verifyEmail = async () => {
      const urlParams = new URLSearchParams(window.location.search);
      const oobCode = urlParams.get('oobCode');
      
      if (!oobCode) {
        setError('Invalid verification link');
        return;
      }

      try {
        await applyActionCode(auth, oobCode);
        setMessage('Email verified successfully! Redirecting...');
        setTimeout(() => router.push('/'), 3000);
      } catch (error: any) {
        setError('Failed to verify email: ' + error.message);
      }
    };

    verifyEmail();
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full bg-white p-6 rounded-lg shadow-md">
        {error ? (
          <div className="text-red-600">
            <h2 className="text-xl font-bold mb-4">Verification Failed</h2>
            <p>{error}</p>
          </div>
        ) : (
          <div className="text-green-600">
            <h2 className="text-xl font-bold mb-4">Verifying Email</h2>
            <p>{message}</p>
          </div>
        )}
      </div>
    </div>
  );
}