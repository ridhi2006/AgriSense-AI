import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '@/contexts/AuthContext';
import { requestNotificationPermission, listenForMessages } from '@/lib/firebase';

const PriceAlerts = ({ state, commodity, currentPrice }) => {
  const [alerts, setAlerts] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [loading, setLoading] = useState(false);
  const [fcmToken, setFcmToken] = useState(null);
  const [notificationEnabled, setNotificationEnabled] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      fetchAlerts();
      initializeFCM();
    }
  }, [user]);

  const initializeFCM = async () => {
    try {
      console.log('🔔 Requesting notification permission...');
      
      // First test: can browser show notifications?
      if (!("Notification" in window)) {
        console.error('❌ Browser does not support notifications');
        alert('⚠️ आपका browser notifications support नहीं करता');
        return;
      }
      
      console.log('📋 Current permission BEFORE:', Notification.permission);
      
      // Request notification permission and get FCM token
      const token = await requestNotificationPermission();
      console.log('📝 Token received:', token);
      console.log('📋 Current permission AFTER:', Notification.permission);
      
      if (token && Notification.permission === 'granted') {
        setFcmToken(token);
        setNotificationEnabled(true);
        console.log('✅ Notification enabled! Current permission:', Notification.permission);
        
        // Save token to backend
        try {
          const response = await axios.post('http://127.0.0.1:5002/save-token', {
            user_id: user.id,
            token: token
          });
          console.log('✅ Backend response:', response.data);
        } catch (backendError) {
          console.error('⚠️ Backend error (but notification works locally):', backendError.message);
        }
        
        // Test notification immediately
        console.log('🧪 Showing test notification...');
        setTimeout(() => {
          try {
            const testNotif = new Notification('🔔 Price Alert System', {
              body: 'Notifications are working perfectly! ✅',
              icon: '/logo192.png'
            });
            console.log('✅ Test notification shown');
          } catch (notifError) {
            console.error('❌ Test notification error:', notifError);
          }
        }, 500);
        
        alert('✅ Notifications enabled! आपको price alerts मिलेंगे।');
      } else {
        console.log('❌ Permission not granted. Current permission:', Notification.permission);
        setNotificationEnabled(false);
        alert('⚠️ Notification permission not granted. Please check browser settings.');
      }
      
      // Start listening for messages
      console.log('🎧 Setting up message listener...');
      listenForMessages();
    } catch (error) {
      console.error('❌ FCM initialization error:', error);
      setNotificationEnabled(false);
    }
  };

  useEffect(() => {
    // Check alerts whenever current price changes
    if (currentPrice && alerts.length > 0 && user) {
      checkAndTriggerAlerts();
    }
  }, [currentPrice, alerts]);

  // ✅ FIX: Update API endpoint
