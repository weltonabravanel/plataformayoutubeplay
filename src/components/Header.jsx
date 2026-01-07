import React, { useState, useEffect } from 'react';
import { Search, Menu, Video, Bell, User, Mic } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import SearchBar from './SearchBar';

const Header = ({ onToggleSidebar }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  useEffect(() => {
    const urlQuery = searchParams.get('search');
    if (urlQuery) {
      setSearchQuery(urlQuery);
    }
  }, [searchParams]);

  const handleSearch = (query) => {
    const trimmedQuery = query.trim();
    if (trimmedQuery) {
      setSearchQuery(trimmedQuery);
      navigate(`/?search=${encodeURIComponent(trimmedQuery)}`);
    }
  };

  const handleLogoClick = () => {
    setSearchQuery('');
    navigate('/');
  };

  return (
    <header className="fixed top-0 left-0 right-0 bg-white border-b border-gray-200 z-50 h-16 shadow-sm">
      <div className="flex items-center justify-between px-4 h-full max-w-screen-2xl mx-auto">
        <div className="flex items-center space-x-4">
          <button 
            onClick={onToggleSidebar}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex items-center space-x-2 cursor-pointer" onClick={handleLogoClick}>
            <Video className="w-8 h-8 text-red-600" />
            <span className="text-xl font-bold hidden sm:block">YouTube Play</span>
          </div>
        </div>

        <div className="flex-1 max-w-2xl mx-4 sm:mx-8">
          <SearchBar onSearch={handleSearch} initialValue={searchQuery} />
        </div>

        <div className="flex items-center space-x-1 sm:space-x-2">
          <button className="p-2 hover:bg-gray-100 rounded-full transition-colors hidden sm:block">
            <Mic className="w-5 h-5" />
          </button>
          <button className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <Bell className="w-5 h-5" />
          </button>
          <button className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <User className="w-5 h-5" />
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;