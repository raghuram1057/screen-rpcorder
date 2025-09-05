import React, { useState, useRef, useEffect } from 'react';
import { Play, Square, Download, Upload, Clock, Mic } from 'lucide-react';

const ScreenRecorder = () => {
  const [isRecording, setIsRecording] = useState(false);
  const [recordedBlob, setRecordedBlob] = useState(null);
  const [recordingTime, setRecordingTime] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [recordings, setRecordings] = useState([]);

  const mediaRecorderRef = useRef(null);
  const streamRef = useRef(null);
  const videoRef = useRef(null);
  const timerRef = useRef(null);
  const chunksRef = useRef([]);

  const MAX_RECORDING_TIME = 180; // 3 minutes in seconds

  useEffect(() => {
    fetchRecordings();
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  useEffect(() => {
    if (isRecording) {
      timerRef.current = setInterval(() => {
        setRecordingTime(prev => {
          if (prev >= MAX_RECORDING_TIME - 1) {
            stopRecording();
            return MAX_RECORDING_TIME;
          }
          return prev + 1;
        });
      }, 1000);
    } else {
      clearInterval(timerRef.current);
    }

    return () => clearInterval(timerRef.current);
  }, [isRecording]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const startRecording = async () => {
    try {
      const displayStream = await navigator.mediaDevices.getDisplayMedia({
        video: { mediaSource: 'screen' },
        audio: false
      });

      const audioStream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: false
      });

      const combinedStream = new MediaStream([
        ...displayStream.getVideoTracks(),
        ...audioStream.getAudioTracks()
      ]);

      streamRef.current = combinedStream;
      chunksRef.current = [];

      const mediaRecorder = new MediaRecorder(combinedStream, {
        mimeType: 'video/webm;codecs=vp9'
      });

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'video/webm' });
        setRecordedBlob(blob);
        
        if (videoRef.current) {
          videoRef.current.src = URL.createObjectURL(blob);
        }

        combinedStream.getTracks().forEach(track => track.stop());
      };

      mediaRecorderRef.current = mediaRecorder;
      mediaRecorder.start();
      setIsRecording(true);
      setRecordingTime(0);

    } catch (error) {
      console.error('Error starting recording:', error);
      alert('Error starting recording. Please ensure you have granted the necessary permissions.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const downloadRecording = () => {
    if (recordedBlob) {
      const url = URL.createObjectURL(recordedBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `screen-recording-${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.webm`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  };

  const uploadRecording = async () => {
    if (!recordedBlob) return;

    const formData = new FormData();
    const filename = `screen-recording-${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.webm`;
    formData.append('video', recordedBlob, filename);

    setIsUploading(true);
    setUploadProgress(0);

    try {
      const xhr = new XMLHttpRequest();
      
      xhr.upload.addEventListener('progress', (e) => {
        if (e.lengthComputable) {
          const progress = Math.round((e.loaded / e.total) * 100);
          setUploadProgress(progress);
        }
      });

      xhr.onload = () => {
        if (xhr.status === 201) {
          alert('Recording uploaded successfully!');
          fetchRecordings();
          setRecordedBlob(null);
          setRecordingTime(0);
          if (videoRef.current) {
            videoRef.current.src = '';
          }
        } else {
          throw new Error('Upload failed');
        }
        setIsUploading(false);
        setUploadProgress(0);
      };

      xhr.onerror = () => {
        console.error('Upload error');
        alert('Upload failed. Please try again.');
        setIsUploading(false);
        setUploadProgress(0);
      };

      xhr.open('POST', 'https://screen-recorder-backend-n8qd.onrender.com/api/recordings');
      xhr.send(formData);

    } catch (error) {
      console.error('Error uploading recording:', error);
      alert('Upload failed. Please try again.');
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  const fetchRecordings = async () => {
    try {
      const response = await fetch('https://screen-recorder-backend-n8qd.onrender.com/api/recordings');
      const data = await response.json();
      setRecordings(data);
      console.log(data)
    } catch (error) {
      console.error('Error fetching recordings:', error);
    }
  };

  const playRecording = (id) => {
    if (videoRef.current) {
      videoRef.current.src = `https://screen-recorder-backend-n8qd.onrender.com/api/recordings/${id}`;
      videoRef.current.play();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-gray-200/50 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
              <Play className="w-6 h-6 text-white" />
            </div>
            Screen Recorder
          </h1>
          <p className="text-gray-600 mt-2">Record your screen with audio and manage your recordings</p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recording Controls */}
          <div className="space-y-6">
            <div className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-xl border border-gray-200/50 p-8">
              <h2 className="text-2xl font-semibold text-gray-800 mb-6 flex items-center gap-2">
                <Mic className="w-6 h-6 text-blue-500" />
                Recording Controls
              </h2>

              {/* Timer Display */}
              <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl p-6 mb-6 text-white">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Clock className="w-5 h-5" />
                    <span className="text-sm font-medium">Recording Time</span>
                  </div>
                  <div className="text-2xl font-mono font-bold">
                    {formatTime(recordingTime)}
                  </div>
                </div>
                <div className="mt-4 bg-white/20 rounded-full h-2 overflow-hidden">
                  <div 
                    className="bg-white h-full transition-all duration-300 ease-out"
                    style={{ width: `${(recordingTime / MAX_RECORDING_TIME) * 100}%` }}
                  />
                </div>
                <div className="text-xs text-white/80 mt-2">
                  Maximum: {formatTime(MAX_RECORDING_TIME)}
                </div>
              </div>

              {/* Control Buttons */}
              <div className="flex gap-4 mb-6">
                {!isRecording ? (
                  <button
                    onClick={startRecording}
                    className="flex-1 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white px-6 py-3 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                  >
                    <Play className="w-5 h-5" />
                    Start Recording
                  </button>
                ) : (
                  <button
                    onClick={stopRecording}
                    className="flex-1 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white px-6 py-3 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all duration-200 shadow-lg hover:shadow-xl animate-pulse"
                  >
                    <Square className="w-5 h-5" />
                    Stop Recording
                  </button>
                )}
              </div>

              {/* Download and Upload Buttons */}
              {recordedBlob && (
                <div className="flex gap-3">
                  <button
                    onClick={downloadRecording}
                    className="flex-1 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white px-4 py-2.5 rounded-lg font-medium flex items-center justify-center gap-2 transition-all duration-200"
                  >
                    <Download className="w-4 h-4" />
                    Download
                  </button>
                  <button
                    onClick={uploadRecording}
                    disabled={isUploading}
                    className="flex-1 bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 disabled:from-gray-400 disabled:to-gray-500 text-white px-4 py-2.5 rounded-lg font-medium flex items-center justify-center gap-2 transition-all duration-200"
                  >
                    <Upload className="w-4 h-4" />
                    {isUploading ? `${uploadProgress}%` : 'Upload'}
                  </button>
                </div>
              )}

              {/* Upload Progress */}
              {isUploading && (
                <div className="mt-4">
                  <div className="bg-gray-200 rounded-full h-2 overflow-hidden">
                    <div 
                      className="bg-gradient-to-r from-purple-500 to-purple-600 h-full transition-all duration-300"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                  <p className="text-sm text-gray-600 mt-1">Uploading... {uploadProgress}%</p>
                </div>
              )}
            </div>
          </div>

          {/* Video Preview */}
          <div className="space-y-6">
            <div className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-xl border border-gray-200/50 p-8">
              <h2 className="text-2xl font-semibold text-gray-800 mb-6">Preview</h2>
              <div className="bg-gray-900 rounded-xl overflow-hidden shadow-inner">
                <video
                  ref={videoRef}
                  controls
                  className="w-full aspect-video object-contain"
                  style={{ backgroundColor: '#000' }}
                >
                  Your browser does not support the video tag.
                </video>
              </div>
              {!recordedBlob && (
                <p className="text-gray-500 text-center mt-4">
                  No recording available. Start recording to see preview.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Recordings List */}
        <div className="mt-8">
          <div className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-xl border border-gray-200/50 p-8">
            <h2 className="text-2xl font-semibold text-gray-800 mb-6">Your Recordings</h2>
            {recordings.length === 0 ? (
              <p className="text-gray-500 text-center py-8">No recordings yet. Upload your first recording!</p>
            ) : (
              <div className="grid gap-4">
                {recordings.map((recording) => (
                  <div key={recording.id} className="bg-white/80 rounded-xl p-4 shadow-sm border border-gray-200/50 hover:shadow-md transition-all duration-200">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-800">{recording.filename}</h3>
                        <div className="text-sm text-gray-600 mt-1">
                          <span>Size: {(recording.filesize / (1024 * 1024)).toFixed(2)} MB</span>
                          <span className="mx-2">•</span>
                          <span>Created: {new Date(recording.createdAt).toLocaleString()}</span>
                        </div>
                      </div>
                      <button
                        onClick={() => playRecording(recording.id)}
                        className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white px-4 py-2 rounded-lg font-medium flex items-center gap-2 transition-all duration-200"
                      >
                        <Play className="w-4 h-4" />
                        Play
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ScreenRecorder;