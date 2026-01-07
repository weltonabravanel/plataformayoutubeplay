import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Radio, Clock } from 'lucide-react';
import { formatDistanceToNow } from '../utils/motion';

const VideoCard = ({ video, isLive = false }) => {
  const navigate = useNavigate();

  const handleVideoClick = () => {
    navigate(`/watch/${video.id?.videoId || video.id}`);
  }

  const handleChannelClick = (e) => {
    e.stopPropagation();
    navigate(`/channel/${video.snippet.channelId}`);
  };

  const formatViews = (viewCount) => {
    if (!viewCount) return isLive ? 'Assistindo agora' : 'Sem visualizações';
    const num = parseInt(viewCount);
    if (num >= 1000000) {
      return `${(num / 1000000).toFixed(1)}M visualizações`;
    } else if (num >= 1000) {
      return `${(num / 1000).toFixed(1)}K visualizações`;
    }
    return `${num.toLocaleString('pt-BR')} visualizações`;
  };

  const formatDuration = (duration) => {
    if (!duration || isLive) return null;
    const match = duration.match(/PT(\d+H)?(\d+M)?(\d+S)?/);
    if (!match) return '0:00';

    const hours = (match[1] || '').replace('H', '');
    const minutes = (match[2] || '').replace('M', '');
    const seconds = (match[3] || '').replace('S', '');

    if (hours) {
      return `${hours}:${minutes.padStart(2, '0')}:${seconds.padStart(2, '0')}`;
    }
    return `${minutes || '0'}:${seconds.padStart(2, '0')}`;
  };

  const formatPublishedDate = (publishedAt) => {
    if (isLive) return 'Ao vivo';
    return formatDistanceToNow(new Date(publishedAt));
  };

  const getThumbnailUrl = () => {
    const thumbnails = video.snippet.thumbnails;
    return thumbnails.medium?.url ||
           thumbnails.high?.url ||
           thumbnails.default?.url ||
           '/placeholder-video.jpg';
  };

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className="cursor-pointer group w-full"
      onClick={handleVideoClick}
    >
      <div className="relative">
        <img
          src={getThumbnailUrl()}
          alt={video.snippet.title}
          className="w-full aspect-video object-cover rounded-lg shadow-sm group-hover:shadow-md transition-shadow"
          loading="lazy"
        />

        {isLive ? (
          <div className="absolute bottom-2 right-2 bg-red-600 text-white text-xs px-2 py-1 rounded font-bold flex items-center space-x-1">
            <Radio className="w-3 h-3" />
            <span>AO VIVO</span>
          </div>
        ) : (
          video.contentDetails && formatDuration(video.contentDetails.duration) && (
            <div className="absolute bottom-2 right-2 bg-black bg-opacity-80 text-white text-xs px-2 py-1 rounded flex items-center space-x-1">
              <Clock className="w-3 h-3" />
              <span>{formatDuration(video.contentDetails.duration)}</span>
            </div>
          )
        )}

        {/* Hover overlay for better UX */}
        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-10 transition-all duration-200 rounded-lg" />
      </div>

      <div className="flex mt-3 space-x-3">
        <div className="flex-shrink-0">
          {video.snippet.channelThumbnails?.default?.url ? (
            <img
              src={video.snippet.channelThumbnails.default.url}
              alt={video.snippet.channelTitle}
              className="w-9 h-9 rounded-full object-cover shadow-sm"
              loading="lazy"
            />
          ) : (
            <div className="w-9 h-9 bg-gradient-to-br from-red-500 to-red-600 rounded-full flex items-center justify-center shadow-sm">
              <span className="text-sm font-bold text-white">
                {video.snippet.channelTitle.charAt(0).toUpperCase()}
              </span>
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-medium text-gray-900 line-clamp-2 group-hover:text-blue-600 transition-colors leading-tight mb-1">
            {video.snippet.title}
          </h3>

          <button
            className="text-sm text-gray-600 hover:text-gray-900 cursor-pointer block mb-1 text-left"
            onClick={handleChannelClick}
          >
            {video.snippet.channelTitle}
          </button>

          <div className="flex items-center text-sm text-gray-600 space-x-1">
            <span>{formatViews(video.statistics?.viewCount)}</span>
            {!isLive && (
              <>
                <span>•</span>
                <span>{formatPublishedDate(video.snippet.publishedAt)}</span>
              </>
            )}
          </div>

          {isLive && video.statistics?.viewCount && (
            <div className="flex items-center text-xs text-red-600 mt-1 font-medium">
              <Radio className="w-3 h-3 mr-1" />
              <span>{formatViews(video.statistics.viewCount)}</span>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default VideoCard;