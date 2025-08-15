# Raspberry Pi Connection Monitor

A real-time web application that monitors the connection status of your Raspberry Pi and displays its hosted content when connected.

## Features

- 🔄 **Real-time Monitoring**: Continuously checks connection to your Raspberry Pi
- 📊 **Connection Status**: Visual indicators for connected/disconnected states
- 🔔 **Notifications**: Audio and visual alerts when connection status changes
- 📈 **Connection History**: Track uptime, downtime, and connection statistics
- ⚙️ **Configurable Settings**: Customize Pi URL and check intervals
- 🌙 **Dark Mode Support**: Automatic dark/light theme switching
- 📱 **Responsive Design**: Works on desktop and mobile devices

## Quick Start

1. **Install Dependencies**
   ```bash
   bun install
   ```

2. **Start Development Server**
   ```bash
   bun run dev
   ```

3. **Open in Browser**
   Navigate to `http://localhost:3000`

## Configuration

### Default Settings
- **Pi URL**: `http://raspberrypi.local:3000/`
- **Check Interval**: 5 seconds

### Customizing Settings
1. Click the "Settings" button in the app
2. Modify the Raspberry Pi URL if needed
3. Adjust the check interval (1 second to 1 minute)
4. Click "Save Settings"

## How It Works

### Connection Monitoring
The app periodically sends HTTP requests to your Raspberry Pi's URL to check if it's reachable. When connected, it displays your Pi's content in an iframe.

### Auto-Detection
- Automatically detects when your Pi goes offline
- Automatically reconnects when your Pi comes back online
- Shows real-time status with visual indicators

### Notifications
- **Visual**: Toast notifications appear when connection status changes
- **Audio**: Different tones for connection/disconnection events
- **Auto-dismiss**: Notifications disappear after 5 seconds

### History Tracking
- Records all connection events
- Calculates uptime/downtime statistics
- Shows longest connection streaks
- Stores data locally in your browser

## Troubleshooting

### Common Issues

1. **Can't Connect to Pi**
   - Ensure both devices are on the same network
   - Verify the Pi's web server is running on port 3000
   - Check if the Pi URL is correct in settings
   - Try accessing the Pi URL directly in your browser

2. **CORS Errors**
   - Your Pi's web server needs to allow cross-origin requests
   - Add appropriate CORS headers to your Pi's server

3. **Network Issues**
   - Check your network firewall settings
   - Ensure the Pi has a stable network connection
   - Try using the Pi's IP address instead of hostname

### Pi Server Requirements

Your Raspberry Pi should be running a web server that:
- Serves content on port 3000 (or your configured port)
- Allows cross-origin requests (CORS)
- Returns proper HTTP status codes

## Development

### Project Structure
```
src/
├── components/
│   ├── RPiConnectionMonitor.tsx    # Main monitoring component
│   ├── ConnectionSettings.tsx      # Settings panel
│   ├── ConnectionNotification.tsx  # Notification system
│   └── ConnectionHistory.tsx       # History and statistics
├── utils/
│   └── audioUtils.ts              # Audio notification utilities
└── pages/
    └── index.tsx                  # Main app page
```

### Technologies Used
- **Next.js 15** - React framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Web Audio API** - Sound notifications
- **Local Storage** - Data persistence

### Building for Production
```bash
bun run build
bun run start
```

## License

MIT License - feel free to use and modify as needed!
