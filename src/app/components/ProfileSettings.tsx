// src/app/components/ProfileSettings.tsx
'use client';
import { useState, useEffect } from 'react';
import { useUserProfile } from '../context/UserProfileContext';
import { useAuth } from '../context/AuthContext';

export default function ProfileSettings() {
  const { userProfile, preferences, updateProfile, updatePreferences } = useUserProfile();
  const { currentUser } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [activeTab, setActiveTab] = useState<'profile' | 'usage'>('profile'); // Add tabs

  const [formData, setFormData] = useState({
    displayName: userProfile?.displayName || '',
    avatarUrl: userProfile?.avatarUrl || '',
    language: preferences.language,
  });

  useEffect(() => {
    if (userProfile) {
      setFormData({
        displayName: userProfile.displayName || '',
        avatarUrl: userProfile.avatarUrl || '',
        language: preferences.language,
      });
    }
  }, [userProfile, preferences]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const hasProfileChanged =
        formData.displayName !== userProfile?.displayName ||
        formData.avatarUrl !== userProfile?.avatarUrl;
      const hasPrefsChanged = formData.language !== preferences.language;

      if (hasProfileChanged || hasPrefsChanged) {
        const profileUpdate = {
          displayName: formData.displayName,
          avatarUrl: formData.avatarUrl,
          preferences: {
            ...preferences,
            language: formData.language,
          },
        };
        await updateProfile(profileUpdate);
        setMessage('Settings saved successfully!');
      } else {
        setMessage('No changes to save.');
      }

      setTimeout(() => setMessage(''), 3000);
    } catch (error: any) {
      setMessage('Error saving settings: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-20 right-4 bg-indigo-600 text-white p-3 rounded-full shadow-lg hover:bg-indigo-700"
        title="Profile Settings"
      >
        ⚙️
      </button>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-800 p-6 rounded-lg w-96 max-h-[80vh] overflow-y-auto">
        <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">Profile Settings</h2>
        
        {message && (
          <div className={`p-3 rounded mb-4 ${
            message.includes('Error') ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
          }`}>
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Basic Info */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Display Name
            </label>
            <input
              type="text"
              value={formData.displayName}
              onChange={(e) => handleInputChange('displayName', e.target.value)}
              className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded dark:bg-gray-700 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Avatar URL
            </label>
            <input
              type="url"
              value={formData.avatarUrl}
              onChange={(e) => handleInputChange('avatarUrl', e.target.value)}
              className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded dark:bg-gray-700 dark:text-white"
              placeholder="https://example.com/avatar.jpg"
            />
          </div>

          {/* Language Preference (kept as requested) */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Language
            </label>
            <select
              value={formData.language}
              onChange={(e) => handleInputChange('language', e.target.value)}
              className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded dark:bg-gray-700 dark:text-white"
            >
              <option value="en">English</option>
              <option value="es">Spanish</option>
              <option value="fr">French</option>
              <option value="de">German</option>
              <option value="bn">Bengali</option>
            </select>
          </div>

          <div className="flex space-x-2 pt-4">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-indigo-600 text-white py-2 rounded hover:bg-indigo-700 disabled:opacity-50"
            >
              {loading ? 'Saving...' : 'Save Settings'}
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

        {formData.avatarUrl && (
          <div className="mt-4 text-center">
            <h3 className="font-semibold mb-2">Avatar Preview</h3>
            <img
              src={formData.avatarUrl}
              alt="Avatar preview"
              className="w-16 h-16 rounded-full mx-auto"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
}