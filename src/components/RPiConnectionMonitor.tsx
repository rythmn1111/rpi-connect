'use client';

import { useState, useEffect, useRef } from 'react';
import ConnectionSettings from './ConnectionSettings';
import ConnectionNotification from './ConnectionNotification';
import ConnectionHistory from './ConnectionHistory';

interface RPiConnectionMonitorProps {
  piUrl?: string;
  checkInterval?: number;
}

export default function RPiConnectionMonitor({ 
  piUrl: initialPiUrl = 'http://raspberrypi.local:3000/', 
  checkInterval: initialCheckInterval = 5000 
}: RPiConnectionMonitorProps) {
  const [piUrl, setPiUrl] = useState(initialPiUrl);
  const [checkInterval, setCheckInterval] = useState(initialCheckInterval);
  const [isConnected, setIsConnected] = useState<boolean | null>(null);
  const [piContent, setPiContent] = useState<string>('');
  const [lastCheck, setLastCheck] = useState<Date | null>(null);
  const [error, setError] = useState<string>('');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [previousConnection, setPreviousConnection] = useState<boolean | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const checkConnection = async () => {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3000); // 3 second timeout
      
      // Use proxy to avoid CORS issues
      const proxyUrl = `/api/proxy?url=${encodeURIComponent(piUrl)}`;
      
      const response = await fetch(proxyUrl, {
        method: 'GET',
        signal: controller.signal,
      });
      
      clearTimeout(timeoutId);
      
      if (response.ok) {
        const content = await response.text();
        setPiContent(content);
        setPreviousConnection(isConnected);
        setIsConnected(true);
        setError('');
      } else {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
    } catch (err) {
      setPreviousConnection(isConnected);
      setIsConnected(false);
      setPiContent('');
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Unknown error occurred');
      }
    } finally {
      setLastCheck(new Date());
    }
  };

  useEffect(() => {
    // Initial check
    checkConnection();

    // Set up interval for periodic checks
    intervalRef.current = setInterval(checkConnection, checkInterval);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [piUrl, checkInterval]);

  const handleManualRefresh = () => {
    checkConnection();
  };

  const handleSettingsChange = (newUrl: string, newInterval: number) => {
    setPiUrl(newUrl);
    setCheckInterval(newInterval);
    // Reset connection state when settings change
    setIsConnected(null);
    setError('');
    setPiContent('');
  };

  const getStatusColor = () => {
    if (isConnected === null) return 'bg-gray-500';
    return isConnected ? 'bg-green-500' : 'bg-red-500';
  };

  const getStatusText = () => {
    if (isConnected === null) return 'Checking...';
    return isConnected ? 'Connected' : 'Disconnected';
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
      <ConnectionNotification
        isConnected={isConnected}
        previousConnection={previousConnection}
        piUrl={piUrl}
      />
      {/* Header with status */}
      <div className="max-w-6xl mx-auto mb-6">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <div className={`w-3 h-3 rounded-full ${getStatusColor()} animate-pulse`}></div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                Raspberry Pi Monitor
              </h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                isConnected 
                  ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' 
                  : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
              }`}>
                {getStatusText()}
              </span>
              <button
                onClick={handleManualRefresh}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Refresh
              </button>
              <button
                onClick={() => setSettingsOpen(!settingsOpen)}
                className="px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                Settings
              </button>
              <button
                onClick={() => setHistoryOpen(!historyOpen)}
                className="px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                History
              </button>
            </div>
          </div>
          
          <div className="text-sm text-gray-600 dark:text-gray-400">
            <p>Monitoring: <code className="bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">{piUrl}</code></p>
            {lastCheck && (
              <p>Last checked: {lastCheck.toLocaleTimeString()}</p>
            )}
            {error && (
              <p className="text-red-600 dark:text-red-400 mt-2">
                Error: {error}
              </p>
            )}
          </div>
        </div>
        
        {/* Settings and History Panels */}
        {(settingsOpen || historyOpen) && (
          <div className="mt-4 space-y-4">
            {settingsOpen && (
              <ConnectionSettings
                piUrl={piUrl}
                checkInterval={checkInterval}
                onSettingsChange={handleSettingsChange}
                isOpen={settingsOpen}
                onToggle={() => setSettingsOpen(!settingsOpen)}
              />
            )}
            {historyOpen && (
              <ConnectionHistory
                isConnected={isConnected}
                isOpen={historyOpen}
                onToggle={() => setHistoryOpen(!historyOpen)}
              />
            )}
          </div>
        )}
      </div>

      {/* Content Area */}
      <div className="max-w-6xl mx-auto">
        {isConnected ? (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden">
            <div className="bg-gray-100 dark:bg-gray-700 px-4 py-2 border-b border-gray-200 dark:border-gray-600">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Pi Content
              </h2>
            </div>
                         <div className="h-[600px] relative">
               <iframe
                 ref={iframeRef}
                 src={`/api/proxy?url=${encodeURIComponent(piUrl)}`}
                 className="w-full h-full border-0"
                 title="Raspberry Pi Content"
                 sandbox="allow-same-origin allow-scripts allow-forms allow-popups"
               />
             </div>
          </div>
        ) : (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-12 text-center">
            <div className="mb-6">
              <div className="w-16 h-16 bg-red-100 dark:bg-red-900 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                Raspberry Pi Disconnected
              </h2>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                Unable to reach your Raspberry Pi at {piUrl}
              </p>
            </div>
            
            <div className="space-y-4">
              <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
                <h3 className="font-semibold text-yellow-800 dark:text-yellow-200 mb-2">
                  Troubleshooting Tips:
                </h3>
                <ul className="text-sm text-yellow-700 dark:text-yellow-300 space-y-1 text-left">
                  <li>• Check if your Raspberry Pi is powered on</li>
                  <li>• Verify both devices are on the same network</li>
                  <li>• Ensure the Pi's web server is running on port 3000</li>
                  <li>• Try accessing {piUrl} directly in your browser</li>
                  <li>• Check your network firewall settings</li>
                </ul>
              </div>
              
              <button
                onClick={handleManualRefresh}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
              >
                Try Again
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
