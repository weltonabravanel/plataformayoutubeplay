import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Play, Pause, Volume2, VolumeX } from 'lucide-react';

const ads = [ 
  // ... (Sua lista de comerciais)
  { id: 'PnB_pxLVKlQ', title: 'Comercial da Youtube NA TV' },
  { id: 'd7rmr-Hh38Q', title: 'Comercial da Youtube Music' },
  { id: '7dLUdbTfq-M', title: 'Comercial da Youtube PREMIUM' },
  { id: 'rWb0xPn844U', title: 'Comercial da ZAPPING' },
  { id: '4ifTBHztxKk', title: 'Comercial da Claro tv +' },
  { id: '9Patzin8aE4', title: 'Comercial da Claro 2' },
  { id: 'u9q0nfJ6I40', title: 'Comercial da Claro 3' },
  { id: 'r_HEOiauEcs', title: 'Comercial da Claro 4' },
  { id: 'JKcf2HnxvoA', title: 'Comercial da Claro 5' },
  { id: '5kg6It6MmQ4', title: 'Comercial da Claro chip 6' },
  { id: 'Wdq7g3J3poY', title: 'Comercial da Claro 7' },
  { id: 'muXjiw5hS7w', title: 'Comercial da Sumaup' },
  { id: '8Cbl2ovxnu4', title: 'Comercial do Miojo 2' },
  { id: 'XN5k1iTOmH0', title: 'Comercial da copasa' },
  { id: 'bQB-TCBT2R8', title: 'Comercial da Fiat 2' },
  { id: '7MgUlIKbSu4', title: 'Comercial do sicoob' },
  { id: '7dSs84BWXnE', title: 'Comercial do Sicredi' },
  { id: 'NuGL1geVCMs', title: 'Comercial do globo play' },
  { id: 'IKhDiTqg4rs', title: 'Comercial do WIX' },
  { id: 'R0BiImT2Ju0', title: 'Comercial do Banco do Brasil alok' },
  { id: '0cEB5gQvonw', title: 'Comercial da apple' },
  { id: 'JygLywGs81g', title: 'Comercial do coope nuds 2' },
  { id: 'fUa5HqR692M', title: 'comercial geely brfai' },
  { id: 'GnvKpOs993Y', title: 'Comercial do Disney plus brasileirao' },
  { id: 'yYxzKdNh1AQ', title: 'Comercial da Bebida Sweeps' },
  { id: 'ryn11yEC3uY', title: 'Comercial da Umbler' },
  { id: 'DG1VmhIsWBY', title: 'Comercial da UNIP' },
  { id: 'HatwNrQK-3Y', title: 'Comercial da EbookMaker AI' },
  { id: 'XDsookljujQ', title: 'Comercial do tik tok' },
  { id: 'UF7farFYDq8', title: 'Comercial elementos disney' },
  { id: 'i1C9zrtqcb0', title: 'Comercial da xp investimentos' },
  { id: 'S-ag4dkPi4E', title: 'Comercial da FAAP' },
  { id: 'JXaxA0Kb1ro', title: 'Comercial da acnur' },
  { id: 'um7BxX4Ey-k', title: 'Comercial da vivo controle' },
  { id: 'uB-7mo98sK4', title: 'Comercial da Disney' },
  { id: 'xzxTsEapHws', title: 'Comercial da HOSTINGER BLACK FRIDAY' },
  { id: 'ezYaQ7MLn1k', title: 'Comercial da HostGator' },
  { id: 'fQPBHfFI_uo', title: 'Comercial Bradesco' },
  { id: 'IM1NYWPPbCE', title: 'Comercial Mercado livre' },
  { id: '7EfcDCFekCc', title: 'Comercial BB' },
  { id: 'gs2vNBRd3zU', title: 'Comercial CLARO' },
  { id: '5SDtvLXp-xY', title: 'Comercial neo' },
  { id: '-D5rDDA3wx8', title: 'Comercial Pag Bank' },
  { id: 'mz_tocaTVZs', title: 'Comercial da tim' },
  { id: '5_0dtqmuMGo', title: 'Comercial da itau 1' },
  { id: 'u4i3aC1NBGk', title: 'Comercial da itau 2' },
  { id: 'KN8lni14kPA', title: 'Comercial da FIAT' },
  { id: 'XAAewrJBLEg', title: 'Comercial da Volkswagen' },
  { id: 'P3Z6SI_FOFI', title: 'Comercial da Mercado pago' },
  { id: 'RT7-RhpTc2M', title: 'Comercial da NUBANK' },
  { id: 'y4hnpFLYWQY', title: 'Comercial da clarotvmais' },
  { id: 'KdDjxiTsHcc', title: 'Comercial da Sapter' },
  { id: 'YoxSUfjQXjw', title: 'Comercial da TIM 2' },
  { id: 'O9E5F8N1V1Y', title: 'Comercial da PEPSI' },
  { id: 'HzJZDj7xBwk', title: 'Comercial da Brastemp' },
  { id: 'N5p5cWl-As8', title: 'Comercial da DISNEY PLUS' },
  { id: 'r_HEOiauEcs', title: 'Comercial da CLARO 2' },
  { id: 'j7ZL90tNo3Q', title: 'Comercial da SKY' },
  { id: 'RvrDGKW31qQ', title: 'Comercial da DOLLY' },
  { id: 'lVSmNIwFORw', title: 'Comercial da clubsocial' },
  { id: 'oPiEFljjKa0', title: 'Comercial da HAWAIANAS' },
  { id: 'A2ETFtYmrJs', title: 'Comercial da MIOJO' },
  { id: 'rqDPAieWE8w', title: 'Comercial do google gemini' },
  { id: '6wUn8hLuDJY', title: 'Comercial da cupnods' },
  { id: 'lLy4lMDGheY', title: 'Comercial da chevrolet' },
  { id: 'bncsyxoJvtI', title: 'Comercial dos postos petrobras' },
  { id: 'QU0dXTQ5WKk', title: 'Comercial da CVC' },
  { id: 'Mrt8BXfoKL4', title: 'Comercial da VALE' },
  { id: 'dgXnzueI9GE', title: 'Comercial dO SANTANDER' },
  { id: '1ZFMcmMDLrw', title: 'Comercial da NATURA' },
  { id: 'm51fBAVdNEQ', title: 'Comercial da NATURA' },
  { id: 'i1rWUSacMg4', title: 'Comercial da bling' },
  { id: 'FvKBXnywz8Q', title: 'Comercial da canva' },
  { id: '21InBxVO7Wc', title: 'Comercial do BNDES' },
  { id: 'Adqbk8satFM', title: 'Comercial da godady' },
  { id: '3mio8rvxNKE', title: 'Comercial da shineray' },
  { id: 'zKDZiwLVnvI', title: 'Comercial da Cemig' },
  { id: 'wnS837Cwn5s', title: 'Comercial da Vaio' },
  { id: 'FHAmlqdlQJw', title: 'Comercial da ElevenLabs' },
  { id: 'Gsf5e1F9m9Y', title: 'Comercial da Cartão XP' },
  { id: '8atC_ZfaPmE', title: 'Comercial da BITRIX' },
  { id: 'qtDnMasjeW4', title: 'Comercial da TIM 3' },
  { id: 'MHIlCrVLvgA', title: 'Comercial da V4' },
  { id: 'ASznhrKumWg', title: 'Comercial dO the voice brasil' },
  { id: '3GhPvAAGMvw', title: 'Comercial da Filmora' },
  { id: '9qCemMoyJxE', title: 'Comercial do Quinto andar' },
  { id: '3kKGBYFKEN8', title: 'Comercial do Resort La Torre' },
  { id: 'RbWppVs18RM', title: 'Comercial da Sansung' },
];

