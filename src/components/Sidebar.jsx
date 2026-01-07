import React from 'react';
import { Home, TrendingUp, Music, Film, Gamepad2, Newspaper, Trophy, Podcast, Lightbulb, Shirt, History, Clock, ThumbsUp, Download, Radio } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

const Sidebar = ({ isOpen, isMobile }) => {
  const navigate = useNavigate();

  const menuItems = [
    { icon: Home, label: 'Início', path: '/' },
    { icon: TrendingUp, label: 'Em alta', path: '/?category=trending' },
    { icon: Radio, label: 'Ao vivo', path: '/?category=Ao vivo' },
    { icon: Music, label: 'Música', path: '/?category=música' },
    { icon: Film, label: 'Filmes', path: '/?category=filmes' },
    { icon: Gamepad2, label: 'Jogos', path: '/?category=jogos' },
    { icon: Newspaper, label: 'Notícias', path: '/?category=notícias' },
    { icon: Trophy, label: 'Esportes', path: '/?category=esportes' },
    { icon: Lightbulb, label: 'Aprender', path: '/?category=educação' },
    { icon: Shirt, label: 'Moda', path: '/?category=moda' },
    { icon: Podcast, label: 'Podcast', path: '/?category=podcast' }
    
  ];

  const libraryItems = [
    { icon: History, label: 'Histórico' },
    { icon: Clock, label: 'Assistir mais tarde' },
    { icon: ThumbsUp, label: 'Vídeos curtidos' },
    { icon: Download, label: 'Downloads' }
  ];

  const sidebarVariants = {
    open: {
      x: 0,
      transition: {
        type: "spring",
        stiffness: 300,
        damping: 30
      }
    },
    closed: {
      x: isMobile ? -280 : -64,
      transition: {
        type: "spring",
        stiffness: 300,
        damping: 30
      }
    }
  };

  const overlayVariants = {
    open: { opacity: 1, pointerEvents: 'auto' },
    closed: { opacity: 0, pointerEvents: 'none' }
  };

  return (
    <>
      <AnimatePresence>
        {isMobile && isOpen && (
          <motion.div
            className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
            variants={overlayVariants}
            initial="closed"
            animate="open"
            exit="closed"
            onClick={() => {}}
          />
        )}
      </AnimatePresence>

      <motion.aside
        className={`fixed left-0 top-16 w-64 h-[calc(100vh-4rem)] bg-white border-r border-gray-200 overflow-y-auto z-50 ${
          isMobile ? 'shadow-xl' : ''
        }`}
        variants={sidebarVariants}
        animate={isOpen ? "open" : "closed"}
        initial={false}
      >
        <div className="py-2">
          <div className="px-3 py-2">
            {menuItems.map((item, index) => {
              const IconComponent = item.icon;
              return (
                <button
                  key={index}
                  onClick={() => navigate(item.path)}
                  className="flex items-center w-full px-3 py-2.5 text-sm hover:bg-gray-100 rounded-lg transition-colors group"
                >
                  <IconComponent className="w-5 h-5 mr-6 text-gray-600 group-hover:text-red-600 transition-colors" />
                  <span className="text-gray-800 group-hover:text-gray-900 font-medium">{item.label}</span>
                </button>
              );
            })}
          </div>
          
          <hr className="my-3 border-gray-200" />
          
          <div className="px-3 py-2">
            <h3 className="px-3 py-2 text-sm font-semibold text-gray-600 uppercase tracking-wide">Biblioteca</h3>
            {libraryItems.map((item, index) => {
              const IconComponent = item.icon;
              return (
                <button
                  key={index}
                  className="flex items-center w-full px-3 py-2.5 text-sm hover:bg-gray-100 rounded-lg transition-colors group"
                >
                  <IconComponent className="w-5 h-5 mr-6 text-gray-600 group-hover:text-red-600 transition-colors" />
                  <span className="text-gray-800 group-hover:text-gray-900 font-medium">{item.label}</span>
                </button>
              );
            })}
          </div>

          <hr className="my-3 border-gray-200" />
          
          <div className="px-6 py-4 text-xs text-gray-500 space-y-2">
            <div className="space-y-1">
              <a href="#" className="block hover:text-gray-700">Sobre</a>
              <a href="#" className="block hover:text-gray-700">Imprensa</a>
              <a href="#" className="block hover:text-gray-700">Direitos autorais</a>
              <a href="#" className="block hover:text-gray-700">Entre em contato</a>
            </div>
            <div className="space-y-1">
              <a href="#" className="block hover:text-gray-700">Criadores</a>
              <a href="#" className="block hover:text-gray-700">Publicidade</a>
              <a href="#" className="block hover:text-gray-700">Desenvolvedores</a>
            </div>
            <div className="pt-2 border-t border-gray-200">
              <p className="text-gray-400">© 2025 YouTube </p>
            </div>
          </div>
        </div>
      </motion.aside>
    </>
  );
};

export default Sidebar;