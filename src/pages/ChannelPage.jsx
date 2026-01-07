import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import VideoCard from '../components/VideoCard';
import { getChannelDetails, getChannelVideos } from '../services/ApiService';
import { Bell, Share, MoreHorizontal, Play, Users } from 'lucide-react';
import { motion } from 'framer-motion';

const ChannelPage = () => {
  const { channelId } = useParams();
  const [channel, setChannel] = useState(null);
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('videos');

  useEffect(() => {
    const fetchChannelData = async () => {
      setLoading(true);
      try {
        const [channelData, channelVideos] = await Promise.all([
          getChannelDetails(channelId),
          getChannelVideos(channelId, 50)
        ]);
        setChannel(channelData);
        setVideos(channelVideos);
      } catch (error) {
        console.error('Error fetching channel data:', error);
      } finally {
        setLoading(false);
      }
    };

    if (channelId) {
      fetchChannelData();
    }
  }, [channelId]);

  const formatSubscribers = (count) => {
    if (!count) return '0 inscritos';
    const num = parseInt(count);
    if (num >= 1000000) {
      return `${(num / 1000000).toFixed(1)}M inscritos`;
    } else if (num >= 1000) {
      return `${(num / 1000).toFixed(1)}K inscritos`;
    }
    return `${num.toLocaleString('pt-BR')} inscritos`;
  };

  const formatVideoCount = (count) => {
    if (!count) return '0 vídeos';
    const num = parseInt(count);
    return `${num.toLocaleString('pt-BR')} vídeos`;
  };

  const tabs = [
    { id: 'videos', label: 'Vídeos', icon: Play },
    { id: 'about', label: 'Sobre', icon: Users }
  ];

  if (loading) {
    return (
      <div className="p-4 sm:p-6 pt-20">
        <div className="animate-pulse">
          <div className="h-48 bg-gray-300 rounded-lg mb-6"></div>
          <div className="flex items-center space-x-4 mb-6">
            <div className="w-20 h-20 bg-gray-300 rounded-full"></div>
            <div className="flex-1">
              <div className="h-6 bg-gray-300 rounded mb-2"></div>
              <div className="h-4 bg-gray-300 rounded w-1/3"></div>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {Array.from({ length: 12 }).map((_, index) => (
              <div key={index} className="animate-pulse">
                <div className="bg-gray-300 aspect-video rounded-lg mb-3"></div>
                <div className="h-4 bg-gray-300 rounded mb-2"></div>
                <div className="h-3 bg-gray-300 rounded w-3/4"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!channel) {
    return (
      <div className="p-4 sm:p-6 pt-20 text-center">
        <h2 className="text-xl font-semibold text-gray-600">Canal não encontrado</h2>
        <p className="text-gray-500 mt-2">O canal pode ter sido removido ou não está disponível.</p>
      </div>
    );
  }

  return (
    <motion.div 
      className="pt-16"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      {/* Channel Banner */}
      <div className="relative h-48 sm:h-64 bg-gradient-to-r from-red-500 to-red-600 overflow-hidden">
        {channel.brandingSettings?.image?.bannerExternalUrl && (
          <img
            src={channel.brandingSettings.image.bannerExternalUrl}
            alt="Banner do canal"
            className="w-full h-full object-cover"
          />
        )}
        <div className="absolute inset-0 bg-black bg-opacity-20"></div>
      </div>

      {/* Channel Info */}
      <div className="p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-4 sm:space-y-0 sm:space-x-6 mb-6">
          <div className="flex items-center space-x-4">
            <div className="w-20 h-20 bg-gradient-to-br from-red-500 to-red-600 rounded-full flex items-center justify-center shadow-lg">
              {channel.snippet.thumbnails?.high?.url ? (
                <img
                  src={channel.snippet.thumbnails.high.url}
                  alt={channel.snippet.title}
                  className="w-full h-full rounded-full object-cover"
                />
              ) : (
                <span className="text-2xl font-bold text-white">
                  {channel.snippet.title.charAt(0).toUpperCase()}
                </span>
              )}
            </div>
            
            <div className="sm:hidden">
              <h1 className="text-xl font-bold text-gray-900">{channel.snippet.title}</h1>
              <div className="flex items-center space-x-2 text-sm text-gray-600 mt-1">
                <span>{formatSubscribers(channel.statistics?.subscriberCount)}</span>
                <span>•</span>
                <span>{formatVideoCount(channel.statistics?.videoCount)}</span>
              </div>
            </div>
          </div>
          
          <div className="flex-1 hidden sm:block">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">{channel.snippet.title}</h1>
            <div className="flex items-center space-x-4 text-sm text-gray-600 mb-2">
              <span>{formatSubscribers(channel.statistics?.subscriberCount)}</span>
              <span>•</span>
              <span>{formatVideoCount(channel.statistics?.videoCount)}</span>
            </div>
            {channel.snippet.description && (
              <p className="text-sm text-gray-700 line-clamp-2">
                {channel.snippet.description}
              </p>
            )}
          </div>
          
          <div className="flex items-center space-x-2 w-full sm:w-auto">
            <button className="flex-1 sm:flex-none bg-red-600 text-white px-6 py-2 rounded-full font-medium hover:bg-red-700 transition-colors flex items-center justify-center space-x-2">
              <Bell className="w-4 h-4" />
              <span>Inscrever-se</span>
            </button>
            
            <button className="p-2 bg-gray-100 rounded-full hover:bg-gray-200 transition-colors">
              <Share className="w-5 h-5" />
            </button>
            
            <button className="p-2 bg-gray-100 rounded-full hover:bg-gray-200 transition-colors">
              <MoreHorizontal className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Mobile description */}
        <div className="sm:hidden mb-6">
          {channel.snippet.description && (
            <p className="text-sm text-gray-700 line-clamp-3">
              {channel.snippet.description}
            </p>
          )}
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200 mb-6">
          <nav className="flex space-x-8 overflow-x-auto">
            {tabs.map((tab) => {
              const IconComponent = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 py-3 px-1 border-b-2 font-medium text-sm whitespace-nowrap transition-colors ${
                    activeTab === tab.id
                      ? 'border-red-600 text-red-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <IconComponent className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Tab Content */}
        {activeTab === 'videos' && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">Vídeos do canal</h2>
              <span className="text-sm text-gray-600">
                {videos.length} de {formatVideoCount(channel.statistics?.videoCount)}
              </span>
            </div>
            
            <motion.div
              className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              {videos.map((video, index) => {
                const isLive = video.snippet?.liveBroadcastContent === 'live' ||
                              video.liveStreamingDetails?.actualStartTime;
                
                return (
                  <motion.div
                    key={video.id?.videoId || video.id || `video-${index}`}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: Math.min(index * 0.02, 0.5) }}
                  >
                    <VideoCard video={video} isLive={isLive} />
                  </motion.div>
                );
              })}
            </motion.div>
            
            {videos.length === 0 && (
              <div className="text-center py-12">
                <Play className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-600 mb-2">Nenhum vídeo encontrado</h3>
                <p className="text-gray-500">Este canal ainda não possui vídeos públicos.</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'about' && (
          <div className="max-w-4xl">
            <div className="bg-gray-50 rounded-lg p-6">
              <h3 className="text-lg font-semibold mb-4">Sobre o canal</h3>
              
              <div className="space-y-4">
                {channel.snippet.description ? (
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Descrição</h4>
                    <p className="text-gray-700 whitespace-pre-wrap">{channel.snippet.description}</p>
                  </div>
                ) : (
                  <p className="text-gray-500">Nenhuma descrição disponível.</p>
                )}
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-gray-200">
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Estatísticas</h4>
                    <div className="space-y-2 text-sm text-gray-600">
                      <div className="flex justify-between">
                        <span>Inscritos:</span>
                        <span>{formatSubscribers(channel.statistics?.subscriberCount)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Vídeos:</span>
                        <span>{formatVideoCount(channel.statistics?.videoCount)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Visualizações:</span>
                        <span>{parseInt(channel.statistics?.viewCount || 0).toLocaleString('pt-BR')}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Informações</h4>
                    <div className="space-y-2 text-sm text-gray-600">
                      <div className="flex justify-between">
                        <span>Criado em:</span>
                        <span>{new Date(channel.snippet.publishedAt).toLocaleDateString('pt-BR')}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>País:</span>
                        <span>{channel.snippet.country || 'Não informado'}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default ChannelPage;