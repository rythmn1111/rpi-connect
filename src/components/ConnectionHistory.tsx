'use client';

import { useState, useEffect } from 'react';

interface ConnectionEvent {
  timestamp: Date;
  status: 'connected' | 'disconnected';
  duration?: number; // in milliseconds
}

interface ConnectionHistoryProps {
  isConnected: boolean | null;
  isOpen: boolean;
  onToggle: () => void;
}

export default function ConnectionHistory({
  isConnected,
  isOpen,
  onToggle
}: ConnectionHistoryProps) {
  const [events, setEvents] = useState<ConnectionEvent[]>([]);
  const [stats, setStats] = useState({
    totalUptime: 0,
    totalDowntime: 0,
    currentStreak: 0,
    longestUptime: 0,
    longestDowntime: 0
  });

  useEffect(() => {
    // Load events from localStorage
    const savedEvents = localStorage.getItem('rpi-connection-events');
    if (savedEvents) {
      try {
        const parsedEvents = JSON.parse(savedEvents).map((event: any) => ({
          ...event,
          timestamp: new Date(event.timestamp)
        }));
        setEvents(parsedEvents);
      } catch (error) {
        console.error('Failed to parse saved events:', error);
      }
    }
  }, []);

  useEffect(() => {
    if (isConnected !== null) {
      const newEvent: ConnectionEvent = {
        timestamp: new Date(),
        status: isConnected ? 'connected' : 'disconnected'
      };

      setEvents(prevEvents => {
        const updatedEvents = [...prevEvents, newEvent];
        
        // Keep only last 100 events
        const trimmedEvents = updatedEvents.slice(-100);
        
        // Save to localStorage
        localStorage.setItem('rpi-connection-events', JSON.stringify(trimmedEvents));
        
        return trimmedEvents;
      });
    }
  }, [isConnected]);

  useEffect(() => {
    if (events.length > 1) {
      let totalUptime = 0;
      let totalDowntime = 0;
      let currentStreak = 0;
      let longestUptime = 0;
      let longestDowntime = 0;

      for (let i = 1; i < events.length; i++) {
        const prevEvent = events[i - 1];
        const currentEvent = events[i];
        const duration = currentEvent.timestamp.getTime() - prevEvent.timestamp.getTime();

        if (prevEvent.status === 'connected') {
          totalUptime += duration;
          longestUptime = Math.max(longestUptime, duration);
        } else {
          totalDowntime += duration;
          longestDowntime = Math.max(longestDowntime, duration);
        }
      }

      // Calculate current streak
      if (events.length > 0) {
        const lastEvent = events[events.length - 1];
        if (lastEvent.status === 'connected') {
          currentStreak = Date.now() - lastEvent.timestamp.getTime();
        }
      }

      setStats({
        totalUptime,
        totalDowntime,
        currentStreak,
        longestUptime,
        longestDowntime
      });
    }
  }, [events]);

  const formatDuration = (ms: number) => {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 0) return `${days}d ${hours % 24}h`;
    if (hours > 0) return `${hours}h ${minutes % 60}m`;
    if (minutes > 0) return `${minutes}m ${seconds % 60}s`;
    return `${seconds}s`;
  };

  const clearHistory = () => {
    setEvents([]);
    localStorage.removeItem('rpi-connection-events');
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md">
      <button
        onClick={onToggle}
        className="w-full px-4 py-3 text-left flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors rounded-lg"
      >
        <span className="font-medium text-gray-900 dark:text-white">
          Connection History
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
          {/* Statistics */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-green-50 dark:bg-green-900/20 p-3 rounded-lg">
              <div className="text-sm text-green-600 dark:text-green-400">Total Uptime</div>
              <div className="text-lg font-semibold text-green-800 dark:text-green-200">
                {formatDuration(stats.totalUptime)}
              </div>
            </div>
            <div className="bg-red-50 dark:bg-red-900/20 p-3 rounded-lg">
              <div className="text-sm text-red-600 dark:text-red-400">Total Downtime</div>
              <div className="text-lg font-semibold text-red-800 dark:text-red-200">
                {formatDuration(stats.totalDowntime)}
              </div>
            </div>
            <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg">
              <div className="text-sm text-blue-600 dark:text-blue-400">Longest Uptime</div>
              <div className="text-lg font-semibold text-blue-800 dark:text-blue-200">
                {formatDuration(stats.longestUptime)}
              </div>
            </div>
            <div className="bg-orange-50 dark:bg-orange-900/20 p-3 rounded-lg">
              <div className="text-sm text-orange-600 dark:text-orange-400">Longest Downtime</div>
              <div className="text-lg font-semibold text-orange-800 dark:text-orange-200">
                {formatDuration(stats.longestDowntime)}
              </div>
            </div>
          </div>

          {/* Recent Events */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-gray-900 dark:text-white">Recent Events</h3>
              <button
                onClick={clearHistory}
                className="text-xs text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300"
              >
                Clear History
              </button>
            </div>
            <div className="max-h-48 overflow-y-auto space-y-2">
              {events.slice(-10).reverse().map((event, index) => (
                <div
                  key={index}
                  className={`flex items-center justify-between p-2 rounded text-sm ${
                    event.status === 'connected'
                      ? 'bg-green-50 dark:bg-green-900/20 text-green-800 dark:text-green-200'
                      : 'bg-red-50 dark:bg-red-900/20 text-red-800 dark:text-red-200'
                  }`}
                >
                  <span className="capitalize">{event.status}</span>
                  <span className="text-xs opacity-75">
                    {event.timestamp.toLocaleTimeString()}
                  </span>
                </div>
              ))}
              {events.length === 0 && (
                <div className="text-center text-gray-500 dark:text-gray-400 py-4">
                  No connection events recorded yet
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