// Função auxiliar para obter N elementos únicos de um array
const getRandomUniqueElements = (arr, n) => {
  const result = [];
  const tempArr = [...arr];
  for (let i = 0; i < n && tempArr.length > 0; i++) {
    const randomIndex = Math.floor(Math.random() * tempArr.length);
    result.push(tempArr[randomIndex]);
    tempArr.splice(randomIndex, 1);
  }
  return result;
};


const VideoPlayer = ({ videoId, title, isLive = false }) => {
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [volume, setVolume] = useState(50);
  // Removido currentAd e isAdPlaying, pois agora usamos uma playlist
  const [skipAdVisible, setSkipAdVisible] = useState(false); // Visibilidade do botão Pular Comercial
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isSeeking, setIsSeeking] = useState(false);

  // NOVO ESTADO: Gerencia a fila de reprodução e o índice atual
  const [playlist, setPlaylist] = useState([]);
  const [currentVideoIndex, setCurrentVideoIndex] = useState(0);
  
  const videoRef = useRef(null);

  // EFEITO para montar a playlist ao carregar o componente
  useEffect(() => {
    // 1. Seleciona 2 comerciais únicos aleatoriamente
    const randomAds = getRandomUniqueElements(ads, 2);
    
    // 2. Monta a playlist: [Comercial 1, Comercial 2, Vídeo Principal]
    const fullPlaylist = [
      ...randomAds.map(ad => ({ ...ad, type: 'ad' })),
      { id: videoId, title: title, type: 'main' }
    ];

    setPlaylist(fullPlaylist);
    setCurrentVideoIndex(0); // Começa no primeiro item (Comercial 1)
  }, [videoId, title]);

  // EFEITO para controlar a visibilidade do botão 'Pular Comercial'
  useEffect(() => {
    // Apenas mostra o botão 'Pular Comercial' para os vídeos do tipo 'ad'
    const isAd = playlist[currentVideoIndex]?.type === 'ad';
    setSkipAdVisible(isAd);
  }, [currentVideoIndex, playlist]);


  const togglePlay = () => {
    if (!videoRef.current) return;
    const action = isPlaying ? 'pauseVideo' : 'playVideo';
    videoRef.current.contentWindow.postMessage(`{"event":"command","func":"${action}","args":""}`, '*');
    setIsPlaying(!isPlaying);
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    const command = isMuted ? 'unMute' : 'mute';
    videoRef.current.contentWindow.postMessage(`{"event":"command","func":"${command}","args":""}`, '*');
    setIsMuted(!isMuted);
  };

  const handleVolumeChange = (e) => {
    const newVolume = parseInt(e.target.value);
    setVolume(newVolume);
    setIsMuted(newVolume === 0);
    if (videoRef.current) {
      videoRef.current.contentWindow.postMessage(`{"event":"command","func":"setVolume","args":[${newVolume}]}`, '*');
    }
  };

  // Lógica para avançar para o próximo vídeo
  const goToNextVideo = useCallback(() => {
    setCurrentVideoIndex(prevIndex => {
      const nextIndex = prevIndex + 1;
      if (nextIndex < playlist.length) {
        // Reinicia o tempo para 0 para o novo vídeo
        setCurrentTime(0); 
        setDuration(0);
        setIsPlaying(true); // Tenta dar play no próximo vídeo
        return nextIndex;
      }
      // Se for o último vídeo, mantém o índice (pode pausar ou fazer algo mais se desejar)
      setIsPlaying(false); 
      return prevIndex;
    });
  }, [playlist]);

  const skipAd = () => {
    // Pula para o próximo vídeo da playlist
    goToNextVideo();
  };

  const getEmbedUrl = (id) => {
    const baseUrl = `https://www.youtube.com/embed/${id}`;
    const params = new URLSearchParams({
      autoplay: '1',
      controls: '0',
      modestbranding: '1',
      rel: '0',
      enablejsapi: '1',
      origin: window.location.origin,
      playsinline: '1',
      fs: '1',
      mute: isMuted ? '1' : '0',
    });
    return `${baseUrl}?${params.toString()}`;
  };
  
  // O vídeo atual é determinado pelo índice na playlist
  const currentVideo = playlist[currentVideoIndex];
  const isAdPlaying = currentVideo?.type === 'ad';


  // EFEITO PRINCIPAL DE MENSAGENS E REPRODUÇÃO
  useEffect(() => {
    // Intervalo para obter o tempo (currentTime e duration)
    const interval = setInterval(() => {
      if (!videoRef.current || isSeeking || !currentVideo) return;
      videoRef.current.contentWindow.postMessage('{"event":"listening"}', '*');
      videoRef.current.contentWindow.postMessage('{"event":"command","func":"getCurrentTime","args":""}', '*');
      videoRef.current.contentWindow.postMessage('{"event":"command","func":"getDuration","args":""}', '*');
    }, 500);

    // Listener para eventos do iframe (como infoDelivery e stateChange)
    const handleMessage = (e) => {
      if (!e.data) return;
      try {
        const data = JSON.parse(e.data);
        
        // Atualização de tempo e duração
        if (data.event === 'infoDelivery') {
          if (data.info?.currentTime && !isSeeking) setCurrentTime(data.info.currentTime);
          if (data.info?.duration) setDuration(data.info.duration);
          if (data.info?.playerState === 1) setIsPlaying(true); // Reproduzindo
          if (data.info?.playerState === 2) setIsPlaying(false); // Pausado
          
        }
        
        // StateChange é um evento crucial para saber quando o vídeo termina
        // O estado 0 (ENDED) é quando o vídeo acaba.
        if (data.event === 'infoDelivery' && data.info?.playerState === 0) {
            goToNextVideo();
        }

      } catch (err) {
        // console.error("Erro ao parsear mensagem do iframe:", err);
      }
    };

    window.addEventListener('message', handleMessage);
    return () => {
      clearInterval(interval);
      window.removeEventListener('message', handleMessage);
    };
  }, [isSeeking, currentVideo, goToNextVideo]); // Dependências atualizadas

  // EFEITO para garantir que o autoplay funcione quando o iframe é recarregado
  // (por exemplo, ao pular para o próximo vídeo)
  useEffect(() => {
    if (currentVideo && videoRef.current) {
      // Pequeno atraso para garantir que o iframe carregou e a API está pronta
      const playTimeout = setTimeout(() => {
        if (isPlaying) {
          videoRef.current.contentWindow.postMessage('{"event":"command","func":"playVideo","args":""}', '*');
        }
        // Aplica o volume inicial
        videoRef.current.contentWindow.postMessage(`{"event":"command","func":"setVolume","args":[${volume}]}`, '*');
      }, 500); 

      return () => clearTimeout(playTimeout);
    }
  }, [currentVideo, isPlaying, volume]);


  const formatTime = (time) => {
    if (isNaN(time) || time < 0) return '00:00';
    const minutes = Math.floor(time / 60).toString().padStart(2, '0');
    const seconds = Math.floor(time % 60).toString().padStart(2, '0');
    return `${minutes}:${seconds}`;
  };

  if (!currentVideo) {
    return <div className="text-white">Carregando player...</div>;
  }

  // Se for Live ou o vídeo principal, a barra de progresso e o tempo são úteis.
  const showProgressControl = currentVideo.type === 'main' && !isLive;


  return (
    <div className="relative bg-black rounded-lg overflow-hidden group mt-0 md:mt-[2cm]">
      {/* Botão Pular Comercial, visível apenas para anúncios */}
      {isAdPlaying && skipAdVisible && (
        <div
          className="absolute bottom-12 right-4 z-10 bg-red-600 text-white px-4 py-2 rounded-full cursor-pointer hover:bg-red-700 transition"
          onClick={skipAd}
        >
          Pular Comercial ({currentVideoIndex + 1} de {playlist.length - 1})
        </div>
      )}

      {/* Título do vídeo/comercial */}
      <div className="absolute top-0 left-0 p-4 z-10 text-white bg-black/50 rounded-br-lg text-sm font-semibold">
        {isAdPlaying ? `Comercial (${currentVideoIndex + 1} de ${playlist.length - 1}): ${currentVideo.title}` : currentVideo.title}
      </div>


      <iframe
        // A chave `key` é importante para forçar o React a recriar o iframe (e recarregar o vídeo)
        // sempre que o `currentVideo.id` mudar.
        key={currentVideo.id} 
        ref={videoRef}
        src={getEmbedUrl(currentVideo.id)}
        title={currentVideo.title}
        className="w-full aspect-video"
        frameBorder="0"
        allow="autoplay; encrypted-media; picture-in-picture"
        allowFullScreen
      />

      <div className="absolute bottom-0 left-0 w-full px-4 pb-3 bg-gradient-to-t from-black/70 via-black/40 to-transparent">
        
        {/* Barra de progresso visível apenas para o vídeo principal (não live) */}
        {showProgressControl && (
          <input
            type="range"
            min="0"
            max={duration || 0}
            step="0.1"
            value={currentTime}
            onChange={(e) => setCurrentTime(parseFloat(e.target.value))}
            onMouseDown={() => setIsSeeking(true)} // Inicia a busca (seeking)
            onMouseUp={(e) => {
              const value = parseFloat(e.target.value);
              videoRef.current?.contentWindow.postMessage(`{"event":"command","func":"seekTo","args":[${value}, true]}`, '*');
              setIsSeeking(false); // Finaliza a busca
            }}
            className="w-full h-1 bg-gray-600 rounded-lg appearance-none cursor-pointer accent-red-600"
          />
        )}


        <div className="flex items-center justify-between mt-2">
          <div className="flex items-center space-x-4">
            
            {/* Botão de Play/Pause (apenas para o vídeo principal, o anúncio toca automaticamente) */}
            <button onClick={togglePlay} className="bg-black/50 text-white p-2 rounded-full hover:bg-black/70 transition">
              {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6" />}
            </button>

            {/* Controle de Mudo/Volume */}
            <button onClick={toggleMute} className="bg-black/50 text-white p-2 rounded-full hover:bg-black/70 transition">
              {isMuted ? <VolumeX className="w-6 h-6" /> : <Volume2 className="w-6 h-6" />}
            </button>
            <input
              type="range"
              min="0"
              max="100"
              step="1"
              value={volume}
              onChange={handleVolumeChange}
              className="w-24 h-1 bg-gray-600 rounded-lg appearance-none cursor-pointer accent-red-600"
            />

            {/* Exibição de Tempo (somente para o vídeo principal) */}
            {showProgressControl && (
              <div className="text-white bg-black/50 px-2 py-1 rounded text-sm">
                {formatTime(currentTime)} / {formatTime(duration)}
              </div>
            )}
            
          </div>
          {/* Você pode adicionar mais controles aqui (Configurações, Fullscreen, etc.) */}
        </div>
      </div>
    </div>
  );
};

export default VideoPlayer;