// ============================================================
// Student Dashboard - View all registered events by student ID
// ============================================================

import React, { useState } from 'react';
import { format } from 'date-fns';
import { QRCodeSVG } from 'qrcode.react';
import toast from 'react-hot-toast';
import API from '../../utils/api';

const StudentDashboard = () => {
  const [studentId, setStudentId] = useState('');
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [selectedReg, setSelectedReg] = useState(null);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!studentId.trim()) {
      toast.error('Please enter your Student ID');
      return;
    }

    setLoading(true);
    try {
      const res = await API.get(`/registrations/student/${studentId.trim()}`);
      setRegistrations(res.data.registrations);
      setSearched(true);
      if (res.data.registrations.length === 0) {
        toast('No registrations found for this Student ID', { icon: '📭' });
      }
    } catch (err) {
      toast.error('Failed to fetch registrations');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pt-20">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-700 to-indigo-700 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="font-display text-4xl md:text-5xl font-bold text-white mb-3">
            My Events Dashboard
          </h1>
          <p className="text-white/70 text-lg">
            Enter your Student ID to view your registered events
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Search form */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-8 mb-8">
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-2xl">🎓</span>
              <input
                type="text"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value.toUpperCase())}
                placeholder="Enter your Student ID (e.g. 22B91A0501)"
                className="w-full pl-12 pr-4 py-4 text-lg rounded-xl border-2 border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:border-indigo-500 transition-all"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="px-8 py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl transition-all shadow-md hover:shadow-lg disabled:opacity-50 whitespace-nowrap"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Searching...
                </span>
              ) : 'View My Events'}
            </button>
          </form>
        </div>

        {/* Results */}
        {searched && (
          <div className="animate-fade-in">
            {registrations.length === 0 ? (
              <div className="text-center py-20">
                <div className="text-7xl mb-4">📭</div>
                <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  No Registrations Found
                </h3>
                <p className="text-gray-400">
                  No events registered under Student ID: <strong>{studentId}</strong>
                </p>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                    {registrations.length} Event{registrations.length !== 1 ? 's' : ''} Registered
                  </h2>
                  <span className="text-sm text-gray-500 dark:text-gray-400">Student ID: {studentId}</span>
                </div>

                <div className="space-y-4">
                  {registrations.map(reg => {
                    const event = reg.eventId;
                    const isPast = event && new Date(event.date) < new Date();

                    return (
                      <div
                        key={reg._id}
                        className={`bg-white dark:bg-gray-800 rounded-2xl shadow-sm border p-6 transition-all hover:shadow-md ${
                          isPast ? 'border-gray-200 dark:border-gray-700 opacity-75' : 'border-indigo-100 dark:border-indigo-800'
                        }`}
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              {isPast ? (
                                <span className="px-2 py-0.5 bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 text-xs rounded-full">Completed</span>
                              ) : (
                                <span className="px-2 py-0.5 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-xs rounded-full animate-pulse">Upcoming</span>
                              )}
                              {event?.category && (
                                <span className={`px-2 py-0.5 text-xs rounded-full badge-${event.category}`}>{event.category}</span>
                              )}
                            </div>
                            <h3 className="font-display font-bold text-lg text-gray-900 dark:text-white">
                              {event?.title || 'Event Deleted'}
                            </h3>
                            {event && (
                              <div className="flex flex-wrap gap-4 mt-2 text-sm text-gray-500 dark:text-gray-400">
                                <span>📅 {format(new Date(event.date), 'dd MMM yyyy')}</span>
                                <span>📍 {event.venue}</span>
                                <span>🕐 Registered: {format(new Date(reg.createdAt), 'dd MMM yyyy')}</span>
                              </div>
                            )}
                          </div>

                          <button
                            onClick={() => setSelectedReg(selectedReg?._id === reg._id ? null : reg)}
                            className="px-4 py-2 text-sm font-medium bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-300 rounded-xl hover:bg-indigo-100 dark:hover:bg-indigo-900/50 transition-all whitespace-nowrap"
                          >
                            {selectedReg?._id === reg._id ? 'Hide QR' : '📱 View QR'}
                          </button>
                        </div>

                        {/* Expanded QR Code */}
                        {selectedReg?._id === reg._id && (
                          <div className="mt-6 pt-6 border-t border-gray-100 dark:border-gray-700 animate-fade-in">
                            <div className="flex flex-col sm:flex-row items-center gap-6">
                              <div className="bg-white p-4 rounded-2xl shadow-md">
                                <QRCodeSVG
                                  value={JSON.stringify({
                                    token: reg.registrationToken,
                                    studentId: reg.studentId,
                                    name: reg.name,
                                    event: event?.title
                                  })}
                                  size={180}
                                />
                              </div>
                              <div className="space-y-2">
                                <h4 className="font-semibold text-gray-900 dark:text-white">Entry QR Code</h4>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Show this at the event entrance</p>
                                <div className="space-y-1 text-sm">
                                  <p className="text-gray-600 dark:text-gray-300"><strong>Name:</strong> {reg.name}</p>
                                  <p className="text-gray-600 dark:text-gray-300"><strong>ID:</strong> {reg.studentId}</p>
                                  <p className="text-gray-600 dark:text-gray-300"><strong>Branch:</strong> {reg.branch} - {reg.year}</p>
                                  <p className="text-gray-500 dark:text-gray-400 text-xs break-all mt-2">
                                    Token: {reg.registrationToken}
                                  </p>
                                </div>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        )}

        {/* Tip */}
        {!searched && (
          <div className="text-center py-16">
            <div className="text-7xl mb-4">🎯</div>
            <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2">
              View Your Registrations
            </h3>
            <p className="text-gray-400 max-w-md mx-auto">
              Enter your unique Student ID above to see all events you've registered for,
              and access your QR codes for entry.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentDashboard;
