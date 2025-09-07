import React, { useState, useEffect } from 'react';
import { Send, MessageCircle, BarChart3, RefreshCw, Users, Smartphone, CheckCircle, AlertCircle } from 'lucide-react';

const API_BASE_URL = 'https://supportive-youthfulness-production-5697.up.railway.app';

const MessagingApp = () => {
  const [stats, setStats] = useState({
    daily_sent: 0,
    daily_limit: 1500,
    remaining: 1500,
    sms_count: 0,
    whatsapp_count: 0
  });
  const [messages, setMessages] = useState([]);
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [userSession] = useState('user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9));
  const [activeTab, setActiveTab] = useState('dashboard');

  const fetchStats = async () => {
    try {
      const response = await fetch(API_BASE_URL + '/api/user/stats');
      if (response.ok) {
        const data = await response.json();
        setStats(data);
      }
    } catch (err) {
      console.error('Failed to fetch stats:', err);
    }
  };

  const fetchMessages = async () => {
    try {
      const response = await fetch(API_BASE_URL + '/api/user/messages');
      if (response.ok) {
        const data = await response.json();
        setMessages(data);
        if (data.length > 0 && !selectedMessage) {
          setSelectedMessage(data[0]);
        }
      }
    } catch (err) {
      setError('Failed to fetch messages');
    }
  };

  const getRandomContacts = async () => {
    if (!selectedMessage) {
      setError('Please select a message first');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const response = await fetch(
        API_BASE_URL + '/api/user/random-contacts?message_id=' + selectedMessage.id + '&user_session=' + userSession
      );
      
      if (response.ok) {
        const data = await response.json();
        setContacts(data.contacts);
        setSuccess('Loaded ' + data.contacts.length + ' available contacts');
      } else {
        const errorData = await response.json();
        setError(errorData.detail || 'Failed to fetch contacts');
      }
    } catch (err) {
      setError('Failed to fetch contacts');
    } finally {
      setLoading(false);
    }
  };

  const sendSMSBatch = async () => {
    if (!selectedMessage) {
      setError('Please select a message first');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const response = await fetch(API_BASE_URL + '/api/user/send-batch', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message_id: selectedMessage.id,
          user_session: userSession
        })
      });

      if (response.ok) {
        const data = await response.json();
        setSuccess('SMS batch prepared! ' + data.sent_count + ' contacts ready.');
        
        data.contacts.forEach((contact, index) => {
          setTimeout(() => {
            window.open(contact.url, '_blank');
          }, index * 500);
        });
        
        await fetchStats();
      } else {
        const errorData = await response.json();
        setError(errorData.detail || 'Failed to send SMS batch');
      }
    } catch (err) {
      setError('Failed to send SMS batch');
    } finally {
      setLoading(false);
    }
  };

  const sendWhatsAppBatch = async () => {
    if (!selectedMessage) {
      setError('Please select a message first');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const response = await fetch(API_BASE_URL + '/api/user/send-whatsapp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message_id: selectedMessage.id,
          user_session: userSession
        })
      });

      if (response.ok) {
        const data = await response.json();
        setSuccess('WhatsApp batch prepared! ' + data.sent_count + ' contacts ready.');
        
        data.contacts.forEach((contact, index) => {
          setTimeout(() => {
            window.open(contact.url, '_blank');
          }, index * 500);
        });
        
        await fetchStats();
      } else {
        const errorData = await response.json();
        setError(errorData.detail || 'Failed to send WhatsApp batch');
      }
    } catch (err) {
      setError('Failed to send WhatsApp batch');
    } finally {
      setLoading(false);
    }
  };

  const clearNotifications = () => {
    setError('');
    setSuccess('');
  };

  useEffect(() => {
    fetchStats();
    fetchMessages();
  }, []);

  const StatsCard = (props) => (
    <div style={{
      backgroundColor: 'white',
      borderRadius: '12px',
      boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
      padding: '24px',
      borderLeft: `4px solid ${props.color === 'blue' ? '#3B82F6' : props.color === 'green' ? '#10B981' : '#6B7280'}`
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <p style={{ color: '#6B7280', fontSize: '14px', fontWeight: '500', margin: '0 0 8px 0' }}>{props.title}</p>
          <p style={{ fontSize: '30px', fontWeight: 'bold', color: '#111827', margin: 0 }}>{props.value}</p>
        </div>
        <props.icon style={{ 
          width: '32px', 
          height: '32px', 
          color: props.color === 'blue' ? '#3B82F6' : props.color === 'green' ? '#10B981' : '#6B7280'
        }} />
      </div>
    </div>
  );

  const ProgressBar = (props) => {
    const percentage = Math.min((props.current / props.max) * 100, 100);
    const isNearLimit = percentage > 80;
    
    return (
      <div style={{
        backgroundColor: 'white',
        borderRadius: '12px',
        boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
        padding: '24px'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
          <span style={{ fontSize: '14px', fontWeight: '500', color: '#374151' }}>{props.label}</span>
          <span style={{ fontSize: '14px', color: '#6B7280' }}>{props.current}/{props.max}</span>
        </div>
        <div style={{ width: '100%', backgroundColor: '#E5E7EB', borderRadius: '9999px', height: '12px' }}>
          <div
            style={{ 
              height: '12px', 
              borderRadius: '9999px', 
              transition: 'all 0.3s',
              backgroundColor: isNearLimit ? '#EF4444' : '#3B82F6',
              width: percentage + '%'
            }}
          ></div>
        </div>
        <div style={{ marginTop: '8px', textAlign: 'right' }}>
          <span style={{ 
            fontSize: '14px', 
            fontWeight: '500',
            color: isNearLimit ? '#DC2626' : '#059669'
          }}>
            {props.max - props.current} remaining
          </span>
        </div>
      </div>
    );
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(to bottom right, #EBF8FF, #E0E7FF)'
    }}>
      {/* Header */}
      <div style={{
        backgroundColor: 'white',
        boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
        borderBottom: '1px solid #E5E7EB'
      }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 0' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <MessageCircle style={{ width: '32px', height: '32px', color: '#2563EB' }} />
              <h1 style={{ fontSize: '24px', fontWeight: 'bold', color: '#111827', margin: 0 }}>Messaging Dashboard</h1>
            </div>
            <button
              onClick={fetchStats}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '8px 16px',
                backgroundColor: '#2563EB',
                color: 'white',
                borderRadius: '8px',
                border: 'none',
                cursor: 'pointer',
                transition: 'background-color 0.2s'
              }}
              onMouseOver={(e) => e.target.style.backgroundColor = '#1D4ED8'}
              onMouseOut={(e) => e.target.style.backgroundColor = '#2563EB'}
            >
              <RefreshCw style={{ width: '16px', height: '16px' }} />
              <span>Refresh</span>
            </button>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 16px', marginTop: '24px' }}>
        <div style={{ display: 'flex', gap: '16px', marginBottom: '32px' }}>
          {[
            { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
            { id: 'messaging', label: 'Send Messages', icon: Send },
            { id: 'contacts', label: 'Contacts', icon: Users }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '8px 16px',
                borderRadius: '8px',
                fontWeight: '500',
                transition: 'all 0.2s',
                border: 'none',
                cursor: 'pointer',
                backgroundColor: activeTab === tab.id ? '#2563EB' : 'white',
                color: activeTab === tab.id ? 'white' : '#374151'
              }}
            >
              <tab.icon style={{ width: '16px', height: '16px' }} />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Notifications */}
      {(error || success) && (
        <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 16px', marginBottom: '24px' }}>
          <div style={{
            padding: '16px',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            backgroundColor: error ? '#FEE2E2' : '#D1FAE5',
            border: `1px solid ${error ? '#FECACA' : '#A7F3D0'}`
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              {error ? (
                <AlertCircle style={{ width: '20px', height: '20px', color: '#DC2626' }} />
              ) : (
                <CheckCircle style={{ width: '20px', height: '20px', color: '#059669' }} />
              )}
              <span style={{ color: error ? '#991B1B' : '#065F46' }}>
                {error || success}
              </span>
            </div>
            <button
              onClick={clearNotifications}
              style={{
                color: '#6B7280',
                background: 'none',
                border: 'none',
                fontSize: '20px',
                cursor: 'pointer'
              }}
            >
              ×
            </button>
          </div>
        </div>
      )}

      <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 16px' }}>
        {/* Dashboard Tab */}
        {activeTab === 'dashboard' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {/* Stats Cards */}
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
              gap: '24px' 
            }}>
              <StatsCard
                title="Messages Sent Today"
                value={stats.daily_sent}
                icon={Send}
                color="blue"
              />
              <StatsCard
                title="SMS Sent"
                value={stats.sms_count}
                icon={Smartphone}
                color="green"
              />
              <StatsCard
                title="WhatsApp Sent"
                value={stats.whatsapp_count}
                icon={MessageCircle}
                color="green"
              />
              <StatsCard
                title="Daily Limit"
                value={stats.daily_limit}
                icon={BarChart3}
                color="gray"
              />
            </div>

            {/* Progress Bar */}
            <ProgressBar
              current={stats.daily_sent}
              max={stats.daily_limit}
              label="Daily Usage"
            />
          </div>
        )}

        {/* Messaging Tab */}
        {activeTab === 'messaging' && (
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: window.innerWidth > 1024 ? '1fr 1fr' : '1fr', 
            gap: '32px' 
          }}>
            {/* Message Selection */}
            <div style={{
              backgroundColor: 'white',
              borderRadius: '12px',
              boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
              padding: '24px'
            }}>
              <h2 style={{ fontSize: '20px', fontWeight: '600', color: '#111827', marginBottom: '16px' }}>Select Message</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {messages.map((message) => (
                  <div
                    key={message.id}
                    style={{
                      padding: '16px',
                      borderRadius: '8px',
                      border: `2px solid ${selectedMessage && selectedMessage.id === message.id ? '#3B82F6' : '#E5E7EB'}`,
                      backgroundColor: selectedMessage && selectedMessage.id === message.id ? '#EBF8FF' : 'white',
                      cursor: 'pointer',
                      transition: 'all 0.2s'
                    }}
                    onClick={() => setSelectedMessage(message)}
                  >
                    <h3 style={{ fontWeight: '500', color: '#111827', margin: '0 0 4px 0' }}>{message.title}</h3>
                    <p style={{ fontSize: '14px', color: '#6B7280', margin: 0 }}>{message.content}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Send Actions */}
            <div style={{
              backgroundColor: 'white',
              borderRadius: '12px',
              boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
              padding: '24px'
            }}>
              <h2 style={{ fontSize: '20px', fontWeight: '600', color: '#111827', marginBottom: '16px' }}>Send Messages</h2>
              
              {selectedMessage && (
                <div style={{ 
                  marginBottom: '24px', 
                  padding: '16px', 
                  backgroundColor: '#F9FAFB', 
                  borderRadius: '8px' 
                }}>
                  <h3 style={{ fontWeight: '500', color: '#111827', margin: '0 0 4px 0' }}>Selected Message:</h3>
                  <p style={{ fontSize: '14px', color: '#6B7280', margin: 0 }}>{selectedMessage.content}</p>
                </div>
              )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <button
                  onClick={sendSMSBatch}
                  disabled={loading || !selectedMessage}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    padding: '12px 24px',
                    backgroundColor: loading || !selectedMessage ? '#D1D5DB' : '#059669',
                    color: 'white',
                    borderRadius: '8px',
                    border: 'none',
                    cursor: loading || !selectedMessage ? 'not-allowed' : 'pointer',
                    transition: 'background-color 0.2s',
                    fontSize: '16px'
                  }}
                >
                  <Smartphone style={{ width: '20px', height: '20px' }} />
                  <span>{loading ? 'Processing...' : 'Send SMS Batch'}</span>
                </button>

                <button
                  onClick={sendWhatsAppBatch}
                  disabled={loading || !selectedMessage}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    padding: '12px 24px',
                    backgroundColor: loading || !selectedMessage ? '#D1D5DB' : '#10B981',
                    color: 'white',
                    borderRadius: '8px',
                    border: 'none',
                    cursor: loading || !selectedMessage ? 'not-allowed' : 'pointer',
                    transition: 'background-color 0.2s',
                    fontSize: '16px'
                  }}
                >
                  <MessageCircle style={{ width: '20px', height: '20px' }} />
                  <span>{loading ? 'Processing...' : 'Send WhatsApp Batch'}</span>
                </button>
              </div>

              <div style={{
                marginTop: '24px',
                padding: '16px',
                backgroundColor: '#FFFBEB',
                borderRadius: '8px'
              }}>
                <p style={{ fontSize: '14px', color: '#92400E', margin: 0 }}>
                  <strong>Note:</strong> Clicking send will automatically open your SMS/WhatsApp apps with pre-filled messages for each contact in the batch.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Contacts Tab */}
        {activeTab === 'contacts' && (
          <div style={{
            backgroundColor: 'white',
            borderRadius: '12px',
            boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
            padding: '24px'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h2 style={{ fontSize: '20px', fontWeight: '600', color: '#111827', margin: 0 }}>Available Contacts</h2>
              <button
                onClick={getRandomContacts}
                disabled={loading}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '8px 16px',
                  backgroundColor: loading ? '#D1D5DB' : '#2563EB',
                  color: 'white',
                  borderRadius: '8px',
                  border: 'none',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  transition: 'background-color 0.2s'
                }}
              >
                <Users style={{ width: '16px', height: '16px' }} />
                <span>{loading ? 'Loading...' : 'Load Contacts'}</span>
              </button>
            </div>

            {contacts.length > 0 ? (
              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
                gap: '16px' 
              }}>
                {contacts.map((contact) => (
                  <div key={contact.id} style={{
                    padding: '16px',
                    border: '1px solid #E5E7EB',
                    borderRadius: '8px',
                    transition: 'box-shadow 0.2s'
                  }}
                  onMouseOver={(e) => e.target.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.1)'}
                  onMouseOut={(e) => e.target.style.boxShadow = 'none'}
                  >
                    <h3 style={{ fontWeight: '500', color: '#111827', margin: '0 0 4px 0' }}>{contact.name}</h3>
                    <p style={{ fontSize: '14px', color: '#6B7280', margin: 0 }}>{contact.phone}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '48px 0' }}>
                <Users style={{ width: '48px', height: '48px', color: '#9CA3AF', margin: '0 auto 16px' }} />
                <p style={{ color: '#6B7280', margin: 0 }}>No contacts loaded. Click "Load Contacts" to fetch available contacts.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default MessagingApp;