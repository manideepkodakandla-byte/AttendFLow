import { useState, useEffect } from 'react';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

import Sidebar from './Sidebar';
import TopNav from './TopNav';
import OverviewTab from './OverviewTab';
import SubjectsTab from './SubjectsTab';
import TimetableTab from './TimetableTab';
import ProfileTab from './ProfileTab'; 

export default function Dashboard({ userProfile, onLogout }) {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [activeCalendarSubject, setActiveCalendarSubject] = useState(null);
  const [myCourses, setMyCourses] = useState([]);
  
  // --- NEW: WEBSOCKET NOTIFICATION STATE ---
  const [notifications, setNotifications] = useState([]);

  // 1. Fetch Real Dashboard Stats on load
  useEffect(() => {
    const token = localStorage.getItem("attendx_token");
    if (token) {
      fetch('http://localhost:8080/api/attendance/stats', {
        method: 'GET',
        headers: { 'Authorization': `Bearer ${token}` }
      })
        .then(res => res.json())
        .then(data => {
          const formatted = data.map(c => {
            const pct = c.total > 0 ? (c.attended / c.total) * 100 : 100;
            let statusLabel = "safe";
            if (pct < 75) statusLabel = "danger";
            else if (pct < 80) statusLabel = "warning";
            return {
              id: c.id, name: c.name, code: c.code, slot: c.slot, faculty: c.faculty, 
              attended: Number(c.attended), total: Number(c.total), status: statusLabel
            };
          });
          setMyCourses(formatted);
        }).catch(err => console.log("Fetch error:", err));
    }
  }, []);

  // 2. NEW: OPEN WEBSOCKET TUNNEL ON LOGIN (Modern Syntax)
  useEffect(() => {
    if (!userProfile?.email) return;

    // Create the modern STOMP Client
    const stompClient = new Client({
      // Tell it to use SockJS to build the tunnel
      webSocketFactory: () => new SockJS('http://localhost:8080/ws'),
      
      // What to do when the tunnel successfully connects
      onConnect: () => {
        console.log("🟢 Connected to WebSocket Server!");
        
        // Tune into your private channel frequency!
        const channel = `/topic/alerts/${userProfile.email}`;
        
        stompClient.subscribe(channel, (message) => {
          if (message.body) {
            console.log("📡 WebSocket Message Received:", message.body);
            // Push the new alert message to our notification state list
            setNotifications(prev => [message.body, ...prev]);
          }
        });
      },
      
      // What to do if the connection drops or fails
      onWebSocketError: (error) => {
        console.error("🔴 Error with WebSocket", error);
      }
    });

    // Turn the engine on!
    stompClient.activate();

    // Cleanup: Turn the engine off if user logs out or leaves the page
    return () => {
      stompClient.deactivate();
    };
  }, [userProfile]);

  return (
    <div className="flex h-screen bg-slate-50 font-sans text-slate-900 overflow-hidden">
      
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        setActiveCalendarSubject={setActiveCalendarSubject} 
      />

      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Pass the notification count to TopNav so the bell can glow! */}
        <TopNav 
          userName={userProfile?.name} 
          userPicture={userProfile?.picture} 
          unreadCount={notifications.length}
        />

        <div className="flex-1 overflow-y-auto p-8">
          <div className="max-w-7xl mx-auto">
            {activeTab === 'dashboard' && <OverviewTab myCourses={myCourses} />}
            
            {activeTab === 'subjects' && (
              <SubjectsTab myCourses={myCourses} setMyCourses={setMyCourses} />
            )}
            
            {activeTab === 'timetable' && (
              <TimetableTab 
                myCourses={myCourses} 
                activeCalendarSubject={activeCalendarSubject} 
                setActiveCalendarSubject={setActiveCalendarSubject} 
              />
            )}

            {activeTab === 'profile' && (
              <ProfileTab userProfile={userProfile} onLogout={onLogout} />
            )}
          </div>
        </div>
      </main>

    </div>
  );
}