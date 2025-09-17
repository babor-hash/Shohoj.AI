// src/app/components/APIKeyManager.tsx
'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { saveAPIKeys, getAPIKeys, deleteAPIKey, UserAPIKeys } from '../lib/firestore';

export default function APIKeyManager() {
  const { currentUser } = useAuth();
  const [keys, setKeys] = useState<Partial<UserAPIKeys>>({});
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (currentUser) {
      loadKeys();
    }
  }, [currentUser]);

  // In your loadKeys function:
const loadKeys = async () => {
    if (!currentUser) return;
    
    try {
      const userKeys = await getAPIKeys(currentUser.uid);
      setKeys(userKeys || {}); // Handle null case
    } catch (error) {
      console.error('Error loading API keys:', error);
      setKeys({}); // Set empty object on error
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    setLoading(true);
    setMessage('');

    try {
      await saveAPIKeys(currentUser.uid, keys);
      setMessage('API keys saved successfully!');
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      setMessage('Error saving API keys');
      console.error('Error saving API keys:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (keyName: keyof UserAPIKeys) => {
    if (!currentUser) return;

    try {
      await deleteAPIKey(currentUser.uid, keyName);
      setKeys(prev => ({ ...prev, [keyName]: undefined }));
      setMessage('API key deleted successfully!');
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      setMessage('Error deleting API key');
      console.error('Error deleting API key:', error);
    }
  };

  const handleInputChange = (key: keyof UserAPIKeys, value: string) => {
    console.log('Input changed:', key, value);

    setKeys(prev => ({ ...prev, [key]: value }));
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-4 right-4 bg-indigo-600 text-white p-3 rounded-full shadow-lg hover:bg-indigo-700"
        title="Manage API Keys"
      >
        🔑
      </button>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-lg w-96 max-h-[80vh] overflow-y-auto">
        <h2 className="text-xl font-bold mb-4">Manage API Keys</h2>
        
        {message && (
          <div className={`p-3 rounded mb-4 ${
            message.includes('Error') ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
          }`}>
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {[
            { key: 'openai', label: 'OpenAI API Key', placeholder: 'sk-...' },
            { key: 'anthropic', label: 'Anthropic API Key', placeholder: 'sk-ant-...' },
            { key: 'google', label: 'Google API Key', placeholder: 'AIzaSy...' },
            { key: 'deepseek', label: 'DeepSeek API Key', placeholder: 'sk-...' },
            { key: 'huggingface', label: 'HuggingFace API Key', placeholder: 'hf_...' },
          ].map(({ key, label, placeholder }) => (
            <div key={key}>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {label}
              </label>
              <div className="flex space-x-2">
                <input
                  type="password"
                  placeholder={placeholder}
                  value={(keys[key as keyof UserAPIKeys] as string) || ''}
                  onChange={(e) => handleInputChange(key as keyof UserAPIKeys, e.target.value)}
                  className="flex-1 p-2 border border-gray-300 rounded"
                />
                {keys[key as keyof UserAPIKeys] && (
                  <button
                    type="button"
                    onClick={() => handleDelete(key as keyof UserAPIKeys)}
                    className="bg-red-500 text-white p-2 rounded hover:bg-red-600"
                    title="Delete key"
                  >
                    🗑️
                  </button>
                )}
              </div>
            </div>
          ))}

          {/* Show last updated time */}
          {keys.updatedAt && (
            <div className="pt-2">
              <p className="text-sm text-gray-500">
                Last updated: {new Date(keys.updatedAt).toLocaleString()}
              </p>
            </div>
          )}

          <div className="flex space-x-2 pt-4">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-indigo-600 text-white py-2 rounded hover:bg-indigo-700 disabled:opacity-50"
            >
              {loading ? 'Saving...' : 'Save Keys'}
            </button>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="bg-gray-500 text-white py-2 px-4 rounded hover:bg-gray-600"
            >
              Close
            </button>
          </div>
        </form>

        <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded">
          <h3 className="font-semibold text-yellow-800">ℹ️ Important</h3>
          <p className="text-sm text-yellow-700 mt-1">
            Your API keys are stored securely and are only accessible to you.
            They will be used to make requests to the respective AI services.
          </p>
        </div>
      </div>
    </div>
  );
}