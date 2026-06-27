// ============================================================
// Home Page - Landing page with hero section and featured events
// ============================================================

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../../utils/api';
import EventCard from '../Events/EventCard';

const stats = [
  { label: 'Events This Year', value: '50+', icon: '🎯' },
  { label: 'Student Participants', value: '2000+', icon: '👩‍🎓' },
  { label: 'Departments', value: '8', icon: '🏛️' },
  { label: 'Awards Won', value: '30+', icon: '🏆' },
];

const HomePage = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const res = await API.get('/events?upcoming=true');
        setEvents(res.data.events.slice(0, 3)); // Show 3 featured events
      } catch (err) {
        console.error('Failed to fetch events:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchEvents();
  }, []);

  return (
    <div className="dark:bg-gray-950 min-h-screen">

      {/* ── Hero Section ──────────────────────────────────── */}
      <section className="hero-bg relative overflow-hidden min-h-screen flex items-center">
        {/* Decorative blobs */}
        <div className="absolute top-20 right-10 w-96 h-96 bg-purple-500 rounded-full opacity-20 blur-3xl floating" />
        <div className="absolute bottom-20 left-10 w-64 h-64 bg-indigo-400 rounded-full opacity-20 blur-3xl floating" style={{ animationDelay: '1.5s' }} />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16">
          <div className="text-center">
            {/* College badge */}
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-4 py-2 text-white/80 text-sm mb-8 animate-fade-in">
              <span>🎓</span>
              <span>Sumathi Reddy Institute of Technology for Women</span>
            </div>

            <h1 className="font-display text-5xl md:text-7xl font-bold text-white leading-tight mb-6 animate-slide-up">
              SRITW
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-amber-300 to-pink-400">
                Event Portal
              </span>
            </h1>

            <p className="text-xl md:text-2xl text-white/70 max-w-2xl mx-auto mb-10 animate-slide-up" style={{ animationDelay: '0.2s' }}>
              Discover, register, and participate in amazing college events.
              Your journey to unforgettable memories starts here.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center animate-slide-up" style={{ animationDelay: '0.3s' }}>
              <Link
                to="/events"
                className="px-8 py-4 bg-white text-indigo-700 font-semibold rounded-2xl hover:bg-gray-50 transition-all shadow-lg hover:shadow-xl hover:scale-105 text-lg"
              >
                🔍 Browse Events
              </Link>
              <Link
                to="/dashboard"
                className="px-8 py-4 glass text-white font-semibold rounded-2xl hover:bg-white/20 transition-all text-lg"
              >
                📋 My Dashboard
              </Link>
            </div>
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-20">
            {stats.map((stat, i) => (
              <div
                key={i}
                className="glass rounded-2xl p-6 text-center animate-fade-in"
                style={{ animationDelay: `${0.4 + i * 0.1}s` }}
              >
                <div className="text-3xl mb-2">{stat.icon}</div>
                <div className="text-3xl font-bold text-white font-display">{stat.value}</div>
                <div className="text-white/60 text-sm mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Wave divider */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 60" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 60L1440 60L1440 0C1440 0 1080 60 720 60C360 60 0 0 0 0L0 60Z"
              className="fill-gray-50 dark:fill-gray-950" />
          </svg>
        </div>
      </section>

      {/* ── Featured Events ───────────────────────────────── */}
      <section className="py-20 bg-gray-50 dark:bg-gray-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <span className="inline-block bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 px-4 py-1.5 rounded-full text-sm font-semibold mb-4">
              ⚡ Upcoming Events
            </span>
            <h2 className="font-display text-4xl font-bold text-gray-900 dark:text-white">
              Don't Miss Out!
            </h2>
            <p className="text-gray-500 dark:text-gray-400 mt-3 max-w-xl mx-auto">
              Register for these exciting upcoming events at SRITW
            </p>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1, 2, 3].map(i => (
                <div key={i} className="bg-white dark:bg-gray-800 rounded-2xl overflow-hidden shadow-md">
                  <div className="shimmer-loading h-48" />
                  <div className="p-5 space-y-3">
                    <div className="shimmer-loading h-5 rounded w-3/4" />
                    <div className="shimmer-loading h-4 rounded w-full" />
                    <div className="shimmer-loading h-4 rounded w-2/3" />
                  </div>
                </div>
              ))}
            </div>
          ) : events.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {events.map(event => (
                <EventCard key={event._id} event={event} />
              ))}
            </div>
          ) : (
            <div className="text-center py-20">
              <div className="text-6xl mb-4">📭</div>
              <p className="text-gray-500 dark:text-gray-400">No upcoming events right now. Check back soon!</p>
            </div>
          )}

          <div className="text-center mt-12">
            <Link
              to="/events"
              className="inline-flex items-center gap-2 px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl transition-all shadow-md hover:shadow-lg"
            >
              View All Events
              <span>→</span>
            </Link>
          </div>
        </div>
      </section>

      {/* ── How it Works ──────────────────────────────────── */}
      <section className="py-20 bg-white dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="font-display text-4xl font-bold text-gray-900 dark:text-white">
              How It Works
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { step: '01', icon: '🔍', title: 'Browse Events', desc: 'Explore all upcoming college events filtered by category, date, or keyword.' },
              { step: '02', icon: '📝', title: 'Register', desc: 'Fill in your Student ID, name, branch and year to register instantly.' },
              { step: '03', icon: '📱', title: 'Get QR Code', desc: 'Receive a unique QR code for entry verification at the event.' },
            ].map((item, i) => (
              <div key={i} className="relative text-center p-8 rounded-2xl bg-gray-50 dark:bg-gray-800 card-hover">
                <div className="text-6xl mb-4">{item.icon}</div>
                <div className="absolute top-4 right-4 text-6xl font-display font-bold text-indigo-100 dark:text-indigo-900 opacity-60">
                  {item.step}
                </div>
                <h3 className="font-display font-bold text-xl text-gray-900 dark:text-white mb-3">{item.title}</h3>
                <p className="text-gray-500 dark:text-gray-400">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Footer ────────────────────────────────────────── */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center">
              <span className="text-white font-bold text-sm">S</span>
            </div>
            <span className="font-display font-bold text-xl">SRITW Event Portal</span>
          </div>
          <p className="text-gray-400 text-sm">
            © 2024 Sumathi Reddy Institute of Technology for Women. Built with ❤️ for SRITW Students.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default HomePage;
