// Audio utility for connection notifications
export const playNotificationSound = (type: 'connected' | 'disconnected') => {
  try {
    // Create audio context for generating tones
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    // Different frequencies for different states
    const frequency = type === 'connected' ? 800 : 400; // Higher pitch for connection, lower for disconnection
    
    oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime);
    oscillator.type = 'sine';
    
    // Fade in and out
    gainNode.gain.setValueAtTime(0, audioContext.currentTime);
    gainNode.gain.linearRampToValueAtTime(0.3, audioContext.currentTime + 0.1);
    gainNode.gain.linearRampToValueAtTime(0, audioContext.currentTime + 0.3);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.3);
    
    // Clean up
    setTimeout(() => {
      audioContext.close();
    }, 1000);
  } catch (error) {
    console.log('Audio notification failed:', error);
  }
};

// Check if audio is supported
export const isAudioSupported = () => {
  return typeof window !== 'undefined' && 
         (window.AudioContext || (window as any).webkitAudioContext);
};
