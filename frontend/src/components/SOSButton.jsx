import { useState } from 'react';
import axios from 'axios';

// Using Vite proxy - /api/sos is proxied to Django backend (port 8000)
const API_BASE = '/api';

function SOSButton({ token, onTrigger }) {
  const [showConfirm, setShowConfirm] = useState(false);
  const [sending, setSending] = useState(false);

  const handleSOSClick = () => {
    setShowConfirm(true);
  };

  const handleConfirm = async () => {
    setSending(true);
    try {
      // Get child identifier from localStorage (set during login)
      const childIdentifier = localStorage.getItem('userIdentifier') || '';
      
      // Validate that we have a child identifier
      if (!childIdentifier) {
        alert('Error: Please log in first to send SOS alerts.');
        setShowConfirm(false);
        setSending(false);
        return;
      }

      console.log('Sending SOS alert for:', childIdentifier);
      
      const response = await axios.post(
        `${API_BASE}/sos/trigger`,
        { 
          child_email: childIdentifier,
          message: 'Child has triggered SOS alert',
          context: 'dashboard'
        },
        {
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );
      
      console.log('SOS response:', response.data);
      
      setShowConfirm(false);
      if (onTrigger) {
        onTrigger();
      }
      
      // Show success message
      alert('SOS alert has been sent to your trusted adults. Help is on the way!');
    } catch (error) {
      console.error('SOS error details:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
        request: error.request
      });
      
      let errorMsg = 'Failed to send SOS alert. Please try again or contact a trusted adult directly.';
      
      if (error.response) {
        // Server responded with error
        const serverError = error.response.data?.error || error.response.data?.message;
        if (serverError) {
          errorMsg = `Error: ${serverError}`;
        } else if (error.response.status === 400) {
          errorMsg = `Bad request: ${JSON.stringify(error.response.data)}`;
        } else if (error.response.status === 401) {
          errorMsg = 'Please log in first. Your session may have expired.';
        } else if (error.response.status === 403) {
          errorMsg = 'You do not have permission to send SOS alerts.';
        } else if (error.response.status === 500) {
          errorMsg = 'Server error. Please check if the database migration has been applied.';
        }
      } else if (error.request) {
        // Request made but no response
        errorMsg = 'Unable to connect to server. Please check if Django backend is running on port 8000.';
      } else {
        // Something else happened
        errorMsg = `Error: ${error.message}`;
      }
      
      alert(errorMsg);
    } finally {
      setSending(false);
    }
  };

  const handleCancel = () => {
    setShowConfirm(false);
  };

  return (
    <>
      {/* SOS Button */}
      <button
        onClick={handleSOSClick}
        className="fixed bottom-6 right-6 z-50 w-20 h-20 rounded-full bg-red-600 hover:bg-red-700 text-white font-bold text-lg shadow-2xl shadow-red-600/50 animate-pulse hover:animate-none transition-all hover:scale-110 flex items-center justify-center"
        title="Press if you need immediate help"
      >
        <span className="text-3xl">🆘</span>
      </button>

      {/* Confirmation Modal */}
      {showConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
          <div className="bg-slate-900 rounded-2xl border-2 border-red-600 p-8 max-w-md mx-4 shadow-2xl">
            <div className="text-center">
              <div className="text-6xl mb-4">🆘</div>
              <h3 className="text-2xl font-bold text-slate-100 mb-2">
                Send SOS Alert?
              </h3>
              <p className="text-slate-300 mb-6">
                Are you sure you want to alert your trusted adults for help?
                <br />
                <span className="text-sm text-slate-400">
                  This will notify parents and teachers immediately.
                </span>
              </p>
              
              <div className="flex gap-4">
                <button
                  onClick={handleCancel}
                  disabled={sending}
                  className="flex-1 px-6 py-3 rounded-lg bg-slate-800 text-slate-100 font-semibold hover:bg-slate-700 transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirm}
                  disabled={sending}
                  className="flex-1 px-6 py-3 rounded-lg bg-red-600 text-white font-semibold hover:bg-red-700 transition-colors disabled:opacity-50"
                >
                  {sending ? 'Sending...' : 'Yes, Send SOS'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default SOSButton;