const fetchAlerts = async () => {
  try {
    const response = await axios.get('http://127.0.0.1:5002/alerts/list', {  // ✅ Changed to 5002
      params: { user_id: user.id }
    });
    setAlerts(response.data.alerts);
  } catch (error) {
    console.error('Error fetching alerts:', error);
  }
};

  const checkAndTriggerAlerts = async () => {
    console.log('🔄 Checking alerts... Current price:', currentPrice);
    
    for (const alert of alerts) {
      let shouldTrigger = false;
      let message = '';
      let triggerType = '';

      // Check if max price exceeded
      if (currentPrice >= alert.max_price && !alert.max_triggered) {
        shouldTrigger = true;
        triggerType = 'max';
        message = `🔔 अलर्ट: ${alert.commodity} की कीमत ₹${currentPrice} हो गई है जो आपकी अधिकतम सीमा ₹${alert.max_price} से ज्यादा है। ${alert.state} में वर्तमान मूल्य देखें।`;
        console.log('📈 MAX ALERT TRIGGERED:', message);
        
        // Mark as triggered in backend
        try {
          await axios.put(`http://127.0.0.1:5002/alerts/${alert.id}/trigger`, {
            type: 'max',
            current_price: currentPrice
          });
          console.log('✅ Max alert marked as triggered in backend');
        } catch (error) {
          console.error('❌ Error marking max alert:', error);
        }
      }
      
      // Check if min price breached
      if (currentPrice <= alert.min_price && !alert.min_triggered) {
        shouldTrigger = true;
        triggerType = 'min';
        message = `🔔 अलर्ट: ${alert.commodity} की कीमत ₹${currentPrice} हो गई है जो आपकी न्यूनतम सीमा ₹${alert.min_price} से कम है। ${alert.state} में वर्तमान मूल्य देखें।`;
        console.log('📉 MIN ALERT TRIGGERED:', message);
        
        // Mark as triggered in backend
        try {
          await axios.put(`http://127.0.0.1:5002/alerts/${alert.id}/trigger`, {
            type: 'min',
            current_price: currentPrice
          });
          console.log('✅ Min alert marked as triggered in backend');
        } catch (error) {
          console.error('❌ Error marking min alert:', error);
        }
      }

      // Send notification if alert triggered
      if (shouldTrigger && notificationEnabled) {
        console.log('📱 Sending notification for', triggerType, 'alert');
        await sendSMSNotification(user.mobile, message);
      }
    }
    
    // Refresh alerts to get updated triggered status
    if (alerts.length > 0) {
      fetchAlerts();
    }
  };

  const sendSMSNotification = async (mobile, message) => {
    try {
      await axios.post('http://127.0.0.1:5002/send-sms', {
        user_id: user.id,
        mobile: mobile,
        message: message
      });
      console.log('Push notification sent successfully');
    } catch (error) {
      console.error('Error sending notification:', error);
    }
  };

  const createAlert = async () => {
    if (!minPrice || !maxPrice || !state || !commodity) {
      alert('कृपया सभी फील्ड भरें');
      return;
    }

    const minPriceNum = parseFloat(minPrice);
    const maxPriceNum = parseFloat(maxPrice);

    if (minPriceNum >= maxPriceNum) {
      alert('⚠️ न्यूनतम मूल्य, अधिकतम मूल्य से कम होना चाहिए');
      return;
    }

    if (!user) {
      alert('⚠️ कृपया पहले लॉगिन करें');
      return;
    }

    if (!user.mobile) {
      alert('⚠️ कृपया अपने प्रोफाइल में मोबाइल नंबर जोड़ें');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post('http://127.0.0.1:5002/alerts', {
        user_id: user.id,
        mobile: user.mobile,
        state: state,
        commodity: commodity,
        min_price: minPriceNum,
        max_price: maxPriceNum,
        current_price: currentPrice
      });
      
      setMinPrice('');
      setMaxPrice('');
      setShowForm(false);
      fetchAlerts();
      alert('✅ Alert सफलतापूर्वक बनाया गया! SMS सूचनाएं सक्रिय हैं।');
    } catch (error) {
      console.error('Error creating alert:', error);
      const errorMessage = error.response?.data?.error || error.message || 'Alert बनाने में समस्या आई';
      alert(`❌ ${errorMessage}`);
    }
    setLoading(false);
  };

  const deleteAlert = async (alertId) => {
    try {
      await axios.delete(`http://127.0.0.1:5002/alerts/${alertId}`);
      fetchAlerts();
      alert('🗑️ Alert हटाया गया');
    } catch (error) {
      console.error('Error deleting alert:', error);
    }
  };

  const resetAlert = async (alertId) => {
    try {
      console.log('🔄 Resetting alert:', alertId);
      const response = await axios.put(`http://127.0.0.1:5002/alerts/${alertId}/reset`);
      console.log('✅ Alert reset response:', response.data);
      
      // Refresh alerts to show updated status
      await fetchAlerts();
      
      alert('🔄 Alert रीसेट किया गया! अब नया notification आएगा जब price फिर से limit cross करेगी।');
    } catch (error) {
      console.error('❌ Error resetting alert:', error);
      alert('⚠️ Alert reset करने में समस्या आई');
    }
  };

  return (
    <div className="backdrop-blur-md bg-white/95 rounded-3xl shadow-2xl p-6 md:p-10 border border-white/50">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-gradient-to-br from-yellow-500 to-orange-600 rounded-2xl flex items-center justify-center text-3xl shadow-lg">
            🔔
          </div>
          <div>
            <h3 className="text-3xl font-black text-gray-800">प्राइस अलर्ट</h3>
            <p className="text-gray-600">कीमत बदलने पर SMS सूचना पाएं</p>
          </div>
        </div>
        
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white px-6 py-3 rounded-xl font-bold shadow-lg hover:shadow-xl transition-all"
          disabled={!user}
        >
          {showForm ? '❌ बंद करें' : '➕ नया Alert'}
        </button>
      </div>

      {!user && (
        <div className="bg-yellow-50 border-l-4 border-yellow-500 p-4 mb-6">
          <p className="text-yellow-800 font-semibold">
            ⚠️ Alert बनाने के लिए कृपया पहले लॉगिन करें
          </p>
        </div>
      )}

      {user && !user.mobile && (
        <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-6">
          <p className="text-red-800 font-semibold">
            ⚠️ SMS अलर्ट पाने के लिए कृपया अपने प्रोफाइल में मोबाइल नंबर जोड़ें
          </p>
        </div>
      )}

      {/* Notification Status */}
      {user && (
        <div className={`border-l-4 p-4 mb-6 ${notificationEnabled ? 'bg-green-50 border-green-500' : 'bg-yellow-50 border-yellow-500'}`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-2xl">{notificationEnabled ? '✅' : '🔔'}</span>
              <div>
                <p className={`font-semibold ${notificationEnabled ? 'text-green-800' : 'text-yellow-800'}`}>
                  {notificationEnabled ? 'Browser Notifications सक्रिय हैं' : 'Browser Notifications बंद हैं'}
                </p>
                <p className="text-sm text-gray-600">
                  {notificationEnabled 
                    ? 'आपको price alerts इस browser में मिलेंगे जब price change हो' 
                    : 'Notifications enable करें price alerts पाने के लिए'}
                </p>
              </div>
            </div>
            {!notificationEnabled && (
              <button
                onClick={initializeFCM}
                className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-xl font-bold shadow-lg hover:shadow-xl transition-all"
              >
                🔔 Enable Notifications
              </button>
            )}
          </div>
        </div>
      )}

      {/* Alert Creation Form */}
      {showForm && user && (
        <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl p-6 mb-6 border-2 border-green-200">
          <h4 className="text-xl font-bold text-gray-800 mb-4">नया प्राइस अलर्ट बनाएं</h4>
          
          <div className="grid md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">
                राज्य
              </label>
              <input
                type="text"
                value={state}
                disabled
                className="w-full border-2 border-gray-300 rounded-xl p-3 bg-gray-100"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">
                फसल
              </label>
              <input
                type="text"
                value={commodity}
                disabled
                className="w-full border-2 border-gray-300 rounded-xl p-3 bg-gray-100"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">
                न्यूनतम मूल्य (₹) 📉
              </label>
              <input
                type="number"
                placeholder="जैसे: 2000"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                className="w-full border-2 border-green-300 rounded-xl p-3 focus:outline-none focus:border-green-500"
              />
              <p className="text-xs text-gray-600 mt-1">
                जब कीमत इससे नीचे जाए तो SMS भेजें
              </p>
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">
                अधिकतम मूल्य (₹) 📈
              </label>
              <input
                type="number"
                placeholder="जैसे: 2600"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className="w-full border-2 border-green-300 rounded-xl p-3 focus:outline-none focus:border-green-500"
              />
              <p className="text-xs text-gray-600 mt-1">
                जब कीमत इससे ऊपर जाए तो SMS भेजें
              </p>
            </div>
          </div>

          {currentPrice && (
            <div className="bg-blue-50 border-l-4 border-blue-500 p-4 mb-4">
              <p className="text-blue-800 text-sm">
                💡 <strong>वर्तमान कीमत:</strong> ₹{currentPrice}
              </p>
            </div>
          )}

          {user.mobile && (
            <div className="bg-green-50 border-l-4 border-green-500 p-4 mb-4">
              <p className="text-green-800 text-sm">
                📱 <strong>SMS भेजा जाएगा:</strong> +91-{user.mobile}
              </p>
            </div>
          )}

          <button
            onClick={createAlert}
            disabled={loading}
            className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-bold px-6 py-4 rounded-xl shadow-lg hover:shadow-xl transition-all disabled:opacity-50"
          >
            {loading ? '⏳ बना रहे हैं...' : '✅ Alert बनाएं और SMS सक्रिय करें'}
          </button>
        </div>
      )}

      {/* Alerts List */}
      {alerts.length > 0 ? (
        <div className="space-y-4">
          <h4 className="text-xl font-bold text-gray-800 mb-4">आपके Alerts ({alerts.length})</h4>
          {alerts.map((alert) => {
            const maxTriggered = currentPrice >= alert.max_price;
            const minTriggered = currentPrice <= alert.min_price;
            
            return (
              <div
                key={alert.id}
                className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-5 border-2 border-gray-200 hover:border-green-400 transition-all"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <span className="text-2xl">🔔</span>
                      <div>
                        <p className="font-bold text-gray-800 text-lg">
                          {alert.state} - {alert.commodity}
                        </p>
                        <p className="text-xs text-gray-500">
                          📱 SMS: +91-{alert.mobile}
                        </p>
                      </div>
                    </div>
                    
                    <div className="grid md:grid-cols-2 gap-3 mb-3">
                      <div className={`p-3 rounded-lg border-2 ${minTriggered ? 'bg-red-50 border-red-300' : 'bg-white border-gray-200'}`}>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-lg">📉</span>
                          <p className="text-xs font-semibold text-gray-600">न्यूनतम मूल्य</p>
                        </div>
                        <p className="text-xl font-bold text-gray-800">₹{alert.min_price}</p>
                        {minTriggered && (
                          <p className="text-xs text-red-600 font-semibold mt-1">
                            ✅ Triggered! SMS भेजा गया
                          </p>
                        )}
                      </div>

                      <div className={`p-3 rounded-lg border-2 ${maxTriggered ? 'bg-green-50 border-green-300' : 'bg-white border-gray-200'}`}>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-lg">📈</span>
                          <p className="text-xs font-semibold text-gray-600">अधिकतम मूल्य</p>
                        </div>
                        <p className="text-xl font-bold text-gray-800">₹{alert.max_price}</p>
                        {maxTriggered && (
                          <p className="text-xs text-green-600 font-semibold mt-1">
                            ✅ Triggered! SMS भेजा गया
                          </p>
                        )}
                      </div>
                    </div>
                    
                    {currentPrice && (
                      <div className="bg-blue-50 border-l-4 border-blue-500 p-3 rounded">
                        <p className="text-blue-800 font-bold text-sm">
                          💰 वर्तमान कीमत: ₹{currentPrice}
                        </p>
                      </div>
                    )}

                    {(maxTriggered || minTriggered) && (
                      <div className="mt-3">
                        <button
                          onClick={() => resetAlert(alert.id)}
                          className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold transition-all text-sm"
                        >
                          🔄 Alert रीसेट करें
                        </button>
                      </div>
                    )}
                  </div>

                  <button
                    onClick={() => deleteAlert(alert.id)}
                    className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg font-semibold transition-all flex-shrink-0"
                  >
                    🗑️ हटाएं
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">🔕</div>
          <p className="text-gray-600 text-lg">
            अभी तक कोई Alert नहीं है
          </p>
          <p className="text-gray-500 text-sm mt-2">
            {user 
              ? 'ऊपर "नया Alert" बटन दबाकर अपना पहला Alert बनाएं' 
              : 'Alert बनाने के लिए कृपया पहले लॉगिन करें'
            }
          </p>
        </div>
      )}
    </div>
  );
};

export default PriceAlerts;