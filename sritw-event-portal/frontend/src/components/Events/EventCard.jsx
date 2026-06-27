// ============================================================
// EventCard - Reusable card for displaying event info
// ============================================================

import React from 'react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import CountdownTimer from '../Common/CountdownTimer';

const CATEGORY_EMOJI = {
  Technical:  '💻',
  Cultural:   '🎭',
  Sports:     '🏆',
  Workshop:   '🔧',
  Seminar:    '🎤',
  Hackathon:  '⚡',
  Other:      '📌',
};

const EventCard = ({ event }) => {
  const {
    _id, title, description, date, venue,
    category, imageUrl, registrationDeadline,
    maxParticipants, registrationCount, isRegistrationOpen
  } = event;

  const isFull = registrationCount >= maxParticipants;
  const deadlinePassed = new Date() > new Date(registrationDeadline);
  const canRegister = !isFull && !deadlinePassed;

  const defaultImages = {
    Technical:  'https://images.unsplash.com/photo-1531297484001-80022131f5a1?w=600',
    Cultural:   'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=600',
    Sports:     'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=600',
    Workshop:   'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=600',
    Seminar:    'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=600',
    Hackathon:  'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=600',
    Other:      'https://images.unsplash.com/photo-1523580494863-6f3031224c94?w=600',
  };

  const imgSrc = imageUrl || defaultImages[category] || defaultImages.Other;

  return (
    <div className="card-hover bg-white dark:bg-gray-800 rounded-2xl overflow-hidden shadow-md border border-gray-100 dark:border-gray-700 flex flex-col">
      {/* ── Banner Image ─────────────────────────────── */}
      <div className="relative h-48 overflow-hidden">
        <img
          src={imgSrc}
          alt={title}
          className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
          onError={(e) => { e.target.src = defaultImages.Other; }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />

        {/* Category badge */}
        <span className={`absolute top-3 left-3 px-2.5 py-1 rounded-full text-xs font-semibold badge-${category}`}>
          {CATEGORY_EMOJI[category]} {category}
        </span>

        {/* Status badge */}
        {isFull && (
          <span className="absolute top-3 right-3 px-2.5 py-1 bg-red-600 text-white rounded-full text-xs font-bold">
            FULL
          </span>
        )}
        {!isFull && deadlinePassed && (
          <span className="absolute top-3 right-3 px-2.5 py-1 bg-gray-600 text-white rounded-full text-xs font-bold">
            CLOSED
          </span>
        )}
        {canRegister && (
          <span className="absolute top-3 right-3 px-2.5 py-1 bg-green-600 text-white rounded-full text-xs font-bold animate-pulse">
            OPEN
          </span>
        )}
      </div>

      {/* ── Card Body ────────────────────────────────── */}
      <div className="p-5 flex flex-col flex-1">
        <h3 className="font-display font-semibold text-lg text-gray-900 dark:text-white mb-2 line-clamp-1">
          {title}
        </h3>
        <p className="text-gray-500 dark:text-gray-400 text-sm line-clamp-2 mb-4">
          {description}
        </p>

        {/* Event meta */}
        <div className="space-y-1.5 mb-4">
          <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
            <span>📅</span>
            <span>{format(new Date(date), 'dd MMM yyyy, hh:mm a')}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
            <span>📍</span>
            <span className="truncate">{venue}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
            <span>👥</span>
            <span>{registrationCount || 0} / {maxParticipants} registered</span>
          </div>
        </div>

        {/* Progress bar */}
        <div className="w-full bg-gray-100 dark:bg-gray-700 rounded-full h-1.5 mb-4">
          <div
            className={`h-1.5 rounded-full transition-all ${isFull ? 'bg-red-500' : 'bg-indigo-500'}`}
            style={{ width: `${Math.min(((registrationCount || 0) / maxParticipants) * 100, 100)}%` }}
          />
        </div>

        {/* Countdown */}
        <div className="mb-4">
          <p className="text-xs text-gray-400 dark:text-gray-500 mb-1">Event starts in:</p>
          <CountdownTimer targetDate={date} size="small" />
        </div>

        {/* Actions */}
        <div className="mt-auto flex gap-2">
          <Link
            to={`/events/${_id}`}
            className="flex-1 text-center py-2 px-4 rounded-xl text-sm font-medium border border-indigo-200 dark:border-indigo-700 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 transition-all"
          >
            View Details
          </Link>
          {canRegister && (
            <Link
              to={`/events/${_id}`}
              className="flex-1 text-center py-2 px-4 rounded-xl text-sm font-medium bg-indigo-600 hover:bg-indigo-700 text-white transition-all shadow-sm hover:shadow-md"
            >
              Register
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};

export default EventCard;
