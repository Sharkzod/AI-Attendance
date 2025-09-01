'use client'

import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Camera, Users, Clock, BarChart3, UserPlus, Trash2, Eye, Calendar, CheckCircle, XCircle, AlertCircle, Info, Smartphone, Monitor, Tablet } from 'lucide-react';

// Type definitions
interface User {
  _id: string;
  name: string;
  mat_no: string;
  level: string;
  created_at: string;
}

interface AttendanceRecord {
  _id: string;
  name: string;
  mat_no: string;
  level: string;
  timestamp: string;
}

interface SummaryData {
  summary: {
    total_registered: number;
    total_present: number;
    total_absent: number;
    attendance_rate: number;
  };
  ai_analysis?: string;
}

interface RegistrationForm {
  name: string;
  mat_no: string;
  level: string;
}

interface StatCardProps {
  icon: React.ElementType;
  title: string;
  value: string | number;
  subtitle?: string;
  color?: 'blue' | 'green' | 'orange' | 'red';
}

interface CameraInstructionsProps {
  mode?: 'attendance' | 'register';
}

const AttendanceSystem: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('attendance');
  const [users, setUsers] = useState<User[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [summary, setSummary] = useState<SummaryData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [message, setMessage] = useState<string>('');
  const [showCamera, setShowCamera] = useState<boolean>(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [cameraMode, setCameraMode] = useState<'attendance' | 'register'>('attendance');
  const [cameraReady, setCameraReady] = useState<boolean>(false);
  const [isMobile, setIsMobile] = useState<boolean>(false);
  
  // Registration form state
  const [registrationForm, setRegistrationForm] = useState<RegistrationForm>({
    name: '',
    mat_no: '',
    level: ''
  });

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const API_BASE = 'http://localhost:8000';

  // Check if device is mobile
  useEffect(() => {
    const checkIsMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    checkIsMobile();
    window.addEventListener('resize', checkIsMobile);
    
    return () => {
      window.removeEventListener('resize', checkIsMobile);
    };
  }, []);

  // Fetch data functions
  const fetchUsers = async (): Promise<void> => {
    try {
      const response = await fetch(`${API_BASE}/users`);
      const data: User[] = await response.json();
      setUsers(data);
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const fetchAttendance = async (): Promise<void> => {
    try {
      const response = await fetch(`${API_BASE}/attendance`);
      const data: AttendanceRecord[] = await response.json();
      setAttendance(data);
    } catch (error) {
      console.error('Error fetching attendance:', error);
    }
  };

  const fetchSummary = async (): Promise<void> => {
    try {
      const response = await fetch(`${API_BASE}/attendance-summary`);
      const data: SummaryData = await response.json();
      setSummary(data);
    } catch (error) {
      console.error('Error fetching summary:', error);
    }
  };

  useEffect(() => {
    fetchUsers();
    fetchAttendance();
    fetchSummary();
  }, []);

  // Camera functions
  const startCamera = useCallback(async (mode: 'attendance' | 'register' = 'attendance'): Promise<void> => {
    setCameraMode(mode);
    setShowCamera(true);
    setCapturedImage(null);
    setCameraReady(false);
    
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { 
          width: { ideal: 640 }, 
          height: { ideal: 480 },
          facingMode: 'user'
        }
      });
      
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        
        // Multiple event handlers to ensure camera is ready
        const handleVideoReady = (): void => {
          // Add a small delay to ensure video is fully rendered
          setTimeout(() => {
            setCameraReady(true);
          }, 500);
        };

        videoRef.current.onloadedmetadata = handleVideoReady;
        videoRef.current.oncanplay = handleVideoReady;
        
        // Also set ready state after play starts
        videoRef.current.play().then(() => {
          setTimeout(() => {
            setCameraReady(true);
          }, 1000);
        }).catch(console.error);
      }
    } catch (error) {
      setMessage('Error accessing camera: ' + (error as Error).message);
      setShowCamera(false);
    }
  }, []);

  const stopCamera = useCallback((): void => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setShowCamera(false);
    setCapturedImage(null);
    setCameraReady(false);
  }, []);

  const captureImage = useCallback((): void => {
    console.log('Capture clicked - checking elements...');
    console.log('Video ref:', videoRef.current);
    console.log('Canvas ref:', canvasRef.current);
    
    if (!videoRef.current || !canvasRef.current) {
      setMessage('❌ Camera elements not found. Please restart camera.');
      console.log('Elements missing - video:', !!videoRef.current, 'canvas:', !!canvasRef.current);
      return;
    }
    
    const video = videoRef.current;
    const canvas = canvasRef.current;
    
    console.log('Video ready state:', video.readyState);
    console.log('Video dimensions:', video.videoWidth, 'x', video.videoHeight);
    
    // Check if video is playing and has dimensions
    if (video.readyState < 2) {
      setMessage('❌ Video still loading. Please wait a moment.');
      return;
    }
    
    if (video.videoWidth === 0 || video.videoHeight === 0) {
      setMessage('❌ Video not ready. Please wait for video to load.');
      return;
    }
    
    try {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        setMessage('❌ Could not get canvas context.');
        return;
      }
      
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      
      const imageData = canvas.toDataURL('image/jpeg', 0.8);
      
      if (imageData && imageData !== 'data:,' && imageData.length > 100) {
        setCapturedImage(imageData);
        setMessage('✅ Image captured successfully!');
        console.log('Image captured successfully');
      } else {
        setMessage('❌ Failed to capture image. Please try again.');
        console.log('Invalid image data');
      }
    } catch (error) {
      setMessage('❌ Error capturing image: ' + (error as Error).message);
      console.error('Capture error:', error);
    }
  }, []);

  // API calls
  const markAttendance = async (): Promise<void> => {
    if (!capturedImage) return;
    
    setIsLoading(true);
    try {
      const formData = new FormData();
      formData.append('image', capturedImage);
      
      const response = await fetch(`${API_BASE}/mark-attendance`, {
        method: 'POST',
        body: formData
      });
      
      const result = await response.json();
      
      if (result.success) {
        setMessage(`✅ ${result.message}`);
        fetchAttendance();
        fetchSummary();
      } else {
        setMessage(`❌ ${result.message}`);
      }
      
      stopCamera();
    } catch (error) {
      setMessage('❌ Error marking attendance: ' + (error as Error).message);
    } finally {
      setIsLoading(false);
    }
  };

  const registerUser = async (): Promise<void> => {
    if (!capturedImage || !registrationForm.name || !registrationForm.mat_no || !registrationForm.level) {
      setMessage('❌ Please fill all fields and capture an image');
      return;
    }
    
    setIsLoading(true);
    try {
      // Create FormData to match backend expectations
      const formData = new FormData();
      formData.append('name', registrationForm.name);
      formData.append('mat_no', registrationForm.mat_no);
      formData.append('level', registrationForm.level);
      
      // Send the full data URL as the backend expects it
      formData.append('image', capturedImage);
      
      const response = await fetch(`${API_BASE}/register`, {
        method: 'POST',
        body: formData // Send as form data, not JSON
      });
      
      const result = await response.json();
      
      if (result.success) {
        setMessage(`✅ ${result.message}`);
        setRegistrationForm({ name: '', mat_no: '', level: '' });
        fetchUsers();
        stopCamera();
      } else {
        setMessage(`❌ Registration failed: ${result.detail || result.message || 'Unknown error'}`);
      }
    } catch (error) {
      setMessage('❌ Error registering user: ' + (error as Error).message);
    } finally {
      setIsLoading(false);
    }
  };

  const deleteUser = async (userId: string): Promise<void> => {
    if (!confirm('Are you sure you want to delete this user?')) return;
    
    try {
      const response = await fetch(`${API_BASE}/users/${userId}`, {
        method: 'DELETE'
      });
      
      const result = await response.json();
      
      if (result.success) {
        setMessage(`✅ ${result.message}`);
        fetchUsers();
        fetchAttendance();
        fetchSummary();
      } else {
        setMessage(`❌ Failed to delete user`);
      }
    } catch (error) {
      setMessage('❌ Error deleting user: ' + (error as Error).message);
    }
  };

  // Clear message after 5 seconds
  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => setMessage(''), 5000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  const StatCard: React.FC<StatCardProps> = ({ icon: Icon, title, value, subtitle, color = 'blue' }) => {
    const colors = {
      blue: 'from-blue-500 to-cyan-500',
      green: 'from-emerald-500 to-teal-500',
      orange: 'from-orange-500 to-amber-500',
      red: 'from-red-500 to-pink-500'
    };
    
    return (
      <div className={`bg-gradient-to-br ${colors[color]} p-6 rounded-xl text-white shadow-lg`}>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-white/80 text-sm font-medium">{title}</p>
            <p className="text-3xl font-bold mt-1">{value}</p>
            {subtitle && <p className="text-white/70 text-sm mt-1">{subtitle}</p>}
          </div>
          <Icon size={40} className="text-white/80" />
        </div>
      </div>
    );
  };

  // Camera Instructions Component
  const CameraInstructions: React.FC<CameraInstructionsProps> = ({ mode = 'attendance' }) => (
    <div className="bg-gray-700 rounded-lg p-4 mb-4">
      <div className="flex items-start mb-3">
        <Info size={20} className="text-blue-400 mr-2 mt-0.5 flex-shrink-0" />
        <h3 className="font-medium text-white">Capture Tips:</h3>
      </div>
      <ul className="text-sm text-gray-300 space-y-1 ml-7">
        <li>• Ensure good lighting on your face</li>
        <li>• Look directly at the camera</li>
        <li>• Remove sunglasses or hats</li>
        <li>• Make sure your face is clearly visible</li>
        {mode === 'register' && <li>• Use a neutral expression for best results</li>}
      </ul>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Header */}
      <header className="bg-gray-800 border-b border-gray-700 px-4 sm:px-6 py-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
          <div className="flex items-center space-x-3">
            <div className="bg-gradient-to-r from-blue-500 to-cyan-500 p-2 rounded-lg">
              <Camera size={24} className="text-white" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
              Face Recognition Attendance
            </h1>
          </div>
          <div className="text-xs sm:text-sm text-gray-400">
            {new Date().toLocaleDateString('en-US', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}
          </div>
        </div>
      </header>

      {/* Message Banner */}
      {message && (
        <div className={`px-4 py-2 sm:px-6 sm:py-3 ${message.includes('✅') ? 'bg-green-600' : 'bg-red-600'}`}>
          <p className="text-center font-medium text-sm sm:text-base">{message}</p>
        </div>
      )}

      {/* Navigation */}
      <nav className="bg-gray-800 px-4 sm:px-6 py-3 border-b border-gray-700 overflow-x-auto">
        <div className="flex space-x-1 min-w-max">
          {[
            { id: 'attendance', label: 'Mark Attendance', icon: Clock },
            { id: 'register', label: 'Register User', icon: UserPlus },
            { id: 'users', label: 'Users', icon: Users },
            { id: 'reports', label: 'Reports', icon: BarChart3 }
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 px-4 py-2 sm:px-6 sm:py-3 rounded-lg font-medium transition-all ${
                  activeTab === tab.id
                    ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-lg'
                    : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                }`}
              >
                <Icon size={18} />
                <span className="text-sm sm:text-base">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Main Content */}
      <main className="p-4 sm:p-6">
        {/* Mark Attendance Tab */}
        {activeTab === 'attendance' && (
          <div className="max-w-4xl mx-auto">
            <div className="bg-gray-800 rounded-xl p-4 sm:p-6 md:p-8 shadow-xl">
              <h2 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6 text-center">Mark Your Attendance</h2>
              
              {!showCamera ? (
                <div className="text-center">
                  <div className="bg-gray-700 rounded-xl p-6 sm:p-8 md:p-12 mb-6">
                    <Camera size={60} className="mx-auto text-gray-400 mb-4" />
                    <p className="text-gray-300 mb-4 sm:mb-6">Position yourself in front of the camera to mark attendance</p>
                    <button
                      onClick={() => startCamera('attendance')}
                      disabled={isLoading}
                      className="bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 px-6 py-3 rounded-lg font-medium transition-all shadow-lg disabled:opacity-50 text-sm sm:text-base"
                    >
                      {isLoading ? 'Processing...' : 'Start Camera'}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4 sm:space-y-6">
                  <CameraInstructions mode="attendance" />
                  
                  <div className="relative bg-black rounded-lg overflow-hidden">
                    {!capturedImage ? (
                      <>
                        <video
                          ref={videoRef}
                          autoPlay
                          playsInline
                          muted
                          className="w-full h-48 sm:h-64 md:h-96 object-cover"
                        />
                        {!cameraReady && (
                          <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50">
                            <p className="text-white">Initializing camera...</p>
                          </div>
                        )}
                      </>
                    ) : (
                      <img
                        src={capturedImage}
                        alt="Captured"
                        className="w-full h-48 sm:h-64 md:h-96 object-cover"
                      />
                    )}
                  </div>
                  
                  <div className="flex flex-wrap justify-center gap-2 sm:gap-4">
                    {!capturedImage ? (
                      <>
                        <button
                          onClick={captureImage}
                          className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 px-4 py-2 sm:px-6 sm:py-3 rounded-lg font-medium transition-all shadow-lg text-sm sm:text-base"
                        >
                          Capture Photo
                        </button>
                        <button
                          onClick={stopCamera}
                          className="bg-gray-600 hover:bg-gray-700 px-4 py-2 sm:px-6 sm:py-3 rounded-lg font-medium transition-all text-sm sm:text-base"
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={markAttendance}
                          disabled={isLoading}
                          className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 px-4 py-2 sm:px-6 sm:py-3 rounded-lg font-medium transition-all shadow-lg disabled:opacity-50 text-sm sm:text-base"
                        >
                          {isLoading ? 'Marking...' : 'Mark Attendance'}
                        </button>
                        <button
                          onClick={() => setCapturedImage(null)}
                          className="bg-gray-600 hover:bg-gray-700 px-4 py-2 sm:px-6 sm:py-3 rounded-lg font-medium transition-all text-sm sm:text-base"
                        >
                          Retake
                        </button>
                        <button
                          onClick={stopCamera}
                          className="bg-red-600 hover:bg-red-700 px-4 py-2 sm:px-6 sm:py-3 rounded-lg font-medium transition-all text-sm sm:text-base"
                        >
                          Cancel
                        </button>
                      </>
                    )}
                  </div>
                </div>
              )}
              
              {/* Canvas needs to be inside the camera section */}
              {showCamera && <canvas ref={canvasRef} style={{display: 'none'}} width="640" height="480" />}
            </div>
            
            {/* Recent Attendance */}
            {attendance.length > 0 && (
              <div className="bg-gray-800 rounded-xl p-4 sm:p-6 mt-6 shadow-xl">
                <h3 className="text-lg sm:text-xl font-semibold mb-4">Today's Attendance</h3>
                <div className="space-y-3 max-h-60 overflow-y-auto">
                  {attendance.slice(0, 5).map((record) => (
                    <div key={record._id} className="flex items-center justify-between bg-gray-700 rounded-lg p-3 sm:p-4">
                      <div className="flex items-center space-x-2 sm:space-x-3">
                        <CheckCircle className="text-green-400" size={18} />
                        <div>
                          <p className="font-medium text-sm sm:text-base">{record.name}</p>
                          <p className="text-xs sm:text-sm text-gray-400">{record.mat_no} - Level {record.level}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-xs sm:text-sm text-gray-400">
                          {new Date(record.timestamp).toLocaleTimeString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Register User Tab */}
        {activeTab === 'register' && (
          <div className="max-w-4xl mx-auto">
            <div className="bg-gray-800 rounded-xl p-4 sm:p-6 md:p-8 shadow-xl">
              <h2 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6 text-center">Register New User</h2>
              
              <div className="grid md:grid-cols-2 gap-6 md:gap-8">
                {/* Registration Form */}
                <div className="space-y-4 sm:space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Full Name</label>
                    <input
                      type="text"
                      value={registrationForm.name}
                      onChange={(e) => setRegistrationForm({...registrationForm, name: e.target.value})}
                      className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Enter full name"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Matric Number</label>
                    <input
                      type="text"
                      value={registrationForm.mat_no}
                      onChange={(e) => setRegistrationForm({...registrationForm, mat_no: e.target.value})}
                      className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Enter matric number"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Level</label>
                    <select
                      value={registrationForm.level}
                      onChange={(e) => setRegistrationForm({...registrationForm, level: e.target.value})}
                      className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="">Select Level</option>
                      <option value="100">100 Level</option>
                      <option value="200">200 Level</option>
                      <option value="300">300 Level</option>
                      <option value="400">400 Level</option>
                      <option value="500">500 Level</option>
                    </select>
                  </div>
                </div>

                {/* Camera Section */}
                <div>
                  {!showCamera ? (
                    <div className="bg-gray-700 rounded-xl p-6 text-center h-full flex flex-col justify-center">
                      <Camera size={50} className="mx-auto text-gray-400 mb-4" />
                      <p className="text-gray-300 mb-4">Take a clear photo for face recognition</p>
                      <button
                        onClick={() => startCamera('register')}
                        className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 px-4 py-2 sm:px-6 sm:py-3 rounded-lg font-medium transition-all shadow-lg text-sm sm:text-base"
                      >
                        Start Camera
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <CameraInstructions mode="register" />
                      
                      <div className="relative bg-black rounded-lg overflow-hidden">
                        {!capturedImage ? (
                          <>
                            <video
                              ref={videoRef}
                              autoPlay
                              playsInline
                              muted
                              className="w-full h-48 sm:h-64 object-cover"
                            />
                            {!cameraReady && (
                              <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50">
                                <p className="text-white text-sm">Initializing camera...</p>
                              </div>
                            )}
                          </>
                        ) : (
                          <img
                            src={capturedImage}
                            alt="Captured"
                            className="w-full h-48 sm:h-64 object-cover"
                          />
                        )}
                      </div>
                      
                      <div className="flex flex-wrap justify-center gap-2">
                        {!capturedImage ? (
                          <>
                            <button
                              onClick={captureImage}
                              className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 px-3 py-2 sm:px-4 sm:py-2 rounded-lg font-medium transition-all text-xs sm:text-sm"
                            >
                              Capture
                            </button>
                            <button
                              onClick={stopCamera}
                              className="bg-gray-600 hover:bg-gray-700 px-3 py-2 sm:px-4 sm:py-2 rounded-lg font-medium transition-all text-xs sm:text-sm"
                            >
                              Cancel
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              onClick={() => setCapturedImage(null)}
                              className="bg-gray-600 hover:bg-gray-700 px-3 py-2 sm:px-4 sm:py-2 rounded-lg font-medium transition-all text-xs sm:text-sm"
                            >
                              Retake
                            </button>
                            <button
                              onClick={stopCamera}
                              className="bg-red-600 hover:bg-red-700 px-3 py-2 sm:px-4 sm:py-2 rounded-lg font-medium transition-all text-xs sm:text-sm"
                            >
                              Cancel
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  )}
                  
                  {/* Canvas for registration capture */}
                  {showCamera && <canvas ref={canvasRef} style={{display: 'none'}} width="640" height="480" />}
                </div>
              </div>
              
              {capturedImage && (
                <div className="mt-6 text-center">
                  <button
                    onClick={registerUser}
                    disabled={isLoading}
                    className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 px-6 py-3 rounded-lg font-medium transition-all shadow-lg disabled:opacity-50 text-sm sm:text-base"
                  >
                    {isLoading ? 'Registering...' : 'Register User'}
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Users Tab */}
        {activeTab === 'users' && (
          <div className="max-w-6xl mx-auto">
            <div className="bg-gray-800 rounded-xl shadow-xl overflow-hidden">
              <div className="p-4 sm:p-6 border-b border-gray-700">
                <h2 className="text-xl sm:text-2xl font-bold">Registered Users</h2>
                <p className="text-gray-400 mt-1 text-sm sm:text-base">Total: {users.length} users</p>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-700">
                    <tr>
                      <th className="px-4 sm:px-6 py-3 text-left text-xs sm:text-sm font-medium text-gray-300">Name</th>
                      <th className="px-4 sm:px-6 py-3 text-left text-xs sm:text-sm font-medium text-gray-300">Matric No</th>
                      <th className="px-4 sm:px-6 py-3 text-left text-xs sm:text-sm font-medium text-gray-300">Level</th>
                      <th className="px-4 sm:px-6 py-3 text-left text-xs sm:text-sm font-medium text-gray-300">Registered</th>
                      <th className="px-4 sm:px-6 py-3 text-left text-xs sm:text-sm font-medium text-gray-300">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-700">
                    {users.map((user) => (
                      <tr key={user._id} className="hover:bg-gray-700/50">
                        <td className="px-4 sm:px-6 py-3 sm:py-4">
                          <div className="font-medium text-white text-sm sm:text-base">{user.name}</div>
                        </td>
                        <td className="px-4 sm:px-6 py-3 sm:py-4 text-gray-300 text-sm sm:text-base">{user.mat_no}</td>
                        <td className="px-4 sm:px-6 py-3 sm:py-4 text-gray-300 text-sm sm:text-base">Level {user.level}</td>
                        <td className="px-4 sm:px-6 py-3 sm:py-4 text-gray-300 text-sm sm:text-base">
                          {new Date(user.created_at).toLocaleDateString()}
                        </td>
                        <td className="px-4 sm:px-6 py-3 sm:py-4">
                          <button
                            onClick={() => deleteUser(user._id)}
                            className="bg-red-600 hover:bg-red-700 p-1 sm:p-2 rounded-lg transition-all"
                            title="Delete user"
                          >
                            <Trash2 size={14} className="sm:size-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              
              {users.length === 0 && (
                <div className="p-8 sm:p-12 text-center">
                  <Users size={50} className="mx-auto text-gray-400 mb-4" />
                  <p className="text-gray-400 text-base sm:text-lg">No users registered yet</p>
                  <p className="text-gray-500 text-sm sm:text-base">Register your first user to get started</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Reports Tab */}
        {activeTab === 'reports' && (
          <div className="max-w-6xl mx-auto space-y-4 sm:space-y-6">
            {/* Summary Cards */}
            {summary && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
                <StatCard
                  icon={Users}
                  title="Total Registered"
                  value={summary.summary.total_registered}
                  color="blue"
                />
                <StatCard
                  icon={CheckCircle}
                  title="Present Today"
                  value={summary.summary.total_present}
                  color="green"
                />
                <StatCard
                  icon={XCircle}
                  title="Absent Today"
                  value={summary.summary.total_absent}
                  color="red"
                />
                <StatCard
                  icon={BarChart3}
                  title="Attendance Rate"
                  value={`${summary.summary.attendance_rate.toFixed(1)}%`}
                  color="orange"
                />
              </div>
            )}

            {/* AI Analysis */}
            {summary?.ai_analysis && (
              <div className="bg-gray-800 rounded-xl p-4 sm:p-6 shadow-xl">
                <h3 className="text-lg sm:text-xl font-semibold mb-3 sm:mb-4 flex items-center">
                  <AlertCircle className="mr-2" size={20} />
                  AI Analysis
                </h3>
                <p className="text-gray-300 leading-relaxed text-sm sm:text-base">{summary.ai_analysis}</p>
              </div>
            )}

            {/* Attendance Records */}
            <div className="bg-gray-800 rounded-xl shadow-xl overflow-hidden">
              <div className="p-4 sm:p-6 border-b border-gray-700">
                <h3 className="text-lg sm:text-xl font-semibold flex items-center">
                  <Calendar className="mr-2" size={20} />
                  Today's Attendance Records
                </h3>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-700">
                    <tr>
                      <th className="px-4 sm:px-6 py-3 text-left text-xs sm:text-sm font-medium text-gray-300">Name</th>
                      <th className="px-4 sm:px-6 py-3 text-left text-xs sm:text-sm font-medium text-gray-300">Matric No</th>
                      <th className="px-4 sm:px-6 py-3 text-left text-xs sm:text-sm font-medium text-gray-300">Level</th>
                      <th className="px-4 sm:px-6 py-3 text-left text-xs sm:text-sm font-medium text-gray-300">Time</th>
                      <th className="px-4 sm:px-6 py-3 text-left text-xs sm:text-sm font-medium text-gray-300">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-700">
                    {attendance.map((record) => (
                      <tr key={record._id} className="hover:bg-gray-700/50">
                        <td className="px-4 sm:px-6 py-3 sm:py-4 font-medium text-white text-sm sm:text-base">{record.name}</td>
                        <td className="px-4 sm:px-6 py-3 sm:py-4 text-gray-300 text-sm sm:text-base">{record.mat_no}</td>
                        <td className="px-4 sm:px-6 py-3 sm:py-4 text-gray-300 text-sm sm:text-base">Level {record.level}</td>
                        <td className="px-4 sm:px-6 py-3 sm:py-4 text-gray-300 text-sm sm:text-base">
                          {new Date(record.timestamp).toLocaleTimeString()}
                        </td>
                        <td className="px-4 sm:px-6 py-3 sm:py-4">
                          <span className="flex items-center text-green-400 text-sm sm:text-base">
                            <CheckCircle size={16} className="mr-1" />
                            Present
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              
              {attendance.length === 0 && (
                <div className="p-8 sm:p-12 text-center">
                  <Clock size={50} className="mx-auto text-gray-400 mb-4" />
                  <p className="text-gray-400 text-base sm:text-lg">No attendance records for today</p>
                  <p className="text-gray-500 text-sm sm:text-base">Records will appear as students mark attendance</p>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default AttendanceSystem;