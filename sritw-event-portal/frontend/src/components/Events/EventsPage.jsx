// ============================================================
// Events Page - All events with search and filter
// ============================================================

import React, { useState, useEffect } from 'react';
import API from '../../utils/api';
import EventCard from './EventCard';

const CATEGORIES = ['All', 'Technical', 'Cultural', 'Sports', 'Workshop', 'Seminar', 'Hackathon', 'Other'];

const EventsPage = () => {
  const [events, setEvents] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [upcomingOnly, setUpcomingOnly] = useState(false);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        setLoading(true);
        const res = await API.get('/events');
        setEvents(res.data.events);
        setFiltered(res.data.events);
      } catch (err) {
        console.error('Failed to fetch events:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchEvents();
  }, []);

  // Apply filters whenever search/category/upcoming changes
  useEffect(() => {
    let result = [...events];

    if (category !== 'All') {
      result = result.filter(e => e.category === category);
    }

    if (search.trim()) {
      const s = search.toLowerCase();
      result = result.filter(e =>
        e.title.toLowerCase().includes(s) ||
        e.description.toLowerCase().includes(s) ||
        e.venue.toLowerCase().includes(s)
      );
    }

    if (upcomingOnly) {
      result = result.filter(e => new Date(e.date) > new Date());
    }

    setFiltered(result);
  }, [search, category, upcomingOnly, events]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pt-20">
      {/* ── Page Header ───────────────────────────────────── */}
      <div className="bg-gradient-to-r from-indigo-700 to-purple-700 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="font-display text-4xl md:text-5xl font-bold text-white mb-3">
            College Events
          </h1>
          <p className="text-white/70 text-lg">
            Explore and register for upcoming SRITW events
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">

        {/* ── Search & Filters ──────────────────────────── */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-5 mb-8">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search input */}
            <div className="relative flex-1">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
              <input
                type="text"
                placeholder="Search events by name, venue..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
              />
            </div>

            {/* Upcoming toggle */}
            <label className="flex items-center gap-2 cursor-pointer whitespace-nowrap">
              <div
                onClick={() => setUpcomingOnly(!upcomingOnly)}
                className={`relative w-12 h-6 rounded-full transition-colors ${upcomingOnly ? 'bg-indigo-600' : 'bg-gray-300 dark:bg-gray-600'}`}
              >
                <span className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${upcomingOnly ? 'translate-x-6' : ''}`} />
              </div>
              <span className="text-sm text-gray-600 dark:text-gray-300 font-medium">Upcoming only</span>
            </label>
          </div>

          {/* Category pills */}
          <div className="flex flex-wrap gap-2 mt-4">
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                  category === cat
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Results count */}
        <p className="text-gray-500 dark:text-gray-400 text-sm mb-6">
          {loading ? 'Loading...' : `Showing ${filtered.length} event${filtered.length !== 1 ? 's' : ''}`}
        </p>

        {/* ── Events Grid ───────────────────────────────── */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="bg-white dark:bg-gray-800 rounded-2xl overflow-hidden shadow-md">
                <div className="shimmer-loading h-48" />
                <div className="p-5 space-y-3">
                  <div className="shimmer-loading h-5 rounded w-3/4" />
                  <div className="shimmer-loading h-4 rounded" />
                  <div className="shimmer-loading h-4 rounded w-2/3" />
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map(event => (
              <EventCard key={event._id} event={event} />
            ))}
          </div>
        ) : (
          <div className="text-center py-24">
            <div className="text-7xl mb-6">🔍</div>
            <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2">No Events Found</h3>
            <p className="text-gray-400">Try adjusting your search or filter options</p>
            <button
              onClick={() => { setSearch(''); setCategory('All'); setUpcomingOnly(false); }}
              className="mt-6 px-6 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-all"
            >
              Clear Filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default EventsPage;
