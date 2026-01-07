import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import VideoPlayer from '../components/VideoPlayer';
import VideoCard from '../components/VideoCard';
import { getVideoDetails, getRelatedVideos, getVideoComments, getCommentReplies } from '../services/ApiService';
import { 
    ThumbsUp, 
    ThumbsDown, 
    Share, 
    Download, 
    MoreHorizontal, 
    Radio, 
    MessageCircle, 
    ChevronDown, 
    ChevronUp, 
    Send, 
    Heart,
    Zap // Importei um ícone alternativo para demonstração, mas usarei MessageCircle ou um componente de ícone de WhatsApp se disponível
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const VideoPage = () => {
    const { videoId } = useParams();
    const navigate = useNavigate();
    const [video, setVideo] = useState(null);
    const [relatedVideos, setRelatedVideos] = useState([]);
    const [comments, setComments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [commentsLoading, setCommentsLoading] = useState(false);
    const [showDescription, setShowDescription] = useState(false);
    const [isLive, setIsLive] = useState(false);
    const [commentSortOrder, setCommentSortOrder] = useState('relevance');
    const [newComment, setNewComment] = useState('');
    const [expandedReplies, setExpandedReplies] = useState(new Set());
    const [replyingTo, setReplyingTo] = useState(null);
    const [replyText, setReplyText] = useState('');
    const [likedComments, setLikedComments] = useState(new Set());
    const [dislikedComments, setDislikedComments] = useState(new Set());

    // Novos Estados para os Botões de Interação
    const [isSubscribed, setIsSubscribed] = useState(false); 
    const [isLiked, setIsLiked] = useState(false); 
    const [isDisliked, setIsDisliked] = useState(false); 

    useEffect(() => {
        const fetchVideoData = async () => {
            setLoading(true);
            try {
                const [videoData, related] = await Promise.all([
                    getVideoDetails(videoId),
                    getRelatedVideos(videoId, 20)
                ]);

                setVideo(videoData);
                setRelatedVideos(related);

                const liveStatus = videoData?.snippet?.liveBroadcastContent === 'live' ||
                                   videoData?.liveStreamingDetails?.actualStartTime;
                setIsLive(liveStatus);

            } catch (error) {
                console.error('Error fetching video data:', error);
            } finally {
                setLoading(false);
            }
        };

        if (videoId) {
            fetchVideoData();
        }
    }, [videoId]);

    useEffect(() => {
        const fetchComments = async () => {
            if (!videoId) return;
            
            setCommentsLoading(true);
            try {
                const commentsData = await getVideoComments(videoId, 100, commentSortOrder);
                setComments(commentsData);
            } catch (error) {
                console.error('Error fetching comments:', error);
                setComments([]);
            } finally {
                setCommentsLoading(false);
            }
        };

        fetchComments();
    }, [videoId, commentSortOrder]);

    const formatNumber = (num) => {
        if (!num) return '0';
        const number = parseInt(num);
        if (number >= 1000000) {
            return `${(number / 1000000).toFixed(1)}M`;
        } else if (number >= 1000) {
            return `${(number / 1000).toFixed(1)}K`;
        }
        return number.toLocaleString('pt-BR');
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffInSeconds = Math.floor((now - date) / 1000);

        if (diffInSeconds < 60) {
            return 'agora';
        } else if (diffInSeconds < 3600) {
            const minutes = Math.floor(diffInSeconds / 60);
            return `${minutes} minuto${minutes > 1 ? 's' : ''} atrás`;
        } else if (diffInSeconds < 86400) {
            const hours = Math.floor(diffInSeconds / 3600);
            return `${hours} hora${hours > 1 ? 's' : ''} atrás`;
        } else if (diffInSeconds < 2592000) {
            const days = Math.floor(diffInSeconds / 86400);
            return `${days} dia${days > 1 ? 's' : ''} atrás`;
        } else if (diffInSeconds < 31536000) {
            const months = Math.floor(diffInSeconds / 2592000);
            return `${months} mês${months > 1 ? 'es' : ''} atrás`;
        } else {
            const years = Math.floor(diffInSeconds / 31536000);
            return `${years} ano${years > 1 ? 's' : ''} atrás`;
        }
    };
    
    // --- FUNÇÕES DE INTERAÇÃO DO VÍDEO (Novas) ---

    /**
     * Lida com a ação de inscrição no canal.
     */
    const handleSubscribe = () => {
        const newSubscribedState = !isSubscribed;
        setIsSubscribed(newSubscribedState);
        
        const channelName = video?.snippet?.channelTitle || 'este canal';
        if (newSubscribedState) {
            console.log(`Inscrito no canal "${channelName}"!`);
        } else {
            console.log(`Inscrição cancelada no canal "${channelName}".`);
        }
        // Em uma aplicação real, aqui você faria a chamada à API de inscrição.
    };

    /**
     * Lida com a ação de "Curtir" o vídeo.
     */
    const handleLike = () => {
        const newLikedState = !isLiked;
        
        setIsLiked(newLikedState);
        // Garante que o dislike seja removido ao curtir
        setIsDisliked(false); 
        
        console.log(newLikedState ? 'Vídeo curtido! 👍' : 'Curtida removida.');
        // Em uma aplicação real, aqui você faria a chamada à API de like.
    };

    /**
     * Lida com a ação de "Não Curtir" (Dislike) o vídeo.
     */
    const handleDislike = () => {
        const newDislikedState = !isDisliked;
        
        setIsDisliked(newDislikedState);
        // Garante que o like seja removido ao descurtir
        setIsLiked(false);
        
        console.log(newDislikedState ? 'Vídeo descurtido. 👎' : 'Descurtida removida.');
        // Em uma aplicação real, aqui você faria a chamada à API de dislike.
    };

    /**
     * Lida com a ação de compartilhamento do vídeo.
     * Tenta usar a API nativa ou copia a URL.
     */
    const handleShare = async () => {
        const shareData = {
            title: video?.snippet?.title || 'Vídeo do YouTube',
            text: `Confira este vídeo: ${video?.snippet?.title}`,
            url: window.location.href,
        };

        try {
            if (navigator.share) {
                await navigator.share(shareData);
                console.log('Compartilhamento nativo bem-sucedido');
            } else if (navigator.clipboard) {
                await navigator.clipboard.writeText(shareData.url);
                alert('Link do vídeo copiado para a área de transferência! 🔗');
            } else {
                console.error('API de Compartilhamento e Clipboard não suportadas');
                alert('URL copiada: ' + shareData.url);
            }
        } catch (err) {
            console.error('Erro ao compartilhar:', err);
        }
    };

    /**
     * Lida com a ação de Download do vídeo.
     * Apenas simula o processo.
     */
    const handleDownload = () => {
        alert(`Iniciando simulação de download para: ${video?.snippet?.title}`);
        // Em uma aplicação real, você iniciaria o download de forma segura.
    };

    // --- FUNÇÕES DE COMENTÁRIOS (Existentes) ---
    const handleCommentLike = (commentId) => {
        setLikedComments(prev => {
            const newSet = new Set(prev);
            if (newSet.has(commentId)) {
                newSet.delete(commentId);
            } else {
                newSet.add(commentId);
                setDislikedComments(prevDislikes => {
                    const newDislikes = new Set(prevDislikes);
                    newDislikes.delete(commentId);
                    return newDislikes;
                });
            }
            return newSet;
        });
    };

    const handleCommentDislike = (commentId) => {
        setDislikedComments(prev => {
            const newSet = new Set(prev);
            if (newSet.has(commentId)) {
                newSet.delete(commentId);
            } else {
                newSet.add(commentId);
                setLikedComments(prevLikes => {
                    const newLikes = new Set(prevLikes);
                    newLikes.delete(commentId);
                    return newLikes;
                });
            }
            return newSet;
        });
    };

    const handleExpandReplies = async (commentId, threadId) => {
        if (expandedReplies.has(commentId)) {
            setExpandedReplies(prev => {
                const newSet = new Set(prev);
                newSet.delete(commentId);
                return newSet;
            });
        } else {
            try {
                const replies = await getCommentReplies(commentId, 20);
                setComments(prevComments => 
                    prevComments.map(comment => 
                        comment.id === commentId 
                            ? { ...comment, replies: replies }
                            : comment
                    )
                );
                setExpandedReplies(prev => new Set([...prev, commentId]));
            } catch (error) {
                console.error('Error fetching replies:', error);
            }
        }
    };

    const handleAddComment = () => {
        if (!newComment.trim()) return;
        
        const mockComment = {
            id: `mock_${Date.now()}`,
            threadId: `thread_${Date.now()}`,
            authorDisplayName: 'Você',
            authorProfileImageUrl: 'https://via.placeholder.com/40',
            textDisplay: newComment,
            textOriginal: newComment,
            likeCount: 0,
            publishedAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            canRate: true,
            totalReplyCount: 0,
            isLiked: false,
            replies: []
        };
        
        setComments(prev => [mockComment, ...prev]);
        setNewComment('');
    };

    const handleReply = (commentId) => {
        if (!replyText.trim()) return;
        
        const mockReply = {
            id: `reply_${Date.now()}`,
            authorDisplayName: 'Você',
            authorProfileImageUrl: 'https://via.placeholder.com/32',
            textDisplay: replyText,
            textOriginal: replyText,
            likeCount: 0,
            publishedAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            parentId: commentId,
            canRate: true,
            isLiked: false
        };
        
        setComments(prevComments => 
            prevComments.map(comment => 
                comment.id === commentId 
                    ? { 
                        ...comment, 
                        replies: [...(comment.replies || []), mockReply],
                        totalReplyCount: (comment.totalReplyCount || 0) + 1
                      }
                    : comment
            )
        );
        
        setReplyText('');
        setReplyingTo(null);
    };

    // --- RENDERIZAÇÃO DE ESTADOS DE CARREGAMENTO/ERRO (Existentes) ---
    if (loading) {
        return (
            <div className="p-4 sm:p-6 pt-20">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2">
                        <div className="bg-gray-300 aspect-video rounded-lg animate-pulse mb-4"></div>
                        <div className="h-6 bg-gray-300 rounded mb-2 animate-pulse"></div>
                        <div className="h-4 bg-gray-300 rounded w-3/4 animate-pulse"></div>
                    </div>
                    <div className="space-y-4">
                        {Array.from({ length: 8 }).map((_, index) => (
                            <div key={index} className="flex space-x-3 animate-pulse">
                                <div className="w-40 h-24 bg-gray-300 rounded flex-shrink-0"></div>
                                <div className="flex-1">
                                    <div className="h-4 bg-gray-300 rounded mb-2"></div>
                                    <div className="h-3 bg-gray-300 rounded w-3/4"></div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    if (!video) {
        return (
            <div className="p-4 sm:p-6 pt-20 text-center">
                <h2 className="text-xl font-semibold text-gray-600">Vídeo não encontrado</h2>
                <p className="text-gray-500 mt-2">O vídeo pode ter sido removido ou não está disponível.</p>
            </div>
        );
    }

    // Calcula a contagem de likes simulada
    const currentLikeCount = (video.statistics?.likeCount ? parseInt(video.statistics.likeCount) : 0) + 
                             (isLiked && !isDisliked ? 1 : 0) - 
                             (!isLiked && isDisliked && (video.statistics?.likeCount > 0) ? 1 : 0);
    const displayedLikeCount = Math.max(0, currentLikeCount);

    // --- JSX PRINCIPAL (Com a integração das novas funções e o Letreiro Digital) ---
    return (
        <motion.div
            className="p-4 sm:p-6 pt-20"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
        >
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                    <VideoPlayer videoId={videoId} title={video.snippet.title} isLive={isLive} />

                    {/* --- NOVO LETREIRO DIGITAL/BANNER DE ANÚNCIO (MODIFICADO) --- */}
                    <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg shadow-sm overflow-hidden flex items-center justify-start">
                        <span className="text-sm font-semibold text-yellow-700 bg-yellow-200 px-2 py-1 rounded-full flex-shrink-0 mr-4">
                            Anuncie!
                        </span>
                        <div className="whitespace-nowrap overflow-hidden flex-1">
                            <motion.span
                                className="text-sm text-yellow-900 inline-block"
                                initial={{ x: '100%' }}
                                animate={{ x: '-100%' }}
                                transition={{
                                    x: {
                                        repeat: Infinity,
                                        repeatType: "loop",
                                        duration: 15, // Duração do scroll
                                        ease: "linear"
                                    },
                                }}
                            >
                                Alcance milhões de espectadores! Anuncie seu negócio no YouTube e faça sua marca crescer. Clique para saber mais sobre as opções de publicidade. 🚀
                            </motion.span>
                        </div>
                        
                        {/* BOTÕES DE ANÚNCIO */}
                        <div className="flex space-x-3 ml-4 flex-shrink-0">
                            {/* Opção 1: Ver Opções (Link original) */}
                            <a 
                                href="https://ads.youtube.com/" 
                                target="_blank" 
                                rel="noopener noreferrer" 
                                className="text-sm font-medium text-red-600 hover:text-red-700 underline"
                            >
                                Ver Opções
                            </a>

                            {/* Opção 2: Contato WhatsApp (Novo) */}
                            <a 
                                href="https://wa.me/5531982845056?text=Ol%C3%A1%2C%20gostaria%20de%20anunciar%20no%20Brasil." 
                                target="_blank" 
                                rel="noopener noreferrer" 
                                className="flex items-center text-sm font-medium text-green-600 hover:text-green-700 underline"
                            >
                                <MessageCircle className="w-4 h-4 mr-1" />
                                WhatsApp
                            </a>
                        </div>
                    </div>
                    {/* --- FIM DO NOVO LETREIRO DIGITAL/BANNER DE ANÚNCIO --- */}

                    <div className="mt-4">
                        <div className="flex items-start justify-between mb-3">
                            <h1 className="text-lg sm:text-xl font-bold text-gray-900 flex-1 mr-4">
                                {video.snippet.title}
                            </h1>
                            {isLive && (
                                <div className="bg-red-600 text-white px-3 py-1 rounded-full text-sm font-bold flex items-center space-x-2 flex-shrink-0">
                                    <Radio className="w-4 h-4" />
                                    <span>AO VIVO</span>
                                </div>
                            )}
                        </div>

                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 space-y-4 sm:space-y-0">
                            <div className="flex items-center space-x-4">
                                <div className="flex items-center space-x-3">
                                    <div className="w-10 h-10 bg-gradient-to-br from-red-500 to-red-600 rounded-full flex items-center justify-center">
                                        <span className="text-sm font-bold text-white">
                                            {video.snippet.channelTitle.charAt(0).toUpperCase()}
                                        </span>
                                    </div>
                                    <div>
                                        <h3 className="font-medium text-gray-900">{video.snippet.channelTitle}</h3>
                                        <p className="text-sm text-gray-600">1.2M inscritos</p>
                                    </div>
                                </div>
                                
                                {/* Botão Inscrever-se com lógica de estado */}
                                <button 
                                    onClick={handleSubscribe} 
                                    className={`px-6 py-2 rounded-full text-sm font-medium transition-colors ${
                                        isSubscribed 
                                            ? 'bg-gray-200 text-gray-900 hover:bg-gray-300'
                                            : 'bg-red-600 text-white hover:bg-red-700'
                                    }`}
                                >
                                    {isSubscribed ? 'Inscrito' : 'Inscrever-se'}
                                </button>
                            </div>

                            <div className="flex items-center space-x-2 overflow-x-auto">
                                <div className="flex items-center bg-gray-100 rounded-full flex-shrink-0">
                                    
                                    {/* Botão Curtir com lógica de estado */}
                                    <button 
                                        onClick={handleLike}
                                        className={`flex items-center space-x-2 px-4 py-2 hover:bg-gray-200 rounded-l-full transition-colors ${
                                            isLiked ? 'text-red-600' : 'text-gray-900'
                                        }`}
                                    >
                                        <ThumbsUp className="w-5 h-5" />
                                        <span className="text-sm">{formatNumber(displayedLikeCount)}</span>
                                    </button>
                                    
                                    <div className="w-px h-6 bg-gray-300"></div>
                                    
                                    {/* Botão Não Curtir com lógica de estado */}
                                    <button 
                                        onClick={handleDislike}
                                        className={`flex items-center space-x-2 px-4 py-2 hover:bg-gray-200 rounded-r-full transition-colors ${
                                            isDisliked ? 'text-red-600' : 'text-gray-900'
                                        }`}
                                    >
                                        <ThumbsDown className="w-5 h-5" />
                                    </button>
                                </div>

                                {/* Botão Compartilhar com handler */}
                                <button 
                                    onClick={handleShare}
                                    className="flex items-center space-x-2 px-4 py-2 bg-gray-100 rounded-full hover:bg-gray-200 transition-colors flex-shrink-0"
                                >
                                    <Share className="w-5 h-5" />
                                    <span className="text-sm hidden sm:inline">Compartilhar</span>
                                </button>

                                {/* Botão Download com handler */}
                                <button 
                                    onClick={handleDownload}
                                    className="flex items-center space-x-2 px-4 py-2 bg-gray-100 rounded-full hover:bg-gray-200 transition-colors flex-shrink-0"
                                >
                                    <Download className="w-5 h-5" />
                                    <span className="text-sm hidden sm:inline">Download</span>
                                </button>

                                <button className="p-2 bg-gray-100 rounded-full hover:bg-gray-200 transition-colors flex-shrink-0">
                                    <MoreHorizontal className="w-5 h-5" />
                                </button>
                            </div>
                        </div>

                        <div className="bg-gray-100 rounded-lg p-4 mb-6">
                            <div className="flex items-center space-x-2 text-sm text-gray-600 mb-2 flex-wrap">
                                <span>{formatNumber(video.statistics?.viewCount)} visualizações</span>
                                <span>•</span>
                                <span>{formatDate(video.snippet.publishedAt)}</span>
                                {isLive && (
                                    <>
                                        <span>•</span>
                                        <span className="text-red-600 font-medium flex items-center">
                                            <Radio className="w-4 h-4 mr-1" />
                                            Transmitindo ao vivo
                                        </span>
                                    </>
                                )}
                            </div>

                            <div className={`text-sm text-gray-700 whitespace-pre-wrap ${
                                showDescription ? '' : 'line-clamp-3'
                            }`}>
                                {video.snippet.description || 'Sem descrição disponível.'}
                            </div>

                            {video.snippet.description && (
                                <button
                                    onClick={() => setShowDescription(!showDescription)}
                                    className="text-sm font-medium text-gray-900 mt-2 hover:text-blue-600 transition-colors"
                                >
                                    {showDescription ? 'Mostrar menos' : 'Mostrar mais'}
                                </button>
                            )}
                        </div>

                        {/* Comments Section */}
                        <div className="mt-8">
                            <div className="flex items-center justify-between mb-6">
                                <div className="flex items-center space-x-4">
                                    <h3 className="text-lg font-semibold flex items-center">
                                        <MessageCircle className="w-5 h-5 mr-2" />
                                        {formatNumber(video.statistics?.commentCount || comments.length)} comentários
                                    </h3>
                                    <select 
                                        value={commentSortOrder} 
                                        onChange={(e) => setCommentSortOrder(e.target.value)}
                                        className="text-sm border border-gray-300 rounded px-3 py-1 focus:outline-none focus:ring-2 focus:ring-red-500"
                                    >
                                        <option value="relevance">Mais relevantes</option>
                                        <option value="time">Mais recentes</option>
                                    </select>
                                </div>
                            </div>

                            {/* Add Comment */}
                            <div className="flex space-x-3 mb-6">
                                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center flex-shrink-0">
                                    <span className="text-sm font-bold text-white">V</span>
                                </div>
                                <div className="flex-1">
                                    <textarea
                                        value={newComment}
                                        onChange={(e) => setNewComment(e.target.value)}
                                        placeholder="Adicione um comentário..."
                                        className="w-full p-3 border border-gray-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
                                        rows="3"
                                    />
                                    <div className="flex justify-end space-x-2 mt-2">
                                        <button
                                            onClick={() => setNewComment('')}
                                            className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded transition-colors"
                                        >
                                            Cancelar
                                        </button>
                                        <button
                                            onClick={handleAddComment}
                                            disabled={!newComment.trim()}
                                            className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center space-x-2"
                                        >
                                            <Send className="w-4 h-4" />
                                            <span>Comentar</span>
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Comments List */}
                            {commentsLoading ? (
                                <div className="space-y-4">
                                    {Array.from({ length: 5 }).map((_, index) => (
                                        <div key={index} className="flex space-x-3 animate-pulse">
                                            <div className="w-10 h-10 bg-gray-300 rounded-full flex-shrink-0"></div>
                                            <div className="flex-1">
                                                <div className="h-4 bg-gray-300 rounded w-1/4 mb-2"></div>
                                                <div className="h-3 bg-gray-300 rounded w-3/4 mb-1"></div>
                                                <div className="h-3 bg-gray-300 rounded w-1/2"></div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="space-y-6">
                                    <AnimatePresence>
                                        {comments.map((comment) => (
                                            <motion.div
                                                key={comment.id}
                                                initial={{ opacity: 0, y: 20 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0, y: -20 }}
                                                className="flex space-x-3"
                                            >
                                                <img
                                                    src={comment.authorProfileImageUrl || 'https://via.placeholder.com/40'}
                                                    alt={comment.authorDisplayName}
                                                    className="w-10 h-10 rounded-full flex-shrink-0"
                                                    loading="lazy"
                                                />
                                                <div className="flex-1">
                                                    <div className="flex items-center space-x-2 mb-1">
                                                        <span className="font-medium text-sm text-gray-900">
                                                            {comment.authorDisplayName}
                                                        </span>
                                                        <span className="text-xs text-gray-500">
                                                            {formatDate(comment.publishedAt)}
                                                        </span>
                                                    </div>
                                                    
                                                    <p className="text-sm text-gray-700 mb-2 whitespace-pre-wrap">
                                                        {comment.textDisplay}
                                                    </p>
                                                    
                                                    <div className="flex items-center space-x-4">
                                                        <button
                                                            onClick={() => handleCommentLike(comment.id)}
                                                            className={`flex items-center space-x-1 text-xs hover:bg-gray-100 px-2 py-1 rounded transition-colors ${
                                                                likedComments.has(comment.id) ? 'text-red-600' : 'text-gray-600'
                                                            }`}
                                                        >
                                                            <ThumbsUp className="w-4 h-4" />
                                                            <span>{formatNumber(comment.likeCount + (likedComments.has(comment.id) ? 1 : 0))}</span>
                                                        </button>
                                                        
                                                        <button
                                                            onClick={() => handleCommentDislike(comment.id)}
                                                            className={`flex items-center space-x-1 text-xs hover:bg-gray-100 px-2 py-1 rounded transition-colors ${
                                                                dislikedComments.has(comment.id) ? 'text-red-600' : 'text-gray-600'
                                                            }`}
                                                        >
                                                            <ThumbsDown className="w-4 h-4" />
                                                        </button>
                                                        
                                                        <button
                                                            onClick={() => setReplyingTo(replyingTo === comment.id ? null : comment.id)}
                                                            className="text-xs text-gray-600 hover:bg-gray-100 px-2 py-1 rounded transition-colors"
                                                        >
                                                            Responder
                                                        </button>
                                                        
                                                        <button className="flex items-center space-x-1 text-xs text-gray-600 hover:bg-gray-100 px-2 py-1 rounded transition-colors">
                                                            <Heart className="w-4 h-4" />
                                                        </button>
                                                    </div>
                                                    
                                                    {/* Reply Input */}
                                                    <AnimatePresence>
                                                        {replyingTo === comment.id && (
                                                            <motion.div
                                                                initial={{ opacity: 0, height: 0 }}
                                                                animate={{ opacity: 1, height: 'auto' }}
                                                                exit={{ opacity: 0, height: 0 }}
                                                                className="mt-3 flex space-x-3"
                                                            >
                                                                <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-green-600 rounded-full flex items-center justify-center flex-shrink-0">
                                                                    <span className="text-xs font-bold text-white">V</span>
                                                                </div>
                                                                <div className="flex-1">
                                                                    <textarea
                                                                        value={replyText}
                                                                        onChange={(e) => setReplyText(e.target.value)}
                                                                        placeholder={`Responder a ${comment.authorDisplayName}...`}
                                                                        className="w-full p-2 border border-gray-300 rounded text-sm resize-none focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
                                                                        rows="2"
                                                                    />
                                                                    <div className="flex justify-end space-x-2 mt-2">
                                                                        <button
                                                                            onClick={() => {
                                                                                setReplyingTo(null);
                                                                                setReplyText('');
                                                                            }}
                                                                            className="px-3 py-1 text-xs text-gray-600 hover:bg-gray-100 rounded transition-colors"
                                                                        >
                                                                            Cancelar
                                                                        </button>
                                                                        <button
                                                                            onClick={() => handleReply(comment.id)}
                                                                            disabled={!replyText.trim()}
                                                                            className="px-3 py-1 text-xs bg-red-600 text-white rounded hover:bg-red-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                                                                        >
                                                                            Responder
                                                                        </button>
                                                                    </div>
                                                                </div>
                                                            </motion.div>
                                                        )}
                                                    </AnimatePresence>
                                                    
                                                    {/* Replies */}
                                                    {comment.totalReplyCount > 0 && (
                                                        <div className="mt-3">
                                                            <button
                                                                onClick={() => handleExpandReplies(comment.id, comment.threadId)}
                                                                className="flex items-center space-x-2 text-xs text-blue-600 hover:bg-blue-50 px-2 py-1 rounded transition-colors"
                                                            >
                                                                {expandedReplies.has(comment.id) ? (
                                                                    <ChevronUp className="w-4 h-4" />
                                                                ) : (
                                                                    <ChevronDown className="w-4 h-4" />
                                                                )}
                                                                <span>
                                                                    {expandedReplies.has(comment.id) 
                                                                        ? 'Ocultar respostas' 
                                                                        : `Ver ${comment.totalReplyCount} resposta${comment.totalReplyCount > 1 ? 's' : ''}`
                                                                    }
                                                                </span>
                                                            </button>
                                                            
                                                            <AnimatePresence>
                                                                {expandedReplies.has(comment.id) && comment.replies && (
                                                                    <motion.div
                                                                        initial={{ opacity: 0, height: 0 }}
                                                                        animate={{ opacity: 1, height: 'auto' }}
                                                                        exit={{ opacity: 0, height: 0 }}
                                                                        className="mt-3 space-y-3 border-l-2 border-gray-200 pl-4"
                                                                    >
                                                                        {comment.replies.map((reply) => (
                                                                            <div key={reply.id} className="flex space-x-3">
                                                                                <img
                                                                                    src={reply.authorProfileImageUrl || 'https://via.placeholder.com/32'}
                                                                                    alt={reply.authorDisplayName}
                                                                                    className="w-8 h-8 rounded-full flex-shrink-0"
                                                                                    loading="lazy"
                                                                                />
                                                                                <div className="flex-1">
                                                                                    <div className="flex items-center space-x-2 mb-1">
                                                                                        <span className="font-medium text-xs text-gray-900">
                                                                                            {reply.authorDisplayName}
                                                                                        </span>
                                                                                        <span className="text-xs text-gray-500">
                                                                                            {formatDate(reply.publishedAt)}
                                                                                        </span>
                                                                                    </div>
                                                                                    
                                                                                    <p className="text-xs text-gray-700 mb-2 whitespace-pre-wrap">
                                                                                        {reply.textDisplay}
                                                                                    </p>
                                                                                    
                                                                                    <div className="flex items-center space-x-3">
                                                                                        <button
                                                                                            onClick={() => handleCommentLike(reply.id)}
                                                                                            className={`flex items-center space-x-1 text-xs hover:bg-gray-100 px-2 py-1 rounded transition-colors ${
                                                                                                likedComments.has(reply.id) ? 'text-red-600' : 'text-gray-600'
                                                                                            }`}
                                                                                        >
                                                                                            <ThumbsUp className="w-3 h-3" />
                                                                                            <span>{formatNumber(reply.likeCount + (likedComments.has(reply.id) ? 1 : 0))}</span>
                                                                                        </button>
                                                                                        
                                                                                        <button
                                                                                            onClick={() => handleCommentDislike(reply.id)}
                                                                                            className={`flex items-center space-x-1 text-xs hover:bg-gray-100 px-2 py-1 rounded transition-colors ${
                                                                                                dislikedComments.has(reply.id) ? 'text-red-600' : 'text-gray-600'
                                                                                            }`}
                                                                                        >
                                                                                            <ThumbsDown className="w-3 h-3" />
                                                                                        </button>
                                                                                        
                                                                                        <button className="flex items-center space-x-1 text-xs text-gray-600 hover:bg-gray-100 px-2 py-1 rounded transition-colors">
                                                                                            <Heart className="w-3 h-3" />
                                                                                        </button>
                                                                                    </div>
                                                                                </div>
                                                                            </div>
                                                                        ))}
                                                                    </motion.div>
                                                                )}
                                                            </AnimatePresence>
                                                        </div>
                                                    )}
                                                </div>
                                            </motion.div>
                                        ))}
                                    </AnimatePresence>
                                    
                                    {comments.length === 0 && !commentsLoading && (
                                        <div className="text-center py-8">
                                            <MessageCircle className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                                            <p className="text-gray-500">Nenhum comentário encontrado</p>
                                            <p className="text-sm text-gray-400 mt-1">Seja o primeiro a comentar!</p>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="space-y-4">
                    <h3 className="text-lg font-semibold">Vídeos relacionados</h3>
                    <div className="space-y-3">
                        {relatedVideos.map((relatedVideo) => {
                            const relatedIsLive = relatedVideo.snippet?.liveBroadcastContent === 'live' ||
                                                   relatedVideo.liveStreamingDetails?.actualStartTime;

                            return (
                                <div key={relatedVideo.id?.videoId || relatedVideo.id} className="flex space-x-3 hover:bg-gray-50 p-2 rounded-lg transition-colors cursor-pointer" onClick={() => navigate(`/watch/${relatedVideo.id?.videoId || relatedVideo.id}`)}>
                                    <div className="w-40 flex-shrink-0 relative">
                                        <img
                                            src={relatedVideo.snippet.thumbnails.medium?.url || relatedVideo.snippet.thumbnails.default?.url}
                                            alt={relatedVideo.snippet.title}
                                            className="w-full aspect-video object-cover rounded"
                                            loading="lazy"
                                        />
                                        {relatedIsLive && (
                                            <div className="absolute top-1 left-1 bg-red-600 text-white px-2 py-0.5 rounded text-xs font-bold flex items-center">
                                                <Radio className="w-3 h-3 mr-1" />
                                                AO VIVO
                                            </div>
                                        )}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <h4 className="text-sm font-medium text-gray-900 line-clamp-2 mb-1">
                                            {relatedVideo.snippet.title}
                                        </h4>
                                        <p className="text-xs text-gray-600 mb-1">{relatedVideo.snippet.channelTitle}</p>
                                        <div className="flex items-center text-xs text-gray-600 space-x-1">
                                            <span>{formatNumber(relatedVideo.statistics?.viewCount)} visualizações</span>
                                            {!relatedIsLive && (
                                                <>
                                                    <span>•</span>
                                                    <span>{formatDate(relatedVideo.snippet.publishedAt)}</span>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {relatedVideos.length === 0 && (
                        <div className="text-center py-8">
                            <p className="text-gray-500">Nenhum vídeo relacionado encontrado</p>
                        </div>
                    )}
                </div>
            </div>
        </motion.div>
    );
};

export default VideoPage;