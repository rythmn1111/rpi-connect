'use client';

import { useState } from 'react';

interface ConnectionSettingsProps {
  piUrl: string;
  checkInterval: number;
  onSettingsChange: (url: string, interval: number) => void;
  isOpen: boolean;
  onToggle: () => void;
}

export default function ConnectionSettings({
  piUrl,
  checkInterval,
  onSettingsChange,
  isOpen,
  onToggle
}: ConnectionSettingsProps) {
  const [localUrl, setLocalUrl] = useState(piUrl);
  const [localInterval, setLocalInterval] = useState(checkInterval);

  const handleSave = () => {
    onSettingsChange(localUrl, localInterval);
    onToggle();
  };

  const handleReset = () => {
    setLocalUrl('http://raspberrypi.local:3000/');
    setLocalInterval(5000);
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md">
      <button
        onClick={onToggle}
        className="w-full px-4 py-3 text-left flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors rounded-lg"
      >
        <span className="font-medium text-gray-900 dark:text-white">
          Connection Settings
        </span>
        <svg
          className={`w-5 h-5 text-gray-500 transition-transform ${isOpen ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isOpen && (
        <div className="px-4 pb-4 space-y-4">
          <div>
            <label htmlFor="pi-url" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Raspberry Pi URL
            </label>
            <input
              type="url"
              id="pi-url"
              value={localUrl}
              onChange={(e) => setLocalUrl(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
              placeholder="http://raspberrypi.local:3000/"
            />
          </div>

          <div>
            <label htmlFor="check-interval" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Check Interval (seconds)
            </label>
            <select
              id="check-interval"
              value={localInterval / 1000}
              onChange={(e) => setLocalInterval(Number(e.target.value) * 1000)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
            >
              <option value={1}>1 second</option>
              <option value={3}>3 seconds</option>
              <option value={5}>5 seconds</option>
              <option value={10}>10 seconds</option>
              <option value={30}>30 seconds</option>
              <option value={60}>1 minute</option>
            </select>
          </div>

          <div className="flex space-x-3 pt-2">
            <button
              onClick={handleSave}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
            >
              Save Settings
            </button>
            <button
              onClick={handleReset}
              className="px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              Reset
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
