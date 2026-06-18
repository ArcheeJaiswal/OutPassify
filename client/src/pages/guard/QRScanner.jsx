import { useState, useEffect, useRef } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import axios from 'axios';
import { QrCode, User, MapPin, CheckCircle2, XCircle, Camera, CameraOff } from 'lucide-react';

const QRScanner = () => {
  const [scanResult, setScanResult] = useState(null);
  const [manualCode, setManualCode] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [isCameraActive, setIsCameraActive] = useState(true);
  const scannerRef = useRef(null);

  useEffect(() => {
    let isUnmounted = false;
    
    const startScanner = async () => {
      // Small delay to let React 18 StrictMode unmount before starting
      await new Promise(r => setTimeout(r, 50));
      if (isUnmounted || !isCameraActive) return;

      try {
        // Force clear any leftover DOM elements from a previous interrupted mount
        const reader = document.getElementById("reader");
        if (reader) reader.innerHTML = "";

        const html5QrCode = new Html5Qrcode("reader");
        scannerRef.current = html5QrCode;

        await html5QrCode.start(
          { facingMode: "environment" }, // Prefer back camera
          { fps: 5, qrbox: { width: 250, height: 250 } },
          (decodedText) => {
            // Success Callback
            if (html5QrCode.isScanning) {
               html5QrCode.pause();
            }
            try {
              const data = JSON.parse(decodedText);
              if (data.type === 'guest_pass') {
                handleGuestScan(data.passCode).then(() => {
                    if (html5QrCode && html5QrCode.isPaused) html5QrCode.resume();
                });
              } else if (data.passCode) {
                handleScan(data.passCode, 'QR_CODE').then(() => {
                    if (html5QrCode && html5QrCode.isPaused) html5QrCode.resume();
                });
              } else {
                setError('Invalid QR format');
                if (html5QrCode && html5QrCode.isPaused) html5QrCode.resume();
              }
            } catch (e) {
              handleScan(decodedText, 'QR_CODE').then(() => {
                  if (html5QrCode && html5QrCode.isPaused) html5QrCode.resume();
              });
            }
          },
          (errorMessage) => {
            // Ignore normal frame errors
          }
        );
      } catch (err) {
        console.error("Camera start error:", err);
      }
    };

    if (isCameraActive) {
      startScanner();
    }

    return () => {
      isUnmounted = true;
      if (scannerRef.current && scannerRef.current.isScanning) {
        scannerRef.current.stop().then(() => {
          scannerRef.current.clear();
        }).catch(err => console.error("Error stopping scanner", err));
      }
    };
  }, [isCameraActive]);

  const handleScan = async (code, method) => {
    setLoading(true);
    setError('');
    setMessage('');
    try {
      const config = { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } };
      const { data } = await axios.post('http://localhost:5001/api/gate/scan', { passCode: code, method }, config);
      setMessage(data.message);
      setScanResult(data.outpass);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to process pass');
      setScanResult(null);
    } finally {
      setLoading(false);
      setManualCode('');
    }
  };

  const handleGuestScan = async (code) => {
    setLoading(true);
    setError('');
    setMessage('');
    try {
      const config = { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } };
      const { data } = await axios.post('http://localhost:5001/api/guest-passes/scan', { passCode: code }, config);
      setMessage(data.message);
      setScanResult({ isGuest: true, ...data.pass });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to process guest pass');
      setScanResult(null);
    } finally {
      setLoading(false);
      setManualCode('');
    }
  };

  const handleManualSubmit = (e) => {
    e.preventDefault();
    if (manualCode.trim()) {
      const code = manualCode.trim().toUpperCase();
      if (code.startsWith('GP-')) {
        handleGuestScan(code);
      } else {
        handleScan(code, 'MANUAL');
      }
    }
  };

  return (
    <div className="max-w-5xl mx-auto grid lg:grid-cols-2 gap-8 animate-in fade-in duration-500">
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Security Scanner</h2>
          <p className="text-sm text-slate-500 mt-1">Scan student passes to authorize entry/exit.</p>
        </div>
        
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200">
          <div className="overflow-hidden rounded-2xl bg-slate-900 border-4 border-slate-100 relative flex items-center justify-center min-h-[300px]">
             {isCameraActive ? (
               <div id="reader" className="w-full h-full min-h-[300px]"></div>
             ) : (
               <div className="text-center text-slate-500 flex flex-col items-center">
                 <CameraOff className="w-12 h-12 mb-3 text-slate-600" />
                 <p className="font-bold">Camera is paused</p>
                 <p className="text-sm mt-1">Click start to resume scanning</p>
               </div>
             )}
          </div>
          
          <div className="flex gap-4 mt-6">
            {!isCameraActive ? (
              <button onClick={() => setIsCameraActive(true)} className="flex-1 py-3 bg-emerald-100 text-emerald-700 rounded-xl font-bold hover:bg-emerald-200 transition-colors flex items-center justify-center gap-2">
                <Camera className="w-5 h-5" /> Start Camera
              </button>
            ) : (
              <button onClick={() => setIsCameraActive(false)} className="flex-1 py-3 bg-red-100 text-red-700 rounded-xl font-bold hover:bg-red-200 transition-colors flex items-center justify-center gap-2">
                <CameraOff className="w-5 h-5" /> Stop Camera
              </button>
            )}
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200">
          <h3 className="text-lg font-bold text-slate-900 mb-4 tracking-tight">Manual Pass Code Entry</h3>
          <form onSubmit={handleManualSubmit} className="flex gap-3">
            <input 
              type="text" 
              placeholder="e.g. 8A2F" 
              value={manualCode}
              onChange={(e) => setManualCode(e.target.value)}
              className="flex-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 uppercase tracking-widest font-bold shadow-sm"
            />
            <button type="submit" disabled={loading} className="px-8 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 disabled:opacity-50 transition-colors shadow-sm">
              Verify
            </button>
          </form>
        </div>
      </div>

      <div className="space-y-6">
        <div>
           <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Verification Status</h2>
           <p className="text-sm text-slate-500 mt-1">Real-time scan results will appear here.</p>
        </div>
        
        {loading && (
          <div className="bg-white border border-slate-200 p-12 rounded-3xl flex flex-col items-center justify-center text-slate-500 shadow-sm animate-pulse">
            <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mb-4"></div>
            <p className="font-bold tracking-wider uppercase text-sm">Processing...</p>
          </div>
        )}

        {error && !loading && (
          <div className="bg-white border border-red-100 p-8 rounded-3xl shadow-[0_8px_30px_rgb(239,68,68,0.12)] animate-in slide-in-from-bottom-4 duration-300">
            <div className="w-20 h-20 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6">
               <XCircle className="w-10 h-10" />
            </div>
            <h3 className="text-2xl font-black text-center text-slate-900 mb-2">Access Denied</h3>
            <p className="text-center text-red-600 font-medium bg-red-50 py-3 px-4 rounded-xl">{error}</p>
          </div>
        )}

        {message && scanResult && !loading && (
          <div className="bg-white border border-emerald-100 p-8 rounded-3xl shadow-[0_8px_30px_rgb(16,185,129,0.12)] animate-in slide-in-from-bottom-4 duration-300">
            <div className="w-20 h-20 bg-emerald-50 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6">
               <CheckCircle2 className="w-10 h-10" />
            </div>
            <h3 className="text-2xl font-black text-center text-emerald-600 mb-6">{message}</h3>
            
            <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100 space-y-4">
              {scanResult.isGuest ? (
                <>
                  <div className="flex items-start gap-4">
                     <div className="bg-white p-2 rounded-lg shadow-sm border border-slate-200"><User className="w-5 h-5 text-slate-500" /></div>
                     <div>
                       <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-0.5">Guest</p>
                       <p className="font-bold text-slate-900 text-lg">{scanResult.guestName}</p>
                       <p className="text-sm font-semibold text-indigo-600">{scanResult.guestPhone}</p>
                     </div>
                  </div>
                  <div className="h-px w-full bg-slate-200"></div>
                  <div className="flex items-start gap-4">
                     <div className="bg-white p-2 rounded-lg shadow-sm border border-slate-200"><MapPin className="w-5 h-5 text-slate-500" /></div>
                     <div>
                       <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-0.5">Host Student</p>
                       <p className="font-bold text-slate-900 text-lg">{scanResult.student?.name}</p>
                       <p className="text-sm text-slate-500">{scanResult.student?.hostel}</p>
                     </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-start gap-4">
                     <div className="bg-white p-2 rounded-lg shadow-sm border border-slate-200"><User className="w-5 h-5 text-slate-500" /></div>
                     <div>
                       <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-0.5">Student</p>
                       <p className="font-bold text-slate-900 text-lg">{scanResult.student?.name}</p>
                       <p className="text-sm font-semibold text-indigo-600">{scanResult.student?.rollNumber}</p>
                     </div>
                  </div>
                  <div className="h-px w-full bg-slate-200"></div>
                  <div className="flex items-start gap-4">
                     <div className="bg-white p-2 rounded-lg shadow-sm border border-slate-200"><MapPin className="w-5 h-5 text-slate-500" /></div>
                     <div>
                       <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-0.5">Destination</p>
                       <p className="font-bold text-slate-900 text-lg">{scanResult.destination}</p>
                     </div>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {!error && !message && !loading && (
          <div className="bg-slate-50 border-2 border-dashed border-slate-200 p-16 rounded-3xl flex flex-col items-center justify-center text-slate-400">
            <QrCode className="w-16 h-16 text-slate-300 mb-4" />
            <p className="font-bold text-slate-500 text-lg">Awaiting Scan</p>
            <p className="text-sm text-center mt-2 max-w-[250px]">Point the camera at a QR code or enter the pass code manually.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default QRScanner;
