// ============================================================
// Event Detail Page - Full event info + registration form
// ============================================================

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { QRCodeSVG } from 'qrcode.react';
import API from '../../utils/api';
import CountdownTimer from '../Common/CountdownTimer';

const BRANCHES = ['CSE', 'ECE', 'EEE', 'MECH', 'CIVIL', 'IT', 'AIDS', 'AIML', 'Other'];
const YEARS = ['1st Year', '2nd Year', '3rd Year', '4th Year'];

const EventDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [registered, setRegistered] = useState(null); // stores registration result
  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({
    studentId: '', name: '', branch: '', year: '', email: '', phone: ''
  });

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const res = await API.get(`/events/${id}`);
        setEvent(res.data.event);
      } catch {
        toast.error('Event not found');
        navigate('/events');
      } finally {
        setLoading(false);
      }
    };
    fetchEvent();
  }, [id, navigate]);

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.studentId || !form.name || !form.branch || !form.year || !form.email) {
      toast.error('Please fill all required fields');
      return;
    }

    setSubmitting(true);
    try {
      const res = await API.post('/registrations/register', {
        eventId: id,
        ...form
      });
      setRegistered(res.data.registration);
      toast.success('🎉 Registration successful!');
      setShowForm(false);
    } catch (err) {
      const msg = err.response?.data?.error || 'Registration failed. Please try again.';
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center dark:bg-gray-950">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-gray-500 dark:text-gray-400">Loading event...</p>
        </div>
      </div>
    );
  }

  if (!event) return null;

  const isFull = (event.registrationCount || 0) >= event.maxParticipants;
  const deadlinePassed = new Date() > new Date(event.registrationDeadline);
  const canRegister = !isFull && !deadlinePassed;

  const defaultImages = {
    Technical: 'https://images.unsplash.com/photo-1531297484001-80022131f5a1?w=1200',
    Cultural:  'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=1200',
    Sports:    'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=1200',
    Hackathon: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=1200',
    Workshop:  'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=1200',
    Seminar:   'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200',
    Other:     'https://images.unsplash.com/photo-1523580494863-6f3031224c94?w=1200',
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pt-16">
      {/* ── Banner ────────────────────────────────────────── */}
      <div className="relative h-72 md:h-96 overflow-hidden">
        <img
          src={event.imageUrl || defaultImages[event.category] || defaultImages.Other}
          alt={event.title}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
        <div className="absolute bottom-8 left-0 right-0 px-4 sm:px-8 max-w-7xl mx-auto">
          <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold badge-${event.category} mb-3`}>
            {event.category}
          </span>
          <h1 className="font-display text-3xl md:text-5xl font-bold text-white">{event.title}</h1>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* ── Left: Event Details ───────────────────────── */}
          <div className="lg:col-span-2 space-y-6">
            {/* About */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
              <h2 className="font-display font-bold text-xl text-gray-900 dark:text-white mb-4">About This Event</h2>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed">{event.description}</p>
            </div>

            {/* Meta info */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
              <h2 className="font-display font-bold text-xl text-gray-900 dark:text-white mb-4">Event Details</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { icon: '📅', label: 'Date & Time', value: format(new Date(event.date), 'EEEE, dd MMMM yyyy') + ` at ${event.time}` },
                  { icon: '📍', label: 'Venue', value: event.venue },
                  { icon: '🏷️', label: 'Category', value: event.category },
                  { icon: '👥', label: 'Organizer', value: event.organizer },
                  { icon: '🎯', label: 'Max Participants', value: `${event.maxParticipants} students` },
                  { icon: '⏰', label: 'Registration Deadline', value: format(new Date(event.registrationDeadline), 'dd MMM yyyy') },
                ].map((item, i) => (
                  <div key={i} className="flex items-start gap-3 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
                    <span className="text-xl">{item.icon}</span>
                    <div>
                      <p className="text-xs text-gray-400 dark:text-gray-500 font-medium">{item.label}</p>
                      <p className="text-sm font-semibold text-gray-900 dark:text-white">{item.value}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Tags */}
            {event.tags?.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {event.tags.map(tag => (
                  <span key={tag} className="px-3 py-1 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-300 rounded-full text-sm font-medium">
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* ── Right: Countdown + Register ───────────────── */}
          <div className="space-y-6">
            {/* Countdown */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
              <h3 className="font-semibold text-gray-700 dark:text-gray-300 mb-4 text-sm uppercase tracking-wide">
                Event starts in
              </h3>
              <CountdownTimer targetDate={event.date} />
            </div>

            {/* Registration status */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
              <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400 mb-2">
                <span>Registrations</span>
                <span>{event.registrationCount || 0} / {event.maxParticipants}</span>
              </div>
              <div className="w-full bg-gray-100 dark:bg-gray-700 rounded-full h-2 mb-6">
                <div
                  className={`h-2 rounded-full ${isFull ? 'bg-red-500' : 'bg-indigo-500'}`}
                  style={{ width: `${Math.min(((event.registrationCount || 0) / event.maxParticipants) * 100, 100)}%` }}
                />
              </div>

              {/* Registration success */}
              {registered ? (
                <div className="text-center">
                  <div className="text-4xl mb-3">🎉</div>
                  <h3 className="font-bold text-green-600 dark:text-green-400 mb-2">You're Registered!</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">Show this QR at the event</p>
                  <div className="flex justify-center bg-white p-3 rounded-xl inline-block">
                    <QRCodeSVG
                      value={JSON.stringify({ token: registered.registrationToken, name: registered.name, event: event.title })}
                      size={160}
                    />
                  </div>
                  <p className="text-xs text-gray-400 dark:text-gray-500 mt-3">Token: {registered.registrationToken}</p>
                </div>
              ) : canRegister ? (
                <>
                  {!showForm ? (
                    <button
                      onClick={() => setShowForm(true)}
                      className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl transition-all shadow-md hover:shadow-lg"
                    >
                      Register for this Event
                    </button>
                  ) : (
                    <form onSubmit={handleSubmit} className="space-y-3">
                      <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Fill Your Details</h3>
                      {[
                        { name: 'studentId', placeholder: 'Student ID (e.g. 22B91A0501)', label: 'Student ID *' },
                        { name: 'name', placeholder: 'Full Name', label: 'Full Name *' },
                        { name: 'email', placeholder: 'Email Address', label: 'Email *', type: 'email' },
                        { name: 'phone', placeholder: 'Phone Number', label: 'Phone (optional)' },
                      ].map(field => (
                        <div key={field.name}>
                          <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">{field.label}</label>
                          <input
                            type={field.type || 'text'}
                            name={field.name}
                            value={form[field.name]}
                            onChange={handleChange}
                            placeholder={field.placeholder}
                            className="w-full px-3 py-2.5 text-sm rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          />
                        </div>
                      ))}

                      <div>
                        <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">Branch *</label>
                        <select
                          name="branch"
                          value={form.branch}
                          onChange={handleChange}
                          className="w-full px-3 py-2.5 text-sm rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        >
                          <option value="">Select Branch</option>
                          {BRANCHES.map(b => <option key={b} value={b}>{b}</option>)}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">Year *</label>
                        <select
                          name="year"
                          value={form.year}
                          onChange={handleChange}
                          className="w-full px-3 py-2.5 text-sm rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        >
                          <option value="">Select Year</option>
                          {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
                        </select>
                      </div>

                      <div className="flex gap-2 pt-2">
                        <button
                          type="button"
                          onClick={() => setShowForm(false)}
                          className="flex-1 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-300 text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-700 transition-all"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={submitting}
                          className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {submitting ? 'Registering...' : 'Confirm Registration'}
                        </button>
                      </div>
                    </form>
                  )}
                </>
              ) : (
                <div className="text-center py-4">
                  <div className="text-4xl mb-2">{isFull ? '😔' : '⏰'}</div>
                  <p className="font-semibold text-gray-700 dark:text-gray-300">
                    {isFull ? 'Event is fully booked' : 'Registration closed'}
                  </p>
                  <p className="text-sm text-gray-400 mt-1">
                    {isFull ? 'All slots have been filled' : `Deadline was ${format(new Date(event.registrationDeadline), 'dd MMM yyyy')}`}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventDetailPage;
