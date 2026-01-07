



import React, { useState, useEffect, useCallback, useMemo } from 'react';
// Adicionado useNavigate aqui
import { useSearchParams, useLocation, useNavigate } from 'react-router-dom';
import { Search, Radio, TrendingUp, Zap, Circle, X, Gamepad2, Mic, Film, Trophy, Heart, ShoppingBag, Play, ChevronRight, ChevronLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// ⚠️ ASSUMIMOS QUE ESTES ESTÃO DISPONÍVEIS:
import VideoCard from '../components/VideoCard';
import { searchVideos, getTrendingVideos, getLiveStreams } from '../services/ApiService';

// ===================================================================
// 0. Componente VideoBanner - CARROSSEL DE VÍDEOS (HERO)
// ===================================================================
const VideoBanner = ({ videos }) => {
    const navigate = useNavigate(); // Hook para navegação programática

    // Pega os primeiros 10 vídeos da lista (que já vem embaralhada da Home)
    const bannerVideos = useMemo(() => {
        if (!videos || videos.length === 0) return [];
        return videos.slice(0, 10);
    }, [videos]);

    const [currentIndex, setCurrentIndex] = useState(0);

    // Rotação automática do banner
    useEffect(() => {
        if (bannerVideos.length === 0) return;
        
        const interval = setInterval(() => {
            setCurrentIndex(prevIndex => (prevIndex + 1) % bannerVideos.length);
        }, 10000); // Muda a cada 10 segundos

        return () => clearInterval(interval);
    }, [bannerVideos.length]);

    if (bannerVideos.length === 0) return null;

    const currentVideo = bannerVideos[currentIndex];
    const videoId = currentVideo.id?.videoId || currentVideo.id;
    
    // Tenta pegar a melhor imagem disponível
    const bgImage = currentVideo.snippet?.thumbnails?.maxres?.url || 
                    currentVideo.snippet?.thumbnails?.high?.url || 
                    currentVideo.snippet?.thumbnails?.medium?.url;

    // Função para navegar sem mostrar URL no hover
    const handleWatchClick = () => {
        navigate(`/watch/${videoId}`);
    };

    return (
        <div className="w-full max-w-full lg:max-w-[1700px] mx-auto mt-4 mb-8">
            <div className="relative w-full aspect-[16/9] md:aspect-[21/9] lg:h-[450px] overflow-hidden rounded-2xl shadow-2xl group">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={currentIndex}
                        className="absolute inset-0 w-full h-full"
                        initial={{ opacity: 0, scale: 1.05 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.7 }}
                    >
                        {/* Imagem de Fundo */}
                        <img
                            src={bgImage}
                            alt={currentVideo.snippet?.title}
                            className="w-full h-full object-cover"
                        />
                        
                        {/* Overlay Gradiente para leitura do texto */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent sm:bg-gradient-to-r sm:from-black/90 sm:via-black/40 sm:to-transparent"></div>
                    </motion.div>
                </AnimatePresence>

                {/* Conteúdo do Banner */}
                <div className="absolute inset-0 flex flex-col justify-end sm:justify-center p-6 sm:p-12 z-10">
                    <motion.div
                        key={`content-${currentIndex}`}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.2 }}
                        className="max-w-2xl"
                    >
                        <span className="inline-block px-3 py-1 mb-3 text-xs font-bold text-white bg-red-600 rounded-full uppercase tracking-wider">
                            Destaque
                        </span>
                        <h2 className="text-2xl sm:text-4xl md:text-5xl font-bold text-white mb-2 sm:mb-4 line-clamp-2 leading-tight drop-shadow-lg">
                            {currentVideo.snippet?.title}
                        </h2>
                        <p className="text-gray-200 text-sm sm:text-lg font-medium mb-6 flex items-center">
                            {currentVideo.snippet?.channelTitle}
                            <span className="mx-2">•</span>
                            <span className="text-gray-300 text-xs sm:text-sm">Assista agora</span>
                        </p>

                        {/* ALTERAÇÃO AQUI: 
                           Substituído <a> por <button> com onClick para evitar 
                           mostrar a URL na barra de status do navegador.
                        */}
                        <button 
                            onClick={handleWatchClick}
                            className="inline-flex items-center px-6 py-3 bg-white text-black font-bold rounded-lg hover:bg-gray-200 transition-all transform hover:scale-105 shadow-lg group-hover:shadow-white/20 cursor-pointer"
                        >
                            <Play className="w-5 h-5 mr-2 fill-black" />
                            Assistir Vídeo
                        </button>
                    </motion.div>
                </div>

                {/* Navegação (Pontinhos) */}
                <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2 z-20">
                    {bannerVideos.map((_, idx) => (
                        <button
                            key={idx}
                            onClick={() => setCurrentIndex(idx)}
                            className={`w-2 h-2 sm:w-3 sm:h-3 rounded-full transition-all duration-300 ${
                                idx === currentIndex 
                                    ? 'bg-red-600 w-6 sm:w-8' 
                                    : 'bg-white/50 hover:bg-white'
                            }`}
                            aria-label={`Ir para banner ${idx + 1}`}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
};








// ===================================================================
// 1. Componente ShortsModal (9:16) - COM NAVEGAÇÃO E SWIPE
// ===================================================================
const ShortsModal = ({
    currentShortIndex,
    shortsList,
    isOpen,
    onClose,
    onNext,
    onPrev
}) => {
    const currentVideoId = useMemo(() => shortsList[currentShortIndex], [shortsList, currentShortIndex]);

    const hasNext = currentShortIndex < shortsList.length - 1;
    const hasPrev = currentShortIndex > 0;

    // --- LÓGICA DE SWIPE (Touch) ---
    const [touchStartY, setTouchStartY] = useState(0);
    const SWIPE_THRESHOLD = 50;

    const handleTouchStart = (e) => {
        if (e.touches.length > 0) {
            setTouchStartY(e.touches[0].clientY);
        }
    };

    const handleTouchEnd = (e) => {
        if (e.changedTouches.length === 0) return;

        const touchEndY = e.changedTouches[0].clientY;
        const deltaY = touchStartY - touchEndY; // Positivo = Swipe Cima (Next) | Negativo = Swipe Baixo (Prev)

        if (Math.abs(deltaY) > SWIPE_THRESHOLD) {
            if (deltaY > 0 && hasNext) {
                onNext();
            } else if (deltaY < 0 && hasPrev) {
                onPrev();
            }
        }
        setTouchStartY(0);
    };
    // ---------------------------------

    // Lógica de Seta/Escape
    useEffect(() => {
        if (!isOpen) return;

        const handleKeyDown = (e) => {
            if (e.key === 'Escape') {
                onClose();
            } else if (e.key === 'ArrowDown' && hasNext) {
                e.preventDefault();
                onNext();
            } else if (e.key === 'ArrowUp' && hasPrev) {
                e.preventDefault();
                onPrev();
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, hasNext, hasPrev, onNext, onPrev, onClose]);

    return (
        <AnimatePresence>
            {isOpen && currentVideoId && (
                <motion.div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-80 backdrop-blur-sm"
                    onClick={onClose}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                >
                    <motion.div
                        className="relative w-full h-full max-w-sm sm:max-h-screen flex items-center justify-center"
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        transition={{ duration: 0.2 }}
                        onClick={(e) => e.stopPropagation()}
                        onTouchStart={handleTouchStart}
                        onTouchEnd={handleTouchEnd}
                    >
                        {/* Container do Short: forçando w-full h-full no mobile */}
                        <div className="relative w-full h-full max-w-[400px] sm:max-h-[90vh] flex flex-col justify-center items-center mx-auto">

                            {/* Visualizador de Shorts */}
                            <div className="relative w-full h-full bg-black rounded-none sm:rounded-lg shadow-2xl overflow-hidden ring-4 ring-white/10">

                                <iframe
                                    key={currentVideoId}
                                    src={`https://www.youtube.com/embed/${currentVideoId}?autoplay=1&mute=0&rel=0&controls=0&disablekb=1&modestbranding=1`}
                                    frameBorder="0"
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                    allowFullScreen
                                    className="w-full h-full"
                                    title="YouTube Short"
                                />

                                {/* Botão de Fechar */}
                                <button
                                    onClick={onClose}
                                    className="absolute top-4 right-4 text-white bg-black bg-opacity-50 hover:bg-opacity-80 p-2 rounded-full transition-colors z-10"
                                    aria-label="Fechar Short"
                                >
                                    <X className="w-6 h-6" />
                                </button>
                            </div>

                            {/* Botão para Próximo (Seta Baixo) - Desktop */}
                            {hasNext && (
                                <button
                                    onClick={onNext}
                                    className="hidden md:flex absolute bottom-2 right-1/2 translate-x-1/2 w-10 h-10 items-center justify-center bg-white/10 hover:bg-white/30 text-white rounded-full transition-all duration-200 z-20"
                                    aria-label="Próximo Short"
                                    title="Próximo (Seta Baixo)"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-chevron-down"><path d="m6 9 6 6 6-6" /></svg>
                                </button>
                            )}

                            {/* Botão para Anterior (Seta Cima) - Desktop */}
                            {hasPrev && (
                                <button
                                    onClick={onPrev}
                                    className="hidden md:flex absolute top-2 right-1/2 translate-x-1/2 w-10 h-10 items-center justify-center bg-white/10 hover:bg-white/30 text-white rounded-full transition-all duration-200 z-20"
                                    aria-label="Short Anterior"
                                    title="Anterior (Seta Cima)"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-chevron-up"><path d="m18 15-6-6-6 6" /></svg>
                                </button>
                            )}
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};


// ===================================================================
// 2. Componente Card para Shorts
// ===================================================================
const ShortCard = ({ video, index, onOpenModal }) => {
    // Simulação de visualizações
    const views = `${Math.floor(Math.random() * 500) + 1}K`;
    const videoId = video.id?.videoId || video.id;
    const thumbnailUrl = video.snippet?.thumbnails?.high?.url || video.snippet?.thumbnails?.medium?.url;

    if (!videoId || !thumbnailUrl) return null;

    return (
        <motion.div
            onClick={() => onOpenModal(videoId)}
            className="block relative overflow-hidden rounded-xl shadow-lg hover:shadow-2xl transition-shadow duration-300 transform hover:scale-[1.02] cursor-pointer"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: Math.min(index * 0.05, 0.5) }}
        >
            {/* Container que força a proporção 9:16 (vertical) */}
            <div className="group aspect-[9/16] bg-gray-900">
                <img
                    src={thumbnailUrl}
                    alt={video.snippet?.title || `Short Video ${index + 1}`}
                    className="w-full h-full object-cover transition-opacity duration-300 group-hover:opacity-80"
                />

                {/* Ícone Shorts */}
                <div className="absolute top-2 left-2 flex items-center bg-black bg-opacity-70 text-white text-sm font-bold p-1 rounded-md">
                    <Zap className="w-4 h-4 mr-1 text-red-500" fill="currentColor" />
                    Short
                </div>

                {/* Título e Visualizações na parte inferior */}
                <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black via-black/60 to-transparent">
                    <p className="text-white font-semibold text-sm line-clamp-2 leading-tight">
                        {video.snippet?.title || 'Vídeo Curto de Exemplo'}
                    </p>
                    <p className="text-gray-300 text-xs font-medium mt-1">
                        {views} visualizações
                    </p>
                </div>
            </div>
        </motion.div>
    );
};

// ===================================================================
// 3. Componente Card de Categoria
// ===================================================================
const CategoryCard = ({ title, icon: Icon, image, linkCategory, onClick }) => (
    <motion.div
        onClick={() => onClick(linkCategory)}
        className="block relative overflow-hidden rounded-xl h-36 sm:h-40 shadow-lg cursor-pointer transform transition-all duration-300 hover:scale-[1.03] hover:shadow-2xl group"
        whileHover={{ scale: 1.03 }}
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
    >
        <img
            src={image}
            alt={`Categoria: ${title}`}
            className="w-full h-full object-cover absolute inset-0 transition-opacity duration-500 group-hover:opacity-70"
        />
        <div className="absolute inset-0 bg-black bg-opacity-40 flex flex-col justify-end p-4 transition-colors duration-300 group-hover:bg-black/60">
            <div className="w-8 h-8 flex items-center justify-center rounded-full bg-white/20 backdrop-blur-sm mb-2">
                <Icon className="w-5 h-5 text-white" />
            </div>
            <h3 className="text-white text-xl font-bold">{title}</h3>
            <p className="text-gray-200 text-sm">Ver canais e vídeos</p>
        </div>
    </motion.div>
);

// ===================================================================
// 4. Componente Card de Produto (YouTube Shopping)
// ===================================================================
const ProductCard = ({ product, index }) => (
    <motion.a
        href={product.link}
        target="_blank"
        rel="noopener noreferrer"
        className="block bg-white border border-gray-200 rounded-xl shadow-md hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02] overflow-hidden"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: Math.min(index * 0.05, 0.5) }}
    >
        {/* Container da Imagem com Proporção (mantendo aspect-video/4:3) */}
        <div className="relative w-full aspect-video sm:aspect-[4/3] bg-white overflow-hidden"> 
            <img
                src={product.image}
                alt={product.name}
                className="w-full h-full object-contain transition-transform duration-300 hover:scale-105"
            />
            {/* Ícone de Bag para Identificação */}
            <div className="absolute top-2 right-2 p-1 bg-red-600 rounded-full text-white shadow-lg">
                <ShoppingBag className="w-4 h-4" />
            </div>
        </div>

        {/* Detalhes do Produto */}
        <div className="p-3">
            <h4 className="text-sm font-semibold text-gray-800 line-clamp-2 min-h-[40px]">
                {product.name}
            </h4>
            <p className="text-lg font-bold text-red-600 mt-1">
                {product.price}
            </p>
            <button className="mt-2 w-full py-1.5 text-xs font-bold text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors">
                Ver na Loja
            </button>
        </div>
    </motion.a>
);

// FUNÇÃO DE UTILIDADE PARA EMBARALHAR (Fisher-Yates)
const shuffle = (array) => {
    let currentIndex = array.length, randomIndex;
    while (currentIndex !== 0) {
        randomIndex = Math.floor(Math.random() * currentIndex);
        currentIndex--;
        [array[currentIndex], array[randomIndex]] = [array[randomIndex], array[currentIndex]];
    }
    return array;
};

// Componente Prateleira de Compras (Shopping Shelf)
const ShoppingShelf = () => {
    // 💡 Dados Mock (Adicionado 7º produto para o teste de ocultação, garantindo +6 itens)
    const allProducts = useMemo(() => [
        { name: 'Microfone Condensador Profissional', price: 'R$ 116,90', image: 'https://http2.mlstatic.com/D_NQ_NP_2X_841622-MLA96139846645_102025-F.webp', link: 'https://www.mercadolivre.com.br/kit-premium-thevisionaries-microfone-condensador-bm800-padro-polar-unidirecional-profissional-cabo-xlr-fmea-x-p2-shock-mount-pop-filter-braco-articulado-prendedor-espuma-proteco-gravaco-podcast/p/MLB39454733?pdp_filters=item_id%3AMLB5950452670&from=gshop&matt_tool=37062734&matt_internal_campaign_id=&matt_word=&matt_source=google&matt_campaign_id=22090354037&matt_ad_group_id=173090524956&matt_match_type=&matt_network=g&matt_device=c&matt_creative=727882726791&matt_keyword=&matt_ad_position=&matt_ad_type=pla&matt_merchant_id=735098660&matt_product_id=MLB39454733-product&matt_product_partition_id=2391704278537&matt_target_id=aud-1966917494853:pla-2391704278537&cq_src=google_ads&cq_cmp=22090354037&cq_net=g&cq_plt=gp&cq_med=pla&gad_source=1&gad_campaignid=22090354037&gbraid=0AAAAAD93qcALH7jkPomjKUSGzOWcum8fl&gclid=Cj0KCQiAuvTJBhCwARIsAL6DemhgBZSrErq7EM1MZaQKPrBrlLzJb9bhDiOJp6CQcGhNb9Z263P09kQaAtQPEALw_wcB' },
        { name: 'Webcam 4K Ultra HD com Foco Automático', price: 'R$ 347,00', image: 'https://http2.mlstatic.com/D_NQ_NP_2X_890747-MLA100045856701_122025-F.webp', link: 'https://www.mercadolivre.com.br/webcam-emeet-smartcam-s600-4k-com-foco-automatico-preto/p/MLB23122766?pdp_filters=item_id:MLB4102514093&matt_tool=49488745&matt_internal_campaign_id=353622700&matt_word=&matt_source=google&matt_campaign_id=22883155151&matt_ad_group_id=183629872257&matt_match_type=&matt_network=g&matt_device=c&matt_creative=775385151307&matt_keyword=&matt_ad_position=&matt_ad_type=pla&matt_merchant_id=5636009873&matt_product_id=MLB4102514093&matt_product_partition_id=2440433986206&matt_target_id=aud-1966917494853:pla-2440433986206&cq_src=google_ads&cq_cmp=22883155151&cq_net=g&cq_plt=gp&cq_med=pla&gad_source=1&gad_campaignid=22883155151&gbraid=0AAAAAD93qcAJgU8fViBeTVsDlaeQgQdXM&gclid=Cj0KCQiAuvTJBhCwARIsAL6Demi6wFhaVqbL69EjQYTKMyZmtBg4EJ9Fvh0U8CLEkWqFVfKJGR4ISw4aAoL0EALw_wcB' },
        { name: 'Ring Light LED Profissional com Tripé', price: 'R$ 60,49', image: 'https://http2.mlstatic.com/D_NQ_NP_2X_943010-MLB88758743106_082025-F-ringlinght-led-luz-flash-estudio-profissional-com-tripe-210m.webp', link: 'https://produto.mercadolivre.com.br/MLB-1865739419-ringlinght-led-luz-flash-estudio-profissional-com-tripe-210m-_JM?matt_tool=93041186&matt_internal_campaign_id=327432439&matt_word=&matt_source=google&matt_campaign_id=22883155151&matt_ad_group_id=185482463923&matt_match_type=&matt_network=g&matt_device=c&matt_creative=775381926946&matt_keyword=&matt_ad_position=&matt_ad_type=pla&matt_merchant_id=375071756&matt_product_id=MLB1865739419&matt_product_partition_id=2442429147513&matt_target_id=aud-1966917494853:pla-2442429147513&cq_src=google_ads&cq_cmp=22883155151&cq_net=g&cq_plt=gp&cq_med=pla&gad_source=1&gad_campaignid=22883155151&gbraid=0AAAAAD93qcAJgU8fViBeTVsDlaeQgQdXM&gclid=Cj0KCQiAuvTJBhCwARIsAL6DemhqX0mhllrWsIxYaNk3tcC2S96KAWeU9fSip5RK9DYSusFb67lmAiwaAkO0EALw_wcB' },
        { name: 'Cadeira Gamer Ergonômica Reclinável', price: 'R$ 549,00', image: 'https://http2.mlstatic.com/D_NQ_NP_2X_759926-MLA99455345604_112025-F.webp', link: 'https://produto.mercadolivre.com.br/MLB-3324594103-cadeira-gamer-profissional-ergonmica-reclinavel-apoio-pes-_JM?matt_tool=29425971&matt_internal_campaign_id=&matt_word=&matt_source=google&matt_campaign_id=22090354064&matt_ad_group_id=173090531436&matt_match_type=&matt_network=g&matt_device=c&matt_creative=727882727271&matt_keyword=&matt_ad_position=&matt_ad_type=pla&matt_merchant_id=255276914&matt_product_id=MLB3324594103&matt_product_partition_id=2388009794866&matt_target_id=aud-1966917494853:pla-2388009794866&cq_src=google_ads&cq_cmp=22090354064&cq_net=g&cq_plt=gp&cq_med=pla&gad_source=1&gad_campaignid=22090354064&gbraid=0AAAAAD93qcAi6AcjLELkvunvOHSS-2WTU&gclid=Cj0KCQiAuvTJBhCwARIsAL6Demgv7JJi37SZkEqEH8ePfxEdjB2wUUg0oX8i3ahhIPRjhv-pHPX3BA4aAoHOEALw_wcB' },
        { name: 'Teclado Mecânico RGB Switch Azul', price: 'R$ 118,54', image: 'https://http2.mlstatic.com/D_NQ_NP_2X_722830-MLA99938052807_112025-F.webp', link: 'https://produto.mercadolivre.com.br/MLB-3860114713-teclado-gamer-mecanico-60-rgb-anti-ghosting-switch-blue-fps-_JM?searchVariation=185093770753#polycard_client=search-nordic&searchVariation=185093770753&search_layout=grid&position=3&type=item&tracking_id=162f2f74-6f2b-4fd6-9294-d383ec326318' },
        { name: 'Mouse Sem Fio Ultra Leve', price: 'R$ 119,90', image: 'https://http2.mlstatic.com/D_NQ_NP_2X_762013-MLA96177534322_102025-F.webp', link: 'https://www.mercadolivre.com.br/mouse-sem-fio-gamer-wireless-bluetooth-recarregavel-rgb-dpi/p/MLB54263566#polycard_client=search-nordic&search_layout=grid&position=3&type=product&tracking_id=288024a2-87b2-45cf-a652-1c571da91c11&wid=MLB4184494591&sid=search' },
        { name: 'Headset Gamer com Cancelamento de Ruído', price: 'R$ 57,13', image: 'https://http2.mlstatic.com/D_NQ_NP_2X_755902-MLA98193375090_112025-F.webp', link: 'https://www.mercadolivre.com.br/fone-de-ouvido-headset-gamer-rgb-led-para-ps3ps4ps5xbox-pc-preto-emborrachado-com-fio-40mm-1-x-35-mm-p3-usb-led-epm-imports/p/MLB51574284?pdp_filters=item_id:MLB4190300159&matt_tool=13093939&matt_internal_campaign_id=353414840&matt_word=&matt_source=google&matt_campaign_id=23048606142&matt_ad_group_id=193821730270&matt_match_type=&matt_network=g&matt_device=c&matt_creative=787832398232&matt_keyword=&matt_ad_position=&matt_ad_type=pla&matt_merchant_id=5300122780&matt_product_id=MLB4190300159&matt_product_partition_id=2452647699980&matt_target_id=aud-1966852281496:pla-2452647699980&cq_src=google_ads&cq_cmp=23048606142&cq_net=g&cq_plt=gp&cq_med=pla&gad_source=1&gad_campaignid=23048606142&gbraid=0AAAAAD93qcDNnibME0QLQX-Gb81MdWQic&gclid=CjwKCAiA3fnJBhAgEiwAyqmY5VPrh3QwXyfrjqP4rJlxc3CQ_uBYwNUBXcDLX1iOHC7u1OheOQO3rxoCsRUQAvD_BwE' },
        { name: 'Notebook Lenovo', price: 'R$ 2,681,90', image: 'https://http2.mlstatic.com/D_NQ_NP_2X_721945-MLA85788494302_062025-F.webp', link: 'https://www.mercadolivre.com.br/notebook-lenovo-ideapad-slim-3-15irh10-intel-core-i5-13420h-8gb-512gb-ssd-windows-11-153-83ns0002br-luna-grey/p/MLB51233304#polycard_client=recommendations_vpp-v2p-pom&reco_backend=ranker_retrieval_system_vpp_v2p&reco_model=ranker_entity_v2_retrieval_system_vpp_v2p&reco_client=vpp-v2p-pom&reco_item_pos=1&reco_backend_type=low_level&reco_id=8c7063e7-aa1d-47cb-b8d4-f2919ac98cf5&wid=MLB5735599500&sid=recos' },
        { name: 'Notebook Acer', price: 'R$ 2,879,90', image: 'https://http2.mlstatic.com/D_NQ_NP_2X_717474-MLA99531627236_122025-F.webp', link: 'https://www.mercadolivre.com.br/notebook-acer-aspire-go-15-ag15-51p-55ll-intel-core-i5-1334u-153-8gb-256gb-ssd-windows-11-home/p/MLB58365219#polycard_client=recommendations_home_navigation-recommendations&reco_backend=machinalis-homes-univb-equivalent-offer&wid=MLB4232422345&reco_client=home_navigation-recommendations&reco_item_pos=3&reco_backend_type=function&reco_id=9bf88e71-0221-4203-bb79-ba9033da8a47&sid=recos&c_id=/home/navigation-recommendations/element&c_uid=7f99e160-6c0e-4512-8542-cd8000dea04c' },
        { name: 'Notebook Ultra', price: 'R$ 1,199,90', image: 'https://http2.mlstatic.com/D_NQ_NP_2X_790712-MLB94960370779_102025-F.webp', link: 'https://www.mercadolivre.com.br/notebook-ultra-windows-11-home-intel-celeron-116-ub210/up/MLBU3394414232' },
        { name: 'Fritadeira Elétrica Mondial', price: 'R$ 282,90', image: 'https://http2.mlstatic.com/D_NQ_NP_2X_668507-MLA99509383922_112025-F.webp', link: 'https://www.mercadolivre.com.br/fritadeira-eletrica-mondial-air-fry-4l-afn-40-fb-preto-127v/p/MLB20550258?matt_tool=18956390&utm_source=google_shopping&utm_medium=organic&pdp_filters=item_id%3AMLB5959844940&from=gshop' },
        { name: 'Motorola Moto G86', price: 'R$ 2,078,90', image: 'https://http2.mlstatic.com/D_NQ_NP_2X_756636-MLA99970855317_112025-F.webp', link: 'https://www.mercadolivre.com.br/motorola-moto-g86-dual-sim-512-gb-lilas-8-gb-ram/p/MLB62686775?matt_tool=18956390&utm_source=google_shopping&utm_medium=organic&pdp_filters=item_id%3AMLB5995046444&from=gshop' },
        { name: 'Caixa De Som Bluetooth', price: 'R$ 1.043,90', image: 'https://http2.mlstatic.com/D_NQ_NP_2X_626748-MLA93714367587_092025-F.webp', link: 'https://www.mercadolivre.com.br/caixa-de-som-bluetooth-tax500078-1800w-philips-preto-party-speaker/p/MLB58330478?matt_tool=18956390&utm_source=google_shopping&utm_medium=organic&pdp_filters=item_id%3AMLB5836182412&from=gshop' },
        { name: 'iPhone 17 256 GB', price: 'R$ 7,198,90', image: 'https://http2.mlstatic.com/D_NQ_NP_2X_641716-MLA94920239704_102025-F.webp', link: 'https://www.mercadolivre.com.br/iphone-17-256gb-branco-distribuidor-autorizado/p/MLB1055309009?matt_tool=18956390&utm_source=google_shopping&utm_medium=organic&pdp_filters=item_id%3AMLB4199957813&from=gshop' },
        { name: 'Mochila Viagem Feminina', price: 'R$ 129,98', image: 'https://http2.mlstatic.com/D_NQ_NP_2X_681321-MLB81603434831_122024-F-mochila-viagem-feminina-masculina-para-notebook-executiva.webp', link: 'https://produto.mercadolivre.com.br/MLB-5234223820-mochila-viagem-feminina-masculina-para-notebook-executiva-_JM?matt_tool=18956390&utm_source=google_shopping&utm_medium=organic&attributes=COLOR_SECONDARY_COLOR%3AUHJldG8%3D%2CFABRIC_DESIGN%3AT3hmb3JkL1BvbGnDqXN0ZXI%3D' },
        { name: 'Panela De Pressão Elétrica', price: 'R$ 478,90', image: 'https://http2.mlstatic.com/D_NQ_NP_2X_661078-MLA99491593886_112025-F.webp', link: 'https://www.mercadolivre.com.br/panela-de-presso-eletrica-electrolux-por-rita-lobo-6l-preta-experience-digital-pcc20-127v/p/MLB15504443?pdp_filters=item_id%3AMLB5836518874&from=gshop&matt_tool=39226283&matt_internal_campaign_id=&matt_word=&matt_source=google&matt_campaign_id=23233871478&matt_ad_group_id=188007922509&matt_match_type=&matt_network=g&matt_device=c&matt_creative=783149647178&matt_keyword=&matt_ad_position=&matt_ad_type=pla&matt_merchant_id=735098639&matt_product_id=MLB15504443-product&matt_product_partition_id=2448954567734&matt_target_id=aud-1966852281496:pla-2448954567734&cq_src=google_ads&cq_cmp=23233871478&cq_net=g&cq_plt=gp&cq_med=pla&gad_source=4&gad_campaignid=23233871478&gbraid=0AAAAAD93qcDQTe6_SRJZ8fRM0MVNlMjqf&gclid=CjwKCAiA3fnJBhAgEiwAyqmY5akUrZjZIm4XUTHmm82o0ypbWkOjvRAR-r52EWzk-jf3FnyNz2gdahoCLEEQAvD_BwE' },
        { name: 'Parafusadeira Furadeira Impacto', price: 'R$ 677,90', image: 'https://http2.mlstatic.com/D_NQ_NP_2X_792352-MLB77818952050_072024-F.webp', link: 'https://www.mercadolivre.com.br/parafusadeira-furadeira-impacto-12v-pfv074-vonder-74-pecas/up/MLBU1094224583' },
        { name: 'Kit Tênis Feminino', price: 'R$ 122,90', image: 'https://http2.mlstatic.com/D_NQ_NP_2X_960309-MLB79672815129_092024-F-kit-tnis-feminino-caminhada-casual-frete-gratis-2-pares.webp', link: 'https://produto.mercadolivre.com.br/MLB-4360025930-kit-tnis-feminino-caminhada-casual-frete-gratis-2-pares-_JM?matt_tool=18956390&utm_source=google_shopping&utm_medium=organic&attributes=COLOR_SECONDARY_COLOR%3AUHJldG8vQXp1bA%3D%3D%2CSIZE%3AMzYgQlI%3D' },
        { name: 'Tablet Positivo Vision ', price: 'R$ 122,90', image: 'https://http2.mlstatic.com/D_NQ_NP_2X_736254-MLB92102669456_092025-F.webp', link: 'https://www.mercadolivre.com.br/2423120--tablet-positivo-vision-tab-10-128gb/up/MLBU3425155092?matt_tool=18956390&utm_source=google_shopping&utm_medium=organic&pdp_filters=item_id:MLB5700751830' },
        { name: 'Celular Simples Multilaser Vita 4G ', price: 'R$ 379,90', image: 'https://http2.mlstatic.com/D_NQ_NP_2X_771052-MLB97248311833_112025-F-celular-simples-multilaser-vita-4g-com-base-carregadora.webp', link: 'https://produto.mercadolivre.com.br/MLB-3993831607-celular-simples-multilaser-vita-4g-com-base-carregadora-_JM?matt_tool=18956390&utm_source=google_shopping&utm_medium=organic' },
        { name: 'Blusa De Natal Feminina', price: 'R$ 37,78', image: 'https://http2.mlstatic.com/D_NQ_NP_2X_779144-CBT100571826386_122025-F-blusa-de-natal-feminina-de-manga-longa-com-capuz.webp', link: 'https://produto.mercadolivre.com.br/MLB-6038710966-blusa-de-natal-feminina-de-manga-longa-com-capuz-_JM?matt_tool=18956390&utm_source=google_shopping&utm_medium=organic&attributes=COLOR_SECONDARY_COLOR%3AUm9qbw%3D%3D%2CSIZE%3AWEw%3D' },
        { name: 'Telefone Barato Android Ventosa 4g', price: 'R$ 433,60', image: 'https://http2.mlstatic.com/D_NQ_NP_2X_716570-MLB90582995018_082025-F-telefone-barato-android-ventosa-4g-14pro-68-3gb32gb-ouro.webp', link: 'https://produto.mercadolivre.com.br/MLB-5635914992-telefone-barato-android-ventosa-4g-14pro-68-3gb32gb-ouro-_JM?matt_tool=18956390&utm_source=google_shopping&utm_medium=organic' },
        { name: 'Bolsa De Lado Alça Regulável ', price: 'R$ 247,74', image: 'https://http2.mlstatic.com/D_NQ_NP_2X_662134-MLB84578593422_052025-F-bolsa-de-lado-alca-regulavel-reforcada-confortavel-envio-24h.webp', link: 'https://produto.mercadolivre.com.br/MLB-3530792289-bolsa-de-lado-alca-regulavel-reforcada-confortavel-envio-24h-_JM?matt_tool=18956390&utm_source=google_shopping&utm_medium=organic&attributes=COLOR_SECONDARY_COLOR%3AQmVnZQ%3D%3D' },
        { name: 'Sapato Boneca Salto Grosso ', price: 'R$ 135,21', image: 'https://http2.mlstatic.com/D_NQ_NP_2X_838123-MLB82508422944_022025-F-sapato-boneca-salto-grosso-meia-pata-feminino-42.webp', link: 'https://produto.mercadolivre.com.br/MLB-5303668638-sapato-boneca-salto-grosso-meia-pata-feminino-42-_JM?matt_tool=18956390&utm_source=google_shopping&utm_medium=organic&attributes=COLOR_SECONDARY_COLOR%3AVmVybWVsaG8%3D%2CSIZE%3AMzkgQlI%3D' },
        { name: 'Computador Completo Intel I7 ', price: 'R$ 1,382,85', image: 'https://http2.mlstatic.com/D_NQ_NP_2X_932374-MLA99892368262_122025-F.webp', link: 'https://www.mercadolivre.com.br/computador-completo-intel-i7-16gb-ssd-256gb-215-strong-tech/p/MLB49425417#polycard_client=search-nordic&search_layout=grid&position=5&type=product&tracking_id=87594612-15ca-4305-b19e-45057a4d4d58&wid=MLB5383431272&sid=search' },
        { name: 'Apple iMac ', price: 'R$ 13,949,90', image: 'https://http2.mlstatic.com/D_NQ_NP_2X_942794-MLA99954567485_112025-F.webp', link: 'https://www.mercadolivre.com.br/apple-imac-tela-retina45k-de-24-chip-m4-da-apple-com-cpu-de-8nucleos-gpu-de-8nucleos-e-neuralengine-de-16nucleos-memoria-unificada-16gb-ssd-de-256gb-prateado-distribuidor-autorizado/p/MLB50782320?pdp_filters=item_id%3AMLB5412302002&from=gshop&matt_tool=91562990&matt_internal_campaign_id=&matt_word=&matt_source=google&matt_campaign_id=22090193891&matt_ad_group_id=180228883104&matt_match_type=&matt_network=g&matt_device=c&matt_creative=728942946678&matt_keyword=&matt_ad_position=&matt_ad_type=pla&matt_merchant_id=735125422&matt_product_id=MLB50782320-product&matt_product_partition_id=2389840739899&matt_target_id=aud-1966852281496:pla-2389840739899&cq_src=google_ads&cq_cmp=22090193891&cq_net=g&cq_plt=gp&cq_med=pla&gad_source=1&gad_campaignid=22090193891&gbraid=0AAAAAD93qcC0gvttEc8tdaHSDpG5Mxzhi&gclid=Cj0KCQiAgP_JBhD-ARIsANpEMxxqfivD13Ph0mbr7tGiv1gTwyrb49SV8eNCUGvVhTNgNkuWzfC44TMaAtHZEALw_wcB' },
        { name: 'Macbook Air M4 ', price: 'R$ 10,499,90', image: 'https://http2.mlstatic.com/D_NQ_NP_2X_943518-MLB99629113433_112025-F-macbook-air-m4-13-10-core-gpu-24gb-ram-512gb-ssd.webp', link: 'https://produto.mercadolivre.com.br/MLB-5979664986-macbook-air-m4-13-10-core-gpu-24gb-ram-512gb-ssd-_JM?matt_tool=92461930&matt_internal_campaign_id=&matt_word=&matt_source=google&matt_campaign_id=22123786010&matt_ad_group_id=171852248085&matt_match_type=&matt_network=g&matt_device=c&matt_creative=728942948121&matt_keyword=&matt_ad_position=&matt_ad_type=pla&matt_merchant_id=5679167746&matt_product_id=MLB5979664986&matt_product_partition_id=2389933078258&matt_target_id=aud-1966852281496:pla-2389933078258&cq_src=google_ads&cq_cmp=22123786010&cq_net=g&cq_plt=gp&cq_med=pla&gad_source=1&gad_campaignid=22123786010&gbraid=0AAAAAD93qcCYPKTZdxkMeeXhDbCOlwoLy&gclid=Cj0KCQiAgP_JBhD-ARIsANpEMxzvJEkJAzVlic5ekFmCri49FLl_LInEnJPYWJ9LqpS767wMLZT7losaAnzlEALw_wcB' },
        { name: 'Tablet Apple iPad  ', price: 'R$ 2,779,31', image: 'https://http2.mlstatic.com/D_NQ_NP_2X_681952-CBT93529046591_092025-F.webp', link: 'https://www.mercadolivre.com.br/apple-ipad-11-a16-128gb-12mp-wi-fi-6-5g-rosa-pantalla-retina/p/MLB2019553027#polycard_client=recommendations_home_navigation-trend-recommendations&reco_backend=machinalis-homes-univb&wid=MLB5745178822&reco_client=home_navigation-trend-recommendations&reco_item_pos=2&reco_backend_type=function&reco_id=c06b5cde-faa7-40b9-9dbe-92425758a985&sid=recos&c_id=/home/navigation-trend-recommendations/element&c_uid=9a4837b1-6866-478d-8a42-40a3e7875e44' },
        { name: 'Perfume Arabe  ', price: 'R$ 203,90', image: 'https://http2.mlstatic.com/D_NQ_NP_2X_877084-MLB98554839481_112025-F.webp', link: 'https://www.mercadolivre.com.br/perfume-arabe-salvo-eau-de-parfum--maison-alhambra-100ml/up/MLBU3562738117#reco_item_pos=2&reco_backend=item_decorator&reco_backend_type=function&reco_client=home_items-decorator-legacy&reco_id=0a18b0ca-86a8-46d5-8614-656ac31f3207&reco_model=&c_id=/home/navigation-recommendations-seed/element&c_uid=13447fb0-0866-4fd4-a374-66d0c0e59d32&da_id=navigation&da_position=2&id_origin=/home/dynamic_access&da_sort_algorithm=ranker' },
        { name: 'Camisa Masculina  ', price: 'R$ 399,90', image: 'https://http2.mlstatic.com/D_NQ_NP_2X_773201-MLB81952695754_022025-F-camisa-masculina-do-flamengo-2025-adidas.webp', link: 'https://produto.mercadolivre.com.br/MLB-5246307886-camisa-masculina-do-flamengo-2025-adidas-_JM?searchVariation=182701907094#polycard_client=splinter&c_element_order=3&deal_print_id=dcecf0a0-daa5-11f0-96d3-638601600723&L=para-o-fa-de-futebol&type=item&c_tracking_id=dcecf0a0-daa5-11f0-96d3-638601600723&c_uid=c1e2d2b5-6c2e-3bd6-883b-7cdb6a34cc7b&V=3&c_campaign=para-o-fa-de-futebol&c_id=%2Fsplinter%2Fcarouseldynamicitem&position=3&c_label=%2Fsplinter%2Fcarouseldynamicitem&c_container_id=MLB1475043-1&c_global_position=2&c_element_id=c1e2d2b5-6c2e-3bd6-883b-7cdb6a34cc7b' },
        { name: 'Sony PlayStation 5 Pro', price: 'R$ 6,649,90', image: 'https://http2.mlstatic.com/D_NQ_NP_2X_727482-MLA99962144409_112025-F.webp', link: 'https://www.mercadolivre.com.br/sony-playstation-5-pro-cfi-7020-2tb-digital-cor-branco-2024/p/MLB41975964#polycard_client=search-nordic&search_layout=grid&position=2&type=product&tracking_id=18a489de-d0e0-4345-a0bc-ecd4942c5f64&wid=MLB5259572788&sid=search' },
        { name: 'Xbox 360 Slim', price: 'R$ 1,499,90', image: 'https://http2.mlstatic.com/D_NQ_NP_2X_703048-MLA100078105131_122025-F.webp', link: 'https://www.mercadolivre.com.br/xbox-360-slim-hd-320gb-kinect-2-controles-excelente-recondicionado/p/MLB2037524062#polycard_client=search-nordic&search_layout=grid&position=1&type=product&tracking_id=2cbb1316-e7c8-45d2-944c-105abee166f0&wid=MLB4334577555&sid=search' },  
        { name: 'Projetor Vlx Hy320', price: 'R$ 213,90', image: 'https://http2.mlstatic.com/D_NQ_NP_2X_850341-MLB95383759880_102025-F-projetor-vlx-hy320-mini-4k-wi-fi-preto-bluetooth-android-13.webp', link: 'https://produto.mercadolivre.com.br/MLB-3952358003-projetor-vlx-hy320-mini-4k-wi-fi-preto-bluetooth-android-13-_JM#polycard_client=recommendations_home-deals&reco_backend=deals-model-odin&reco_client=home-deals&reco_item_pos=1&reco_backend_type=low_level&reco_id=82770932-2658-423f-8daf-c97492d2bd0a&wid=MLB3952358003&sid=recos&c_id=/home/promotions-recommendations/element&c_uid=082b7f06-eaea-4d65-9afb-10bfa1be9194' },  
        { name: 'Sapatos Ortopédicos', price: 'R$ 59,13', image: 'https://http2.mlstatic.com/D_NQ_NP_2X_878881-MLB85756755032_062025-F-sapatos-ortopedicos-confortaveis-para-mulher.webp', link: 'https://produto.mercadolivre.com.br/MLB-5433058052-sapatos-ortopedicos-confortaveis-para-mulher-_JM?matt_tool=18956390&utm_source=google_shopping&utm_medium=organic&attributes=COLOR_SECONDARY_COLOR%3AQXp1bA%3D%3D%2CSIZE%3ANDA%3D' },  
        { name: 'Cafeteira Nescafé', price: 'R$ 389,90', image: 'https://http2.mlstatic.com/D_NQ_NP_2X_760107-MLA99937163685_112025-F.webp', link: 'https://www.mercadolivre.com.br/cafeteira-nescafe-dolce-gusto-mini-me-preta-110v/p/MLB15154779?matt_tool=18956390&utm_source=google_shopping&utm_medium=organic&pdp_filters=item_id%3AMLB4129736805&from=gshop' },  
        { name: 'Apple Watch Series 9', price: 'R$ 3,288,17', image: 'https://http2.mlstatic.com/D_NQ_NP_2X_844659-MLB93669214532_102025-F.webp', link: 'https://www.mercadolivre.com.br/apple-watch-series-9-gps-45mm/up/MLBU3099036386?matt_tool=18956390&utm_source=google_shopping&utm_medium=organic&pdp_filters=item_id:MLB4017638349' },   
        { name: 'PC Gamer Completo ', price: 'R$ 3,288,17', image: 'https://http2.mlstatic.com/D_NQ_NP_2X_873573-MLA99453655932_112025-F.webp', link: 'https://www.mercadolivre.com.br/pc-gamer-completo-setup-ninja-shadow-ii-intel-core-i5-16gb-ram-ssd-240gb-placa-de-video-4gb-monitor-19-kit-perifericos/p/MLB50192742#polycard_client=search-nordic&search_layout=grid&position=2&type=product&tracking_id=748c0c1c-8307-4436-857a-20911fb29aa5&wid=MLB5932903790&sid=search' },   
        { name: 'Ar Condicionado ', price: 'R$ 3,743,91', image: 'https://http2.mlstatic.com/D_NQ_NP_2X_788364-MLA99498371222_112025-F.webp', link: 'https://www.mercadolivre.com.br/ar-condicionado-hi-wall-tcl-t-pro-20-inverter-18000-btus-frio-r-32/p/MLB43499162#polycard_client=search-nordic&search_layout=grid&position=4&type=product&tracking_id=c2f53029-f003-49e7-b30f-48d9e2bad392&wid=MLB5973985882&sid=search' }, 
        { name: 'Tênis Olympikus Challenger 5 ', price: 'R$ 260,90', image: 'https://http2.mlstatic.com/D_NQ_NP_2X_941227-MLB89274253258_082025-F-tnis-olympikus-challenger-5-caminhada-academia-original.webp', link: 'https://produto.mercadolivre.com.br/MLB-4319213229-tnis-olympikus-challenger-5-caminhada-academia-original-_JM?matt_tool=18956390&utm_source=google_shopping&utm_medium=organic&attributes=COLOR_SECONDARY_COLOR%3ATWlsaXRhci9Tb2xhcg%3D%3D%2CFABRIC_DESIGN%3ATGlzbw%3D%3D%2CSIZE%3ANDAgQlI%3D' },
        { name: 'Tênis De Corrida Masculino ', price: 'R$ 275,90', image: 'https://http2.mlstatic.com/D_NQ_NP_2X_616747-MLA99480254040_112025-F.webp', link: 'https://www.mercadolivre.com.br/tnis-de-corrida-masculino-challenger-5-olympikus/p/MLB45941075#polycard_client=recommendations_vpp-v2p-pom&reco_backend=ranker_retrieval_system_vpp_v2p&reco_model=ranker_entity_v2_retrieval_system_vpp_v2p&reco_client=vpp-v2p-pom&reco_item_pos=0&reco_backend_type=low_level&reco_id=86200fb7-9e25-4001-9bcc-666336f6d9eb&wid=MLB4367140733&sid=recos' },  
        { name: 'Liquidificador Mondial Turbo  ', price: 'R$ 75,59', image: 'https://http2.mlstatic.com/D_NQ_NP_2X_744049-MLA99539379058_122025-F.webp', link: 'https://www.mercadolivre.com.br/liquidificador-turbo-power-mondial-550w-l-99-fb/p/MLB15578948?matt_tool=18956390&utm_source=google_shopping&utm_medium=organic&pdp_filters=item_id%3AMLB4367892991&from=gshop' },
        { name: 'Batedeira Planetária  ', price: 'R$ 275,90', image: 'https://http2.mlstatic.com/D_NQ_NP_2X_876522-MLA99990720373_112025-F.webp', link: 'https://www.mercadolivre.com.br/batedeira-planetaria-mondial-700w-bp-03-b/p/MLB18623992?pdp_filters=seller_id%3A303757105#polycard_client=recommendations_pdp-seller_items-above&reco_backend=ranker-retsys-same-seller&reco_model=rk_entity_sameseller&reco_client=pdp-seller_items-above&reco_item_pos=0&reco_backend_type=low_level&reco_id=923f139d-1792-472d-bd91-ce3b98e7e302&wid=MLB6057297942&sid=recos' },
        { name: 'Capacete Masculino Moto  ', price: 'R$ 327,90', image: 'https://http2.mlstatic.com/D_NQ_NP_2X_982808-MLA99452581926_112025-F.webp', link: 'https://www.mercadolivre.com.br/capacete-para-moto-fechado-peels-spike-2-1st-vermelho-tamanho-58/p/MLB38031773#polycard_client=search-nordic&search_layout=grid&position=2&type=product&tracking_id=e8d861f2-0ae1-4574-b9da-97b10ac1c646&wid=MLB5966163002&sid=search' },
        { name: 'Carrinho de Bebê  ', price: 'R$ 899,90', image: 'https://http2.mlstatic.com/D_NQ_NP_2X_868953-MLA99927466963_112025-F.webp', link: 'https://www.mercadolivre.com.br/carrinho-de-beb-galzerano-tradicional-san-remo-unisex-vinho-cor-preto/p/MLB23089972?matt_tool=18956390&utm_source=google_shopping&utm_medium=organic&pdp_filters=item_id%3AMLB3781167577&from=gshop' },
        { name: 'Purificador De Água  ', price: 'R$ 569,90', image: 'https://http2.mlstatic.com/D_NQ_NP_2X_979948-MLB77139705573_062024-F.webp', link: 'https://www.mercadolivre.com.br/purificador-de-agua-naturalgelada-bivolt-consul-cpb34as/up/MLBU2266482221' },
        { name: 'Geladeira Consul Frost Free  ', price: 'R$ 2,843,90', image: 'https://http2.mlstatic.com/D_NQ_NP_2X_991313-MLA94809070917_102025-F.webp', link: 'https://www.mercadolivre.com.br/geladeira-consul-frost-free-duplex-crm40mk/p/MLB59805382#polycard_client=search-nordic&search_layout=grid&position=6&type=product&tracking_id=d471e13b-88fc-4588-9770-53ea893f6161&wid=MLB6020114140&sid=search' },
        { name: 'Parafusadeira Drywall  ', price: 'R$ 1,685,90', image: 'https://http2.mlstatic.com/D_NQ_NP_2X_707215-MLB48896523568_012022-F.webp', link: 'https://www.mercadolivre.com.br/parafusadeira-a-bateria-18v-p-drywall-gsr-18vec-te-sbat/up/MLBU671476050' },
        { name: 'Guitarra Strato  ', price: 'R$ 1,102,90', image: 'https://http2.mlstatic.com/D_NQ_NP_2X_654916-MLA94677060023_102025-F.webp', link: 'https://www.mercadolivre.com.br/guitarra-stratocaster-premium-phx-st-1-preto-phx-orientaco-da-mo-destro/p/MLB21022192?matt_tool=18956390&utm_source=google_shopping&utm_medium=organic&pdp_filters=item_id%3AMLB5937570034&from=gshop' },
        { name: 'Teclado Korg Pa600 Profissional  ', price: 'R$ 8,397,90', image: 'https://http2.mlstatic.com/D_NQ_NP_2X_688756-MLA99864786099_112025-F.webp', link: 'https://www.mercadolivre.com.br/teclado-korg-pa600-profissional-arranjador-c-950-sons-preto/p/MLB20957441?pdp_filters=item_id%3AMLB5909616916&from=gshop&matt_tool=14716270&matt_internal_campaign_id=&matt_word=&matt_source=google&matt_campaign_id=22090354448&matt_ad_group_id=173090599156&matt_match_type=&matt_network=g&matt_device=c&matt_creative=727882732455&matt_keyword=&matt_ad_position=&matt_ad_type=pla&matt_merchant_id=735098639&matt_product_id=MLB20957441-product&matt_product_partition_id=2389561820290&matt_target_id=pla-2389561820290&cq_src=google_ads&cq_cmp=22090354448&cq_net=g&cq_plt=gp&cq_med=pla&gad_source=4&gad_campaignid=22090354448&gbraid=0AAAAAD93qcBGCqypWmjwDCf-hxpbZcVL_&gclid=Cj0KCQiAxonKBhC1ARIsAIHq_luyjCPctQUVJg38AqmkcPRJ4INQuTtjZaMPA34iVUKfm_kv3y81aToaAgNiEALw_wcB' },
        { name: 'Teclado Arranjador Korg PA1000-br  ', price: 'R$ 25,327,90', image: 'https://http2.mlstatic.com/D_NQ_NP_2X_861790-MLB99564005512_122025-F.webp', link: 'https://www.mercadolivre.com.br/teclado-arranjador-korg-pa1000-c-garantia-de-1-ano-pa-1000/up/MLBU1415490162' },
        { name: 'Perfume Masculino Black  ', price: 'R$ 69,90', image: 'https://http2.mlstatic.com/D_NQ_NP_2X_688266-MLB94587790923_102025-F.webp', link: 'https://www.mercadolivre.com.br/perfume-masculino-black-100ml--amadeirado--aromatico-fouge/up/MLBU3179513092?pdp_filters=item_id:MLB4062791319&matt_tool=44164874&matt_internal_campaign_id=353210912&matt_word=&matt_source=google&matt_campaign_id=22060114741&matt_ad_group_id=183578934375&matt_match_type=&matt_network=g&matt_device=c&matt_creative=766942899571&matt_keyword=&matt_ad_position=&matt_ad_type=pla&matt_merchant_id=5373095571&matt_product_id=MLB4062791319&matt_product_partition_id=2434839399245&matt_target_id=pla-2434839399245&cq_src=google_ads&cq_cmp=22060114741&cq_net=g&cq_plt=gp&cq_med=pla&gad_source=4&gad_campaignid=22060114741&gbraid=0AAAAAD93qcBBWAOcFwHurGaN8F27qNJKM&gclid=Cj0KCQiAxonKBhC1ARIsAIHq_luaWWNDFy1PH3avYsH_6yNMfNl0I3VfQJZ4FmAtYZNKgywMn_gsfKsaAs-iEALw_wcB' },    
    ], []);

    // 1. Embaralha a lista completa de produtos aleatoriamente.
    // 2. Limita a exibição aos primeiros 6 produtos, ocultando o 7º e seguintes.
    const displayProducts = useMemo(() => {
        // Cria uma cópia para não modificar o array useMemo e embaralha.
        const shuffledProducts = shuffle([...allProducts]); 
        // Limita a exibição aos 6 primeiros, ocultando o 7º e seguintes.
        return shuffledProducts.slice(0, 6); 
    }, [allProducts]);

    if (displayProducts.length === 0) return null;

    return (
        <div className="mt-8 mb-10 pt-4 border-t border-gray-200">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
                <ShoppingBag className="w-6 h-6 mr-3 text-red-600 fill-none" /> YouTube Shopping
                <span className="ml-2 px-2 py-0.5 text-xs font-semibold text-white bg-red-600 rounded-md">
                    ANÚNCIO
                </span>
            </h2>
            {/* AJUSTE CRÍTICO: Alterado o layout de grade para suportar 6 colunas (lg/xl/2xl:grid-cols-6) */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-6 2xl:grid-cols-6 gap-4">
                {displayProducts.map((product, index) => (
                    <ProductCard key={index} product={product} index={index} />
                ))}
            </div>
            
        </div>
    );
};


// ===================================================================
// 5. Componentes de Skeleton (Adicionados para carregamento completo)
// ===================================================================

// Skeleton para a Prateleira de Compras
const ShoppingShelfSkeleton = () => (
    <div className="mt-8 mb-10 pt-4 border-t border-gray-200 animate-pulse">
        {/* Título da Seção */}
        <div className="h-8 w-64 bg-gray-300 rounded mb-6"></div>
        {/* Cards de Produto */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-6 2xl:grid-cols-6 gap-4">
            {/* O Skeleton agora renderiza 6 espaços */}
            {Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="bg-white border border-gray-200 rounded-xl shadow-md overflow-hidden">
                    {/* Imagem */}
                    <div className="w-full aspect-video sm:aspect-[4/3] bg-gray-300"></div>
                    {/* Detalhes */}
                    <div className="p-3">
                        <div className="h-4 bg-gray-300 rounded mb-2 w-3/4"></div>
                        <div className="h-3 bg-gray-300 rounded w-1/3"></div>
                        <div className="mt-3 h-6 bg-red-300 rounded-lg w-full"></div>
                    </div>
                </div>
            ))}
        </div>
    </div>
);


// Skeleton para o NOVO Video Banner
const VideoBannerSkeleton = () => (
    <div className="w-full max-w-full lg:max-w-[1700px] mx-auto mt-4 mb-8 animate-pulse">
        <div className="relative w-full aspect-[16/9] md:aspect-[21/9] lg:h-[450px] bg-gray-300 rounded-2xl shadow-xl overflow-hidden">
            <div className="absolute inset-0 flex flex-col justify-end p-6 sm:p-12">
                <div className="h-4 w-24 bg-gray-400 rounded mb-4"></div>
                <div className="h-8 sm:h-12 w-3/4 bg-gray-400 rounded mb-4"></div>
                <div className="h-4 w-1/2 bg-gray-400 rounded mb-6"></div>
                <div className="h-10 w-40 bg-gray-400 rounded"></div>
            </div>
        </div>
    </div>
);

// Skeleton para os Círculos (Canais/Streamers)
const YoutubersSkeleton = ({ count }) => (
    <div className="flex space-x-4 md:space-x-6 overflow-x-hidden pb-2 mt-4 md:mt-0">
        {Array.from({ length: count }).map((_, index) => (
            <div key={index} className="flex flex-col items-center flex-shrink-0 w-16 sm:w-24 animate-pulse">
                {/* Círculo do Avatar */}
                <div className="w-12 h-12 sm:w-20 sm:h-20 rounded-full bg-gray-300 p-1">
                    <div className="w-full h-full rounded-full bg-gray-200"></div>
                </div>
                {/* Linha do Nome */}
                <div className="mt-2 h-3 bg-gray-300 rounded w-full sm:w-3/4"></div>
            </div>
        ))}
    </div>
);

// Skeleton para as Tags Sugeridas
const TagsSkeleton = ({ count }) => (
    <div className="flex overflow-x-auto gap-2 mt-4 pb-2 whitespace-nowrap scrollbar-hide">
        {Array.from({ length: count }).map((_, index) => (
            <div
                key={index}
                className="flex-shrink-0 h-7 bg-gray-300 rounded-full animate-pulse"
                style={{ width: `${Math.floor(Math.random() * 40) + 60}px` }} // Largura aleatória
            ></div>
        ))}
    </div>
);

// Skeleton para os Cards de Categoria
const CategoryCardSkeleton = () => (
    <div className="grid grid-cols-2 lg:grid-cols-6 gap-4 pb-2">
        {Array.from({ length: 6 }).map((_, index) => (
            <div
                key={index}
                className="rounded-xl h-36 sm:h-40 bg-gray-300 shadow-lg animate-pulse"
            ></div>
        ))}
    </div>
);

// Skeleton para os Cards de Vídeo (Pode ser usado para Shorts e Vídeos Normais)
const VideoCardSkeleton = ({ count, isShorts = false }) => (
    <div className={`grid gap-4 ${isShorts ? 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-6' : 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-5'}`}>
        {Array.from({ length: count }).map((_, index) => (
            <div key={index} className="animate-pulse">
                {/* Área da Thumbnail */}
                <div className={`bg-gray-300 rounded-xl mb-3 ${isShorts ? 'aspect-[9/16]' : 'aspect-video'}`}></div>

                {!isShorts && (
                    <div className="flex">
                        {/* Avatar do Canal */}
                        <div className="w-9 h-9 bg-gray-300 rounded-full mr-3 flex-shrink-0"></div>
                        <div className="flex-1">
                            {/* Linha do Título */}
                            <div className="h-4 bg-gray-300 rounded mb-2 w-full"></div>
                            {/* Linha de Detalhes (Canal/Views) */}
                            <div className="h-3 bg-gray-300 rounded w-3/4 mb-1"></div>
                            <div className="h-3 bg-gray-300 rounded w-1/2"></div>
                        </div>
                    </div>
                )}
            </div>
        ))}
    </div>
);

// ===================================================================
// 6. Componente de Destaque Aleatório (Mobile Only) - AGORA COM PLAYER
// ===================================================================
const HighlightedVideoCard = ({ video }) => {
    // Extrai o ID do vídeo para o iframe
    const videoId = video.id?.videoId || video.id;

    if (!videoId) return null; // Não renderiza se não tiver ID

    return (
        <motion.div
            // AJUSTE: Reduzido o padding de p-4 para p-3 para reduzir o espaço geral.
            className="w-full mt-4 p-3 bg-white border border-red-100 rounded-xl shadow-md"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
        >
            <h2 className="text-lg font-bold text-red-600 mb-2 flex items-center">
                {/* AJUSTE: Reduzida a margem inferior de mb-3 para mb-2 */}
                <Zap className="w-5 h-5 mr-2 fill-red-600" /> VÍDEO EM DESTAQUE NO BRASIL 
            </h2>

            {/* Player de vídeo do YouTube (IFRAME) com proporção 16:9 */}
            <div className="relative w-full overflow-hidden rounded-lg" style={{ paddingTop: '56.25%' }}>
                <iframe
                    key={videoId} // Key para forçar o recarregamento do iframe quando o vídeo muda
                    className="absolute top-0 left-0 w-full h-full"
                    src={`https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`}
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    title={video.snippet?.title || "Video em Destaque"}
                />
            </div>

            {/* Título e Canal Abaixo do Player */}
            <h3 className="text-base font-semibold text-gray-800 mt-2 line-clamp-2">
                {/* AJUSTE: Reduzida a margem superior de mt-3 para mt-2 */}
                {video.snippet?.title || 'Título do Vídeo'}
            </h3>
            <p className="text-sm text-gray-500 mt-1">
                {video.snippet?.channelTitle || 'Canal Desconhecido'}
            </p>
        </motion.div>
    );
};


// ===================================================================
// 7. Componente Botão WhatsApp (Chamada)
// ===================================================================
const WhatsAppButton = ({ phoneNumber, message }) => {
    // Exemplo: +55 31 98888-8888 (com o código do país)
    const formattedNumber = phoneNumber.replace(/[^0-9]/g, '');

    // Codifica a mensagem para a URL
    const encodedMessage = encodeURIComponent(message);

    // URL do WhatsApp (pode usar 'wa.me' ou 'api.whatsapp.com')
    const whatsappUrl = `https://wa.me/${formattedNumber}?text=${encodedMessage}`;

    return (
        // O container flexível agora tem a posição fixa e controla a animação conjunta
        <div className="fixed bottom-6 right-6 z-50 flex items-center space-x-3">

            {/* Texto de Anúncio (Visível apenas em telas médias ou maiores: md:flex) */}
            <motion.div
                className="hidden md:flex items-center bg-white p-3 rounded-xl shadow-lg cursor-pointer transition-shadow hover:shadow-xl"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ type: "spring", stiffness: 300, damping: 20, delay: 0.2 }}
                onClick={() => window.open(whatsappUrl, '_blank')} // Torna o texto clicável
            >
                <span className="text-sm font-bold text-green-600 whitespace-nowrap">
                    Quer Anunciar? Chame no WhatsApp!
                </span>
            </motion.div>

            {/* Botão do WhatsApp (Ícone) */}
            <motion.a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                // Removidas as classes de posição fixa, agora aplicadas no div pai
                className="p-3 sm:p-4 bg-green-500 rounded-full shadow-2xl hover:bg-green-600 transition-colors flex-shrink-0"
                aria-label="Chamar no WhatsApp"
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: "spring", stiffness: 300, damping: 20, delay: 0.5 }}
                whileHover={{ scale: 1.15 }}
                whileTap={{ scale: 0.95 }}
            >
                <motion.svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="32"
                    height="32"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="text-white w-6 h-6 sm:w-8 sm:h-8"
                    // Animação de Pulsar
                    animate={{ scale: [1, 1.05, 1], rotate: [0, 5, -5, 0] }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                >
                    {/* Ícone do WhatsApp (Feito com SVG para evitar dependências extras) */}
                    <path d="M12.001 2.5C7.301 2.5 3.5 6.301 3.5 11.001C3.5 13.001 4.101 14.801 5.101 16.301L3.5 21.5L8.701 19.901C10.201 20.901 12.001 21.501 14.001 21.501C18.701 21.501 22.501 17.701 22.501 13.001C22.501 8.301 18.701 4.501 14.001 4.501L12.001 4.501V2.5ZM17.201 15.601C16.901 15.901 16.601 15.801 16.201 15.701C15.801 15.601 15.101 15.301 14.001 14.801C12.901 14.301 12.201 14.201 11.901 14.101C11.501 14.001 11.201 14.001 10.901 14.301C10.601 14.601 9.901 15.301 9.601 15.701C9.301 16.101 9.001 16.101 8.701 16.101C8.401 16.101 7.901 16.001 7.401 15.401C6.901 14.801 6.501 13.801 6.801 13.201C7.101 12.601 7.501 12.301 7.801 12.001C8.101 11.701 8.301 11.301 8.501 11.001C8.801 10.701 8.601 10.401 8.501 10.201C8.401 10.001 7.901 8.801 7.701 8.401C7.501 8.001 7.301 7.901 7.101 7.901C6.901 7.901 6.601 7.901 6.301 7.901C6.001 7.901 5.601 8.001 5.301 8.301C5.001 8.601 4.601 9.001 4.601 9.801C4.601 10.601 5.201 11.401 5.301 11.601C5.401 11.801 6.601 13.501 7.801 14.601C9.001 15.701 10.801 16.401 11.201 16.601C11.601 16.801 12.201 16.701 12.601 16.601C13.001 16.501 14.001 16.001 14.901 15.501C15.901 15.001 16.401 14.801 16.801 14.701C17.201 14.601 17.501 14.501 17.801 14.801C18.101 15.101 17.901 15.401 17.201 15.601Z" fill="white"/>
                </motion.svg>
            </motion.a>
        </div>
    );
};


// -------------------------------------------------------------------
// 8. Componente principal HomePage
// -------------------------------------------------------------------

const HomePage = () => {
    const [videos, setVideos] = useState([]);
    const [shortVideos, setShortVideos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchParams] = useSearchParams();

    // --- ESTADOS PARA O MODAL DE SHORTS ---
    const [isShortsModalOpen, setIsShortsModalOpen] = useState(false);
    const [currentShortIndex, setCurrentShortIndex] = useState(0);
    // --------------------------------------

    const searchQuery = searchParams.get('search');
    const category = searchParams.get('category');

    const shuffle = (array) => [...array].sort(() => Math.random() - 0.5);

    // Lista de IDs de Shorts: usada para navegação
    const shortIdsList = useMemo(() =>
        shortVideos
            .map(v => v.id?.videoId || v.id)
            .filter(id => id != null)
        , [shortVideos]);


    // FUNÇÕES DO MODAL
    const handleOpenShortsModal = useCallback((videoId) => {
        const index = shortIdsList.findIndex(id => id === videoId);
        if (index !== -1) {
            setCurrentShortIndex(index);
            setIsShortsModalOpen(true);
            document.body.style.overflow = 'hidden';
        }
    }, [shortIdsList]);

    const handleCloseShortsModal = useCallback(() => {
        setIsShortsModalOpen(false);
        setCurrentShortIndex(0);
        document.body.style.overflow = 'unset';
    }, []);

    const handleNextShort = useCallback(() => {
        if (currentShortIndex < shortIdsList.length - 1) {
            setCurrentShortIndex(prevIndex => prevIndex + 1);
        }
    }, [currentShortIndex, shortIdsList.length]);

    const handlePrevShort = useCallback(() => {
        if (currentShortIndex > 0) {
            setCurrentShortIndex(prevIndex => prevIndex - 1);
        }
    }, [currentShortIndex]);


    // FUNÇÃO PARA BUSCAR SHORTS
    const fetchShorts = useCallback(async () => {
        try {
            const searchTerms = 'Shorts';
            // Busca 16 resultados
            const shortsResult = await searchVideos(searchTerms, 16, 'short');
            const actualShorts = (shortsResult || []).filter(v => v.id?.kind === 'youtube#video');

            // EMBARALHA os resultados da API para exibição aleatória
            setShortVideos(shuffle(actualShorts));
        } catch (e) {
            console.error("Falha ao carregar Shorts:", e);
            setShortVideos([]);
        }
    }, []);

    const fetchVideos = useCallback(async () => {
        setLoading(true);
        setError(null);
        let searchTerm = '';

        try {
            let result = [];
            // AUMENTADO DE 35 PARA 60 PARA PREENCHER AS NOVAS FILEIRAS
            const VIDEO_LIMIT = 60; 

            if (searchQuery && searchQuery.trim()) {
                searchTerm = searchQuery.trim();
                result = await searchVideos(searchTerm, VIDEO_LIMIT);
            } else if (category && category.trim()) {
                searchTerm = category.trim();
                if (category === 'live') {
                    result = await getLiveStreams(VIDEO_LIMIT);
                } else if (category === 'trending') {
                    result = await getTrendingVideos(VIDEO_LIMIT);
                } else {
                    result = await searchVideos(searchTerm, VIDEO_LIMIT);
                }
            } else {
                result = await getTrendingVideos(VIDEO_LIMIT);
            }

            setVideos(shuffle(result || []));
            fetchShorts();
        } catch (error) {
            setError(error.message || 'Falha ao carregar vídeos');
            setVideos([]);
            setShortVideos([]);
        } finally {
            setLoading(false);
        }
    }, [searchQuery, category, fetchShorts]);

    useEffect(() => {
        fetchVideos();
    }, [fetchVideos]);

    // FUNÇÃO PARA PEGAR UM VÍDEO ALEATÓRIO
    const getRandomVideo = useCallback(() => {
        if (!videos || videos.length === 0) return null;
        // Pega o índice aleatório. 
        const randomIndex = Math.floor(Math.random() * videos.length);
        return videos[randomIndex];
    }, [videos]);

    const highlightedVideo = useMemo(() => getRandomVideo(), [getRandomVideo]);

    // BLOQUEIO DE INSPEÇÃO
    useEffect(() => {
        const handleContextMenu = (e) => e.preventDefault();
        const handleKeyDown = (e) => {
            if (
                e.key === 'F12' ||
                (e.ctrlKey && e.shiftKey && (e.key === 'I' || e.key === 'J' || e.key === 'C')) ||
                (e.ctrlKey && e.key === 'U')
            )
                e.preventDefault();
        };
        document.addEventListener('contextmenu', handleContextMenu);
        document.addEventListener('keydown', handleKeyDown);
        return () => {
            document.removeEventListener('contextmenu', handleContextMenu);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, []);

    const handleRetry = () => {
        setError(null);
        fetchVideos();
    };

    const getCategoryTitle = () => {
        if (searchQuery) return `Resultados para "${searchQuery}"`;
        switch (category) {
            case 'trending':
                return 'Em Alta';
            case 'live':
                return 'Ao vivo';
            default:
                return 'Em Alta';
        }
    };

    const getCategoryIcon = () => {
        if (category === 'live') return <Radio className="w-6 h-6 text-red-600" />;
        return <TrendingUp className="w-6 h-6 text-red-600" />;
    };

    const handleTagClick = (tag) => {
        const params = new URLSearchParams();
        const tagLower = tag.toLowerCase();
        // Lógica de navegação
        if (tagLower === 'live') {
            params.set('category', 'live');
        } else if (tagLower === 'em alta') {
            params.set('category', 'trending');
        } else {
            params.set('category', tagLower);
        }
        window.history.pushState({}, '', `?${params.toString()}`);
        window.dispatchEvent(new PopStateEvent('popstate'));
    };

    // DADOS FIXOS dos canais/streamers/plataformas
    const rawYoutubers = useMemo(() => [
        
        { nome: 'Antena 1 ', imagem: 'https://yt3.googleusercontent.com/zJDyq_H3MGoQrfV3D-KcxlyM8MgWk9G_ngWrhiVsl4m_AmJlUdQ_pYtHl8P79st_YdDCJ279hA=s160-c-k-c0x00ffffff-no-rj', link: 'https://www.antena1.com.br' },

        { nome: 'Rádio Globo ', imagem: 'https://yt3.googleusercontent.com/uMBNbMVOKvJOn5oXYPC5IGQK0LfWwNGUoHCnk7RXzYBQIVEpVCtR0lK9uutD7Srn5JQQASBblg=s900-c-k-c0x00ffffff-no-rj', link: 'https://radioglobo.globo.com' },

        { nome: 'Rádio Kiss FM ', imagem: 'https://yt3.googleusercontent.com/ytc/AIdro_ndE87DkTElU-O0iIXe7KKuQVum7sRiKs4j2bhUyGv0rW8=s160-c-k-c0x00ffffff-no-rj', link: 'https://kissfm.com.br' },

        { nome: '102.7 KIIS-FM ', imagem: 'https://yt3.googleusercontent.com/ytc/AIdro_kPqOT-0XrFMTV3XquWQI8I3TE6rNxsIhQPd-wcGLWVkg=s900-c-k-c0x00ffffff-no-rj', link: 'https://kiisfm.iheart.com' },

        { nome: 'Rádio e TV Justiça', imagem: 'https://yt3.googleusercontent.com/SaKGdQclMmYgSrIbC7njq32rrOV9PgGitfE1AMIJeI2eIg3Y5DogtGNkBXVACP9FRp0EsRcgJA=s900-c-k-c0x00ffffff-no-rj', link: 'https://radioetvjustica.jus.br/' },

             


      
        { nome: 'Neo Internet ', imagem: 'https://yt3.googleusercontent.com/87pi1yel4glY-At0g7117ZwlIq0XvTiPdRWI1BgApXnD5bXv6BeviSGkYzEvnwZ_QeaQXBW0=s900-c-k-c0x00ffffff-no-rj', link: 'https://www.niointernet.com.br/' },
        
        { nome: 'Massa FM ', imagem: 'https://yt3.googleusercontent.com/dbW0HFggTmxzaecuL9Gp289kD8gVIAt4qODMgzcVk89zyoKKXpytYnUIS0QHR4hoeXOradU1=s900-c-k-c0x00ffffff-no-rj', link: 'https://massa.com.br/fm/' },

        
        { nome: 'Rádio Mix FM ', imagem: 'https://yt3.googleusercontent.com/78K8GsiSqxoYi4_16ZoePXXIFWxUCdhrJ4eNe4RLNX-o8_-6Wn1OT12R86NDtvJtKvzm1Ksutw=s160-c-k-c0x00ffffff-no-rj', link: 'https://radiomixfm.com.br/' },

        { nome: 'Rádio BandNews FM ', imagem: 'https://yt3.googleusercontent.com/opWf4MkFrVl6WVzg80hEXjBR_IwkC2gzDCyjRlnObzWqpOONWFZxrzIgzGu5aOgo1MBnZA5N=s900-c-k-c0x00ffffff-no-rj', link: 'https://www.band.com.br/bandnews-fm' },

        { nome: 'Rádio CBN ', imagem: 'https://yt3.googleusercontent.com/7mTkHc1SZ4MXK3v5EywB2rMc8cRI1d_uGzL_wG9TiI1dj4avd6YVAshrn5JfMdDBaIf_n1Oy774=s900-c-k-c0x00ffffff-no-rj', link: 'https://cbn.globo.com/' },
        
        { nome: 'Rádio Itatiaia ', imagem: 'https://yt3.ggpht.com/uYr191VdxpI2mU3OusjQNLSbutYBjBwFaEku2iNwn9DVBC6xyV-62qFUJjAqnNbcLOVGkp10rw=s176-c-k-c0x00ffffff-no-rj-mo', link: 'https://www.itatiaia.com.br/aovivo' },
        { nome: 'Chupim Metropolitana ', imagem: 'https://yt3.ggpht.com/pAiC8VXnpe8Ant-LBENaTbf_vh6cda_wE02WZVOQ2ymOClppP4_DKz3nZre3H3dHt3BI-9s3=s176-c-k-c0x00ffffff-no-rj-mo', link: 'https://metropolitana.com.br/radios/metropolitana-sao-paulo/' },
        { nome: 'Rádio Tupi ', imagem: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSluQdNdic5WQf0lHgsVLXwH4nkzIatRqgkXQ&s', link: 'https://www.tupi.fm/' },
        { nome: 'Rede Super ', imagem: 'https://www.redesuper.com.br/wp-content/uploads/sites/29/2023/09/programa.jpg', link: 'https://www.redesuper.com.br' },
        { nome: 'Rit ', imagem: 'https://pbs.twimg.com/profile_images/685095110573486080/KXsaHCAQ_400x400.jpg', link: 'https://www.rittv.com.br' },
        { nome: 'Universal ', imagem: 'https://img.elo7.com.br/product/zoom/4689635/matriz-de-bordado-igreja-universal-igreja-universal.jpg', link: 'https://www.universal.org' },
        { nome: 'Band News ', imagem: 'https://imagem.natelinha.uol.com.br/grande/bandnews-logo_bc6f60bb73800d02c05386c5810d73e6023376d5.jpeg', link: 'https://bandnewstv.uol.com.br' },
        { nome: 'Fox News ', imagem: 'https://images.axios.com/e2yvV6WGivcjoHrzcUA8R_zZTPk=/0x0:1920x1080/1600x900/2025/05/06/1746546731177.jpg', link: 'https://www.foxnews.com' },
        { nome: 'BBC ', imagem: 'https://i.ytimg.com/vi/SCOmCIKWB5s/maxresdefault.jpg', link: 'https://www.bbc.com/' },
        { nome: 'E! entrenimento ', imagem: 'https://cdn.mitvstatic.com/channels/31306706-f1a3-4941-afe0-6082c6201c36_m.jpg', link: 'https://www.eonline.com' },
        { nome: 'Discovery Kids', imagem: 'https://imagem.natelinha.uol.com.br/grande/discoverykids-logo-grande.jpg', link: 'https://www.hbomax.com/br/pt' }, 
        { nome: 'Cartoon Network', imagem: 'https://mir-s3-cdn-cf.behance.net/projects/max_808/6f767d186225947.Y3JvcCwxMzgwLDEwODAsMjcwLDA.jpg', link: 'https://www.cartoonnetwork.ca/' }, 
        { nome: 'Natgeo', imagem: 'https://pop.proddigital.com.br/wp-content/uploads/sites/8/2023/07/01-7.jpg', link: 'https://www.nationalgeographicbrasil.com/' }, 
        { nome: 'A&E', imagem: 'https://images.seeklogo.com/logo-png/17/1/ae-television-logo-png_seeklogo-174928.png', link: 'https://www.aetv.com' }, 
        { nome: 'Gnt', imagem: 'https://cdn.telaviva.com.br/wp-content/uploads/2017/08/gnt.jpg', link: 'https://gshow.globo.com/gnt/' }, 
        { nome: 'Premier', imagem: 'https://s3.glbimg.com/v1/AUTH_f486c675dfaf4c6e96c25f0c21f85eb5/prod/home-share-1b75cdaa.png', link: 'https://premiere.globo.com/' },
        { nome: 'Gshow', imagem: 'https://cdn.aptoide.com/imgs/b/9/f/b9f1a08d828496934bf9ec31f1e41f86_icon.png', link: 'https://gshow.globo.com' },
        { nome: 'Abc Channel', imagem: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/54/American_Broadcasting_Company_Logo.svg/1198px-American_Broadcasting_Company_Logo.svg.png', link: 'https://abc.com/' },
        { nome: 'Sbt', imagem: 'https://upload.wikimedia.org/wikipedia/pt/thumb/4/41/Logotipo_do_SBT.svg/1200px-Logotipo_do_SBT.svg.png', link: 'https://www.instagram.com/sbt/' },
        { nome: 'Netflix', imagem: 'https://static.vecteezy.com/system/resources/previews/017/396/804/non_2x/netflix-mobile-application-logo-free-png.png', link: 'https://www.instagram.com/netflixbrasil/' },
        { nome: 'HBO Max', imagem: 'https://sm.ign.com/ign_br/cover/h/hbo-max/hbo-max_6k16.jpg', link: 'https://www.instagram.com/hbomaxbrasil/' },
        { nome: 'Prime Video', imagem: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/ca/Amazon_Prime_Video_logo_%282024%29.svg/2048px-Amazon_Prime_Video_logo_%282024%29.svg.png', link: 'https://www.instagram.com/primevideobr/' },
        { nome: 'GloboPlay', imagem: 'https://static.wixstatic.com/media/64ad72_f22b0aff0a514bb7b341dcf7740ca3ce~mv2.png/v1/fill/w_456,h_468,al_c/globoplayicon.png', link: 'https://www.instagram.com/globoplay/' },
        { nome: 'Apple TV', imagem: 'https://is1-ssl.mzstatic.com/image/thumb/PurpleSource211/v4/1d/38/04/1d380449-215e-f6e2-0ba4-68538c2be4d0/Placeholder.mill/1200x630wa.jpg', link: 'https://tv.apple.com/br' },
        { nome: 'Disney Plus', imagem: 'https://m.media-amazon.com/images/I/719t3jd2NeL.png', link: 'https://www.disneyplus.com/pt-br' },
        { nome: 'Telecine Play', imagem: 'https://t.ctcdn.com.br/iouyMS_0eW973sBqeXhVWayfe74=/108x0:1835x973/600x600/smart/i390944.jpeg', link: 'http://globoplay.globo.com/assine/telecine/' },
        { nome: 'Paramount+', imagem: 'https://m.media-amazon.com/images/I/31T6d13zC6L.png', link: 'https://www.paramountplus.com/br/' },
        { nome: 'Globo', imagem: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1f/TV_Globo_logo_%28April_2025%29.png/250px-TV_Globo_logo_%28April_2025%29.png', link: 'https://globoplay.globo.com/' },
        { nome: 'Bandeirantes', imagem: 'https://imagem.natelinha.uol.com.br/original/bandnovologo2018_8ca06c815bec5dc9de9a0de2bf5324f4d5279771.jpeg', link: 'https://www.band.com.br/' },
        { nome: 'Rede TV', imagem: 'https://imagem.natelinha.uol.com.br/original/redetv-nova-programacao_6322.jpeg', link: 'https://www.redetv.uol.com.br/' },
        { nome: 'Record', imagem: 'https://m.media-amazon.com/images/I/71ux5q--K6L.png', link: 'https://record.r7.com/' },
        // **ADICIONADOS MAIS 3 PARA GARANTIR A QUANTIDADE MÍNIMA DE 13 NO DESKTOP**
        { nome: 'Star+', imagem: 'https://i.metroimg.com/eb2y9y11BTcKWv5ZnutS0aH2gxlKSfHu9Htq757SArM/w:1200/q:85/f:webp/plain/2021/02/16164406/Canais-FOX-passam-a-se-chamar-STAR-.jpg', link: 'https://www.starplus.com/br' },
        { nome: 'Claro TV+', imagem: 'https://images.seeklogo.com/logo-png/3/1/claro-novo-logo-png_seeklogo-31174.png', link: 'https://www.clarotvmais.com.br/' },
        { nome: 'Warner Bros', imagem: 'https://logos-world.net/wp-content/uploads/2021/12/Warner-Brothers-Logo.png', link: 'https://www.wbd.com/' },
        { nome: 'Tnt', imagem: 'https://files.merca20.com/uploads/2016/02/logo-de-tnt-2016.jpg', link: 'https://tntsports.com.br' },
        { nome: 'Sportv', imagem: 'https://ftp.auvaromaia.com/wp-content/uploads/2018/05/Sportv.png', link: 'https://ge.globo.com/sportv/' },
        { nome: 'CNN Brasil', imagem: 'https://assets.b9.com.br/wp-content/uploads/2019/03/cnn-brasil.jpg', link: 'https://www.cnnbrasil.com.br/' },
        { nome: 'Fox sports', imagem: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b2/Fox_Sports_Argentina_2023.svg/1200px-Fox_Sports_Argentina_2023.svg.png', link: 'https://www.foxsports.com/' },
        { nome: 'Megapix', imagem: 'https://assets.b9.com.br/wp-content/uploads/2015/07/mega1-920x517.jpg', link: 'https://globoplay.globo.com/megapix/ao-vivo/7339152/' },
        { nome: 'Globo News', imagem: 'https://logowik.com/content/uploads/images/globonews9865.logowik.com.webp', link: 'https://g1.globo.com/globonews/' },
        { nome: 'Multishow', imagem: 'https://woomagazine.com.br/wp-content/uploads/2016/07/multi-show.jpg', link: 'https://gshow.globo.com/multishow/' },
        { nome: 'Sony', imagem: 'https://upload.wikimedia.org/wikipedia/commons/b/b9/Sony_Channel_Logo.png', link: 'https://www.sony.com.br/' },
        { nome: 'Mtv', imagem: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/68/MTV_2021_%28brand_version%29.svg/1200px-MTV_2021_%28brand_version%29.svg.png', link: 'https://www.mtv.com.br/' },
        { nome: 'Sky+', imagem: 'https://www.assistenciatecnicabr.com/wp-content/uploads/2020/06/SKY-Autorizada.png', link: 'https://www.sky.com.br/' },
        { nome: 'Axn', imagem: 'https://cdn.telaviva.com.br/wp-content/uploads/2016/02/Novo-logo-AXN.png', link: 'https://br.axn.com/' },
        { nome: 'Hbo', imagem: 'https://i.pinimg.com/736x/8b/02/00/8b020050690f955ccb306cdf51324aea.jpg', link: 'https://www.hbomax.com/br/pt' },
        { nome: 'Vivo', imagem: 'https://i.pinimg.com/474x/ca/25/e1/ca25e1fd3ebd17213f3f18b1662b0cc3.jpg', link: 'https://www.vivo.com.br/' },
        { nome: 'Tim', imagem: 'https://www.cidademarketing.com.br/marketing/wp-content/uploads/2021/07/marca_tim_.png', link: 'https://www.tim.com.br/' },
        { nome: 'Amc', imagem: 'https://images.seeklogo.com/logo-png/31/1/amc-logo-png_seeklogo-314529.png', link: 'https://www.amctv.com.br/' },
        { nome: 'Espn', imagem: 'https://cdn.iconscout.com/icon/free/png-256/free-espn-logo-icon-svg-download-png-461787.png', link: 'https://www.espn.com.br/' },
        { nome: 'Band Sports', imagem: 'https://www.portaldosjornalistas.com.br/wp-content/uploads/2021/05/BandSports.jpg', link: 'https://bandsports.uol.com.br/' },
        { nome: 'Universal TV', imagem: 'https://cloudfront-us-east-1.images.arcpublishing.com/estadao/CEQSXJVVKNCPDE45GKQW2MXCKU.jpg', link: 'https://universalplus.com.br' },
        { nome: 'Star Channel', imagem: 'https://i.ytimg.com/vi/X4qtRX3QMuc/maxresdefault.jpg', link: 'https://www.startv.pt' },
    ], []);

    const youtubers = useMemo(() => shuffle(rawYoutubers), [rawYoutubers]);

    // DADOS PARA A SEÇÃO DE CATEGORIAS
    const categories = [
        { title: 'Música', icon: Radio, linkCategory: 'Música', image: 'https://segredosdomundo.r7.com/wp-content/uploads/2019/07/75-tipos-de-musica-classica-para-voce-se-inspirar-e-conhecer-3.jpg' },
        { title: 'Jogos', icon: Gamepad2, linkCategory: 'jogos', image: 'https://png.pngtree.com/thumb_back/fh260/background/20230625/pngtree-innovative-3d-render-displaying-a-floating-game-duo-joystick-on-a-image_3681771.jpg' },
        { title: 'Comédia', icon: Mic, linkCategory: 'Comédia', image: 'https://thumbs.dreamstime.com/b/homem-engra%C3%A7ado-com-um-terno-vermelho-mostrando-smartphone-contra-o-fundo-amarelo-389430202.jpg' },
        { title: 'Filmes', icon: Film, linkCategory: 'filmes', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQu0ABCvxVlmxgpp0DuUC9Bq6j2Wgoqal7urg&s' },
        { title: 'Esportes', icon: Trophy, linkCategory: 'esportes', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ0tHTe2sLfUFI1wjD9SNSuR9sTa9d1kBunMg&s' },
        { title: 'Foco', icon: Heart, linkCategory: 'bem-estar', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQszPZ2VKzcClZVa0G240cdFuK0YZbUm2E0rw&s' },
    ];

    const allSuggestedTags = [
        'Pinbal', 'Usa', 'Brasil', 'Ator', 'Atriz', 'Artes', 'Jogos', 'Notícias', 'Podcasts', 'Filmes', 'Esportes', 'Shorts',
        'Comédia', 'Músicas', 'Futebol', 'Youtubers', 'Animação', 'Trailers', 'Estreia', 'Trailers', 'Esportes', 'Nfl',
    ];

    const mobileTags = allSuggestedTags.slice(0, 6);
    const mobileYoutubers = youtubers.slice(0, 5);
    const desktopYoutubers = youtubers.slice(0, 13);

    const renderYoutubers = (list) => (
        list.map((youtuber, index) => (
            <motion.a
                key={youtuber.nome}
                href={youtuber.link}
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ scale: 1.08 }}
                className="flex flex-col items-center flex-shrink-0 cursor-pointer w-16 sm:w-24"
            >
                <div
                    className="w-12 h-12 sm:w-20 sm:h-20 rounded-full p-1 bg-white"
                    style={{
                        background: 'linear-gradient(45deg, #feda75, #fa7e1e, #d62976, #962fbf)',
                    }}
                >
                    <img
                        src={youtuber.imagem}
                        alt={youtuber.nome}
                        className="w-full h-full object-cover rounded-full ring-2 ring-white"
                    />
                </div>
                <p className="mt-2 text-xs sm:text-sm text-gray-700 font-medium text-center">{youtuber.nome}</p>
            </motion.a>
        ))
    );


    if (loading) {
        return (
            <div className="px-4 pt-20 sm:p-6 min-h-screen">
                <div className="max-w-[1700px] mx-auto">
                    <div className="h-8 w-48 bg-gray-300 rounded mb-4 animate-pulse"></div>
                    <TagsSkeleton count={6} />
                    <VideoBannerSkeleton />
                    <div className="hidden sm:flex space-x-6 justify-center w-full">
                        <YoutubersSkeleton count={13} />
                    </div>
                    <div className="flex sm:hidden overflow-x-auto space-x-3 scrollbar-hide">
                        <YoutubersSkeleton count={5} />
                    </div>
                    <div className="sm:hidden w-full mt-4 p-4 bg-gray-100 rounded-xl animate-pulse">
                        <div className="h-4 w-32 bg-gray-300 rounded mb-3"></div>
                        <div className="relative w-full overflow-hidden rounded-lg" style={{ paddingTop: '56.25%' }}>
                            <div className="absolute top-0 left-0 w-full h-full bg-gray-300"></div>
                        </div>
                    </div>
                    <div className="sm:hidden">
                        <hr className="my-6 border-gray-200" />
                    </div>
                    <div className="my-6">
                        <VideoCardSkeleton count={10} />
                    </div>
                    <ShoppingShelfSkeleton />
                    <div className="my-10 pt-4 border-t border-gray-200">
                        <div className="h-8 w-64 bg-gray-300 rounded mb-6 animate-pulse"></div>
                        <CategoryCardSkeleton />
                    </div>
                    <hr className="my-8 border-gray-200" />
                    <div className="my-8">
                        <div className="h-8 w-56 bg-gray-300 rounded mb-4 animate-pulse"></div>
                        <VideoCardSkeleton count={6} isShorts={true} />
                        <hr className="my-8 border-gray-200" />
                    </div>
                    <VideoCardSkeleton count={15} />
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="px-4 pt-20 sm:p-6 min-h-screen">
                <div className="max-w-[1700px] mx-auto">
                    <div className="text-center py-12">
                        <div className="mb-4">
                            <Search className="w-16 h-16 text-red-300 mx-auto mb-4" />
                        </div>
                        <h2 className="text-xl font-semibold text-gray-600 mb-2">Oops! Algo deu errado</h2>
                        <p className="text-gray-500 mb-4">{error}</p>
                        <button
                            onClick={handleRetry}
                            className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                        >
                            Tentar Novamente
                        </button>
                    </div>
                </div>
            </div>
        );
    }


    return (
        <div className="px-4 pt-20 sm:p-6 min-h-screen">
            <div className="max-w-[1700px] mx-auto">

                <div className="mb-6 border-b border-gray-200 pb-4">
                    <div className="flex items-center space-x-3 mb-2">
                        {getCategoryIcon()}
                        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">{getCategoryTitle()}</h1>
                    </div>

                    <div className="flex overflow-x-auto gap-2 mt-4 pb-2 whitespace-nowrap scrollbar-hide">
                        <div className="flex overflow-x-auto gap-2 whitespace-nowrap scrollbar-hide">
                            {(window.innerWidth < 640 ? mobileTags : allSuggestedTags).map((tag) => (
                                <button
                                    key={tag}
                                    onClick={() => handleTagClick(tag)}
                                    className="flex-shrink-0 px-3 py-1 bg-gray-100 hover:bg-gray-200 text-xs font-medium text-gray-800 rounded-full transition-colors flex items-center"
                                >
                                    {tag}
                                </button>
                            ))}
                        </div>
                    </div>

                    <VideoBanner videos={videos} />

                    <div className="flex sm:hidden overflow-x-auto scrollbar-hide pb-2 mt-4 md:mt-0">
                        <div className="flex space-x-4">
                            {renderYoutubers(mobileYoutubers)}
                        </div>
                    </div>

                    <div className="hidden sm:flex space-x-6 justify-center w-full pb-2 mt-4 md:mt-0">
                        {renderYoutubers(desktopYoutubers)}
                    </div>

                    {highlightedVideo && (
                        <div className="sm:hidden">
                            <HighlightedVideoCard video={highlightedVideo} />
                        </div>
                    )}


                    {category === 'live' && videos.length > 0 && (
                        <p className="text-sm text-red-600 mt-2 flex items-center">
                            <Radio className="w-4 h-4 mr-1" /> Transmissões ao vivo do Brasil e mundo
                        </p>
                    )}
                </div>

                {/* --- PRIMEIRA FILEIRA DE VÍDEOS NORMAIS (0 a 10) --- */}
                <motion.div
                    className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-5 gap-4"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                >
                    {videos.slice(0, 10).map((video, index) => {
                        const isLive = video.snippet?.liveBroadcastContent === 'live' || video.liveStreamingDetails?.actualStartTime || category === 'live';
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

                {/* ========================================================== */}
                {/* 🛒 SEÇÃO YOUTUBE SHOPPING 🛒 */}
                {/* ========================================================== */}
                <ShoppingShelf />

                {/* ========================================================== */}
                {/* 🆕 NOVAS FILEIRAS ABAIXO DO SHOPPING (10 a 20) 🆕 */}
                {/* ========================================================== */}
                {videos.length > 10 && (
                    <div className="mt-8 mb-10">
                        <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                            <TrendingUp className="w-5 h-5 mr-2 text-red-600" /> Recomendados para você
                        </h3>
                        <motion.div
                            className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-5 gap-4"
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.3 }}
                        >
                            {videos.slice(10, 20).map((video, index) => {
                                const isLive = video.snippet?.liveBroadcastContent === 'live';
                                return (
                                    <VideoCard key={video.id?.videoId || `vid-shop-${index}`} video={video} isLive={isLive} />
                                );
                            })}
                        </motion.div>
                    </div>
                )}

                {/* ========================================================== */}
                {/* === SEÇÃO DE CATEGORIAS === */}
                {/* ========================================================== */}
                <div className="my-10 pt-4 border-t border-gray-200">
                    <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
                        <Circle className="w-5 h-5 mr-3 text-red-600 fill-red-600" /> Canais por Categoria
                    </h2>
                    <div className="grid grid-cols-2 lg:grid-cols-6 gap-4 overflow-x-auto lg:overflow-x-visible pb-2">
                        {categories.map((cat, index) => (
                            <CategoryCard
                                key={cat.linkCategory}
                                title={cat.title}
                                icon={cat.icon}
                                image={cat.image}
                                linkCategory={cat.linkCategory}
                                onClick={handleTagClick}
                            />
                        ))}
                    </div>
                </div>
                
                {/* ========================================================== */}
                {/* 🆕 NOVAS FILEIRAS ABAIXO DAS CATEGORIAS (20 a 30) 🆕 */}
                {/* ========================================================== */}
                {videos.length > 20 && (
                    <div className="mt-8 mb-10">
                        <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                            <Film className="w-5 h-5 mr-2 text-red-600" /> Continue Assistindo
                        </h3>
                        <motion.div
                            className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-5 gap-4"
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.3 }}
                        >
                            {videos.slice(20, 30).map((video, index) => {
                                const isLive = video.snippet?.liveBroadcastContent === 'live';
                                return (
                                    <VideoCard key={video.id?.videoId || `vid-cat-${index}`} video={video} isLive={isLive} />
                                );
                            })}
                        </motion.div>
                    </div>
                )}

                <hr className="my-8 border-gray-200" />

                {/* --- SEÇÃO DE SHORTS (9:16) --- */}
                {shortVideos.length > 0 && (
                    <div className="my-8">
                        <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
                            <Zap className="w-6 h-6 mr-2 text-red-500" fill="currentColor" /> Shorts em Destaque
                        </h2>
                        <motion.div
                            className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-6 gap-4"
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.5, delay: 0.1 }}
                        >
                            {shortVideos.slice(0, 6).map((video, index) => (
                                <ShortCard
                                    key={video.id?.videoId || `short-${index}`}
                                    video={video}
                                    index={index}
                                    onOpenModal={handleOpenShortsModal}
                                />
                            ))}
                        </motion.div>
                        <hr className="my-8 border-gray-200" />
                    </div>
                )}

                {/* --- VÍDEOS RESTANTES (30 em diante) --- */}
                <motion.div
                    className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-5 gap-4"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.3, delay: 0.2 }}
                >
                    {/* Renderiza o restante dos vídeos normais (a partir do índice 30) */}
                    {videos.slice(30).map((video, index) => {
                        const isLive = video.snippet?.liveBroadcastContent === 'live' || video.liveStreamingDetails?.actualStartTime || category === 'live';
                        return (
                            <motion.div
                                key={video.id?.videoId || video.id || `video-rest-${index}`}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.3, delay: Math.min(index * 0.02, 0.5) }}
                            >
                                <VideoCard video={video} isLive={isLive} />
                            </motion.div>
                        );
                    })}
                </motion.div>

            </div>

            <WhatsAppButton
                phoneNumber="5531982845056"
                message="Olá! Gostaria de informações sobre como anunciar."
            />
            <ShortsModal
                currentShortIndex={currentShortIndex}
                shortsList={shortIdsList}
                isOpen={isShortsModalOpen}
                onClose={handleCloseShortsModal}
                onNext={handleNextShort}
                onPrev={handlePrevShort}
            />
        </div>
    );
};

export default HomePage;