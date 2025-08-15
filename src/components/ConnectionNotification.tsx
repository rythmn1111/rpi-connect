'use client';

import { useEffect, useState } from 'react';
import { playNotificationSound } from '../utils/audioUtils';

interface ConnectionNotificationProps {
  isConnected: boolean | null;
  previousConnection: boolean | null;
  piUrl: string;
}

export default function ConnectionNotification({
  isConnected,
  previousConnection,
  piUrl
}: ConnectionNotificationProps) {
  const [showNotification, setShowNotification] = useState(false);
  const [notificationType, setNotificationType] = useState<'connected' | 'disconnected' | null>(null);

  useEffect(() => {
    // Only show notification when connection status actually changes
    if (previousConnection !== null && isConnected !== previousConnection) {
      const notificationType = isConnected ? 'connected' : 'disconnected';
      setNotificationType(notificationType);
      setShowNotification(true);
      
      // Play notification sound
      playNotificationSound(notificationType);
      
      // Auto-hide notification after 5 seconds
      const timer = setTimeout(() => {
        setShowNotification(false);
      }, 5000);

      return () => clearTimeout(timer);
    }
  }, [isConnected, previousConnection]);

  if (!showNotification || !notificationType) return null;

  const isConnectedNotification = notificationType === 'connected';

  return (
    <div className="fixed top-4 right-4 z-50 max-w-sm">
      <div className={`rounded-lg shadow-lg p-4 border-l-4 ${
        isConnectedNotification
          ? 'bg-green-50 border-green-400 dark:bg-green-900/20 dark:border-green-500'
          : 'bg-red-50 border-red-400 dark:bg-red-900/20 dark:border-red-500'
      }`}>
        <div className="flex items-start">
          <div className="flex-shrink-0">
            {isConnectedNotification ? (
              <svg className="w-5 h-5 text-green-400" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
            ) : (
              <svg className="w-5 h-5 text-red-400" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            )}
          </div>
          <div className="ml-3 flex-1">
            <p className={`text-sm font-medium ${
              isConnectedNotification
                ? 'text-green-800 dark:text-green-200'
                : 'text-red-800 dark:text-red-200'
            }`}>
              {isConnectedNotification ? 'Connected!' : 'Disconnected!'}
            </p>
            <p className={`text-sm ${
              isConnectedNotification
                ? 'text-green-700 dark:text-green-300'
                : 'text-red-700 dark:text-red-300'
            }`}>
              {isConnectedNotification 
                ? `Successfully connected to ${piUrl}`
                : `Lost connection to ${piUrl}`
              }
            </p>
          </div>
          <div className="ml-4 flex-shrink-0 flex">
            <button
              onClick={() => setShowNotification(false)}
              className={`inline-flex ${
                isConnectedNotification
                  ? 'text-green-400 hover:text-green-500'
                  : 'text-red-400 hover:text-red-500'
              } focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500`}
            >
              <span className="sr-only">Close</span>
              <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
