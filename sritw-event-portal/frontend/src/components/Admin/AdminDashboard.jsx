// ============================================================
// Admin Dashboard - Manage events and view registrations
// ============================================================

import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import API from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import AdminEventForm from './AdminEventForm';

const AdminDashboard = () => {
  const [events, setEvents] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editEvent, setEditEvent] = useState(null);
  const [activeTab, setActiveTab] = useState('events');
  const [selectedEventRegs, setSelectedEventRegs] = useState([]);
  const [selectedEventId, setSelectedEventId] = useState(null);
  const [regsLoading, setRegsLoading] = useState(false);
  const { logout } = useAuth();
  const navigate = useNavigate();

  const fetchData = async () => {
    try {
      setLoading(true);
      const [eventsRes, statsRes] = await Promise.all([
        API.get('/events/admin/all'),
        API.get('/registrations/stats/overview')
      ]);
      setEvents(eventsRes.data.events);
      setStats(statsRes.data.stats);
    } catch (err) {
      if (err.response?.status === 401) {
        toast.error('Session expired, please login again');
        navigate('/admin/login');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleDelete = async (eventId, title) => {
    if (!window.confirm(`Delete "${title}" and all its registrations?`)) return;
    try {
      await API.delete(`/events/${eventId}`);
      toast.success('Event deleted');
      fetchData();
    } catch {
      toast.error('Failed to delete event');
    }
  };

  const handleViewRegistrations = async (eventId) => {
    setSelectedEventId(eventId);
    setRegsLoading(true);
    setActiveTab('registrations');
    try {
      const res = await API.get(`/registrations/event/${eventId}`);
      setSelectedEventRegs(res.data.registrations);
    } catch {
      toast.error('Failed to load registrations');
    } finally {
      setRegsLoading(false);
    }
  };

  const handleDownloadCSV = (eventId) => {
    const token = localStorage.getItem('adminToken');
    window.open(`/api/registrations/csv/${eventId}?token=${token}`, '_blank');
    // Note: For production, handle auth properly in CSV download
    toast.success('CSV download started');
    // Direct link with auth header workaround:
    fetch(`/api/registrations/csv/${eventId}`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => res.blob())
      .then(blob => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `registrations_${eventId}.csv`;
        a.click();
        window.URL.revokeObjectURL(url);
      })
      .catch(() => toast.error('CSV download failed'));
  };

  const statCards = [
    { label: 'Total Events', value: stats.totalEvents || 0, icon: '🎯', color: 'from-blue-500 to-indigo-600' },
    { label: 'Total Registrations', value: stats.totalRegistrations || 0, icon: '👥', color: 'from-purple-500 to-pink-600' },
    { label: 'Upcoming Events', value: stats.upcomingEvents || 0, icon: '⏳', color: 'from-green-500 to-emerald-600' },
    { label: 'Categories', value: '7', icon: '🏷️', color: 'from-amber-500 to-orange-600' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pt-16">
      {/* Header */}
      <div className="bg-gradient-to-r from-gray-900 to-indigo-900 py-10 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="font-display text-3xl font-bold text-white">Admin Dashboard</h1>
            <p className="text-white/60 mt-1">Manage SRITW events and registrations</p>
          </div>
          <button
            onClick={() => { setShowForm(true); setEditEvent(null); }}
            className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all flex items-center gap-2"
          >
            <span>➕</span> Add Event
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {statCards.map((s, i) => (
            <div key={i} className={`bg-gradient-to-br ${s.color} rounded-2xl p-5 text-white shadow-md card-hover`}>
              <div className="text-3xl mb-2">{s.icon}</div>
              <div className="text-3xl font-bold font-display">{s.value}</div>
              <div className="text-white/80 text-sm">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b border-gray-200 dark:border-gray-700">
          {['events', 'registrations'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-5 py-3 text-sm font-semibold capitalize transition-all border-b-2 -mb-px ${
                activeTab === tab
                  ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                  : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400'
              }`}
            >
              {tab === 'events' ? `📋 Events (${events.length})` : `👥 Registrations`}
            </button>
          ))}
        </div>

        {/* Events Tab */}
        {activeTab === 'events' && (
          loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map(i => (
                <div key={i} className="shimmer-loading h-20 rounded-2xl" />
              ))}
            </div>
          ) : events.length === 0 ? (
            <div className="text-center py-20">
              <div className="text-7xl mb-4">📭</div>
              <p className="text-gray-500 dark:text-gray-400 mb-6">No events yet. Add your first event!</p>
              <button onClick={() => setShowForm(true)}
                className="px-6 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-all">
                ➕ Add Event
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {events.map(event => (
                <div key={event._id}
                  className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4 hover:shadow-md transition-all">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`px-2 py-0.5 text-xs rounded-full badge-${event.category}`}>{event.category}</span>
                      {new Date(event.date) < new Date() && (
                        <span className="px-2 py-0.5 bg-gray-100 dark:bg-gray-700 text-gray-500 text-xs rounded-full">Past</span>
                      )}
                    </div>
                    <h3 className="font-semibold text-gray-900 dark:text-white truncate">{event.title}</h3>
                    <div className="flex flex-wrap gap-3 mt-1 text-xs text-gray-500 dark:text-gray-400">
                      <span>📅 {format(new Date(event.date), 'dd MMM yyyy')}</span>
                      <span>📍 {event.venue}</span>
                      <span>👥 {event.registrationCount || 0}/{event.maxParticipants}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => handleViewRegistrations(event._id)}
                      className="px-3 py-1.5 text-xs font-medium bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-300 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-all"
                    >
                      👁️ Registrations
                    </button>
                    <button
                      onClick={() => handleDownloadCSV(event._id)}
                      className="px-3 py-1.5 text-xs font-medium bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-300 rounded-lg hover:bg-green-100 dark:hover:bg-green-900/50 transition-all"
                    >
                      📥 CSV
                    </button>
                    <button
                      onClick={() => { setEditEvent(event); setShowForm(true); }}
                      className="px-3 py-1.5 text-xs font-medium bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-300 rounded-lg hover:bg-amber-100 dark:hover:bg-amber-900/50 transition-all"
                    >
                      ✏️ Edit
                    </button>
                    <button
                      onClick={() => handleDelete(event._id, event.title)}
                      className="px-3 py-1.5 text-xs font-medium bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-300 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/50 transition-all"
                    >
                      🗑️ Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )
        )}

        {/* Registrations Tab */}
        {activeTab === 'registrations' && (
          <div>
            {!selectedEventId ? (
              <div className="text-center py-16">
                <div className="text-7xl mb-4">👆</div>
                <p className="text-gray-500 dark:text-gray-400">
                  Click "👁️ Registrations" on an event above to view participants
                </p>
              </div>
            ) : regsLoading ? (
              <div className="space-y-3">
                {[1, 2, 3, 4].map(i => <div key={i} className="shimmer-loading h-14 rounded-xl" />)}
              </div>
            ) : selectedEventRegs.length === 0 ? (
              <div className="text-center py-16">
                <div className="text-6xl mb-4">📭</div>
                <p className="text-gray-500 dark:text-gray-400">No registrations for this event yet</p>
              </div>
            ) : (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-gray-900 dark:text-white">
                    {selectedEventRegs.length} Registrations
                  </h3>
                  <button
                    onClick={() => handleDownloadCSV(selectedEventId)}
                    className="px-4 py-2 text-sm bg-green-600 text-white rounded-xl hover:bg-green-700 transition-all font-medium"
                  >
                    📥 Download CSV
                  </button>
                </div>

                {/* Table */}
                <div className="overflow-x-auto rounded-2xl border border-gray-200 dark:border-gray-700">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-gray-50 dark:bg-gray-800 text-gray-600 dark:text-gray-400">
                        {['#', 'Student ID', 'Name', 'Branch', 'Year', 'Email', 'Registered'].map(h => (
                          <th key={h} className="px-4 py-3 text-left font-semibold whitespace-nowrap">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {selectedEventRegs.map((reg, i) => (
                        <tr key={reg._id}
                          className="border-t border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                          <td className="px-4 py-3 text-gray-400">{i + 1}</td>
                          <td className="px-4 py-3 font-mono font-semibold text-indigo-600 dark:text-indigo-400">{reg.studentId}</td>
                          <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">{reg.name}</td>
                          <td className="px-4 py-3 text-gray-600 dark:text-gray-300">{reg.branch}</td>
                          <td className="px-4 py-3 text-gray-600 dark:text-gray-300">{reg.year}</td>
                          <td className="px-4 py-3 text-gray-500 dark:text-gray-400">{reg.email}</td>
                          <td className="px-4 py-3 text-gray-400 whitespace-nowrap">
                            {format(new Date(reg.createdAt), 'dd MMM, HH:mm')}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Add/Edit Event Modal */}
      {showForm && (
        <AdminEventForm
          event={editEvent}
          onClose={() => { setShowForm(false); setEditEvent(null); }}
          onSave={() => { fetchData(); setShowForm(false); setEditEvent(null); }}
        />
      )}
    </div>
  );
};

export default AdminDashboard;
