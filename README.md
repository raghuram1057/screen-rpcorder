# MERN Screen Recorder

A full-stack web application for recording screen content with audio, built with React frontend and Node.js backend.

## Features

### Frontend (React)
- 🎥 Record browser tab with microphone audio
- ⏱️ Live recording timer with 3-minute maximum
- 🎬 Video preview player with controls
- 💾 Download recordings as .webm files
- 📤 Upload recordings to backend with progress indicator
- 📋 View and manage uploaded recordings
- 📱 Responsive design for all devices

### Backend (Node.js/Express)
- 🚀 RESTful API for file operations
- 📁 File handling with Multer
- 🗄️ SQLite database for metadata storage
- 🎵 Video streaming with range support
- 🔒 File validation and error handling

### Database (SQLite)
- 📊 Recording metadata storage
- 🆔 Auto-incrementing IDs
- 📅 Timestamp tracking
- 💽 File size monitoring

## Project Structure

```
/
├── src/
│   ├── components/
│   │   └── ScreenRecorder.jsx    # Main recording component
│   ├── App.jsx                   # Root component
│   └── ...
├── backend/
│   ├── server.js                 # Express server
│   ├── uploads/                  # Video storage directory
│   ├── database.db              # SQLite database
│   └── package.json
└── README.md
```

## Setup Instructions

### Prerequisites
- Node.js (v16 or higher)
- Modern web browser with MediaRecorder API support
- Microphone and screen sharing permissions

### Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the server:
   ```bash
   npm start
   ```
   Server will run on http://localhost:5000
   server will run om "https://screen-recorder-backend-n8qd.onrender.com"

### Frontend Setup
1. In the project root, install dependencies:
   ```bash
   npm install
   ```

2. Start the development server:
   ```bash
   npm run dev
   ```
   Frontend will run on http://localhost:5173

## API Endpoints

### POST /api/recordings
Upload a new video recording
- **Body**: multipart/form-data with `video` field
- **Response**: 201 with recording metadata
- **Max file size**: 500MB

### GET /api/recordings
Get list of all recordings
- **Response**: 200 with array of recording objects

### GET /api/recordings/:id
Stream specific recording by ID
- **Response**: 206/200 with video stream
- **Supports**: Range requests for video seeking

### GET /api/health
Health check endpoint
- **Response**: Server status and uptime

## Database Schema

### recordings table
| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER | Primary Key (Auto Increment) |
| filename | TEXT | Original filename |
| filepath | TEXT | Server file path |
| filesize | INTEGER | File size in bytes |
| createdAt | TIMESTAMP | Upload timestamp |

## Browser Permissions

The application requires:
- 🎥 **Screen Capture**: For recording browser tabs
- 🎤 **Microphone**: For audio recording
- 💾 **File System**: For downloading recordings

## Technologies Used

- **Frontend**: React 18, Tailwind CSS, Lucide Icons
- **Backend**: Express.js, Multer, CORS
- **Database**: SQLite3
- **APIs**: MediaRecorder, getUserMedia, getDisplayMedia

## Features in Detail

### Recording Controls
- Start/stop recording with visual feedback
- Real-time timer with progress bar
- Automatic stop at 3-minute limit
- Recording state indicators

### Video Management
- Instant preview after recording
- Download with custom filename
- Upload with progress tracking
- Streaming playback of stored videos

### User Experience
- Modern glass-morphism design
- Smooth animations and transitions
- Responsive layout for all devices
- Error handling and user feedback

## Development

### Running in Development Mode
```bash
# Backend (in backend/ directory)
npm run dev  # Uses nodemon for auto-restart

# Frontend (in project root)
npm run dev  # Uses Vite for hot reload
```

### File Storage
- Videos stored in `backend/uploads/`
- Automatic directory creation
- Unique filename generation
- File cleanup on failed uploads

## Security Considerations

- File type validation (video only)
- File size limits (500MB max)
- Path traversal protection
- CORS configuration
- Input sanitization

## Browser Compatibility

- ✅ Chrome 70+
- ✅ Firefox 65+
- ✅ Safari 14+
- ✅ Edge 79+

## License

MIT License - see LICENSE file for details