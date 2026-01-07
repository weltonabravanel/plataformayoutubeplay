import React, { useState, useRef, useEffect } from 'react';

import { Search, X, Mic } from 'lucide-react';

import { motion, AnimatePresence } from 'framer-motion';



const SearchBar = ({ onSearch, initialValue = '' }) => {

  const [query, setQuery] = useState(initialValue);

  const [isFocused, setIsFocused] = useState(false);

  const [suggestions, setSuggestions] = useState([]);

  const [showSuggestions, setShowSuggestions] = useState(false);

  const inputRef = useRef(null);

  const suggestionsRef = useRef(null);



  // Popular Brazilian search terms

  const popularSearches = [

    'música brasileira',

    'notícias brasil',

    'futebol brasileiro',

    'novela',

    'sertanejo',

    'funk brasileiro',

    'comédia brasileira',

    'receitas brasileiras',

    'vlogs brasil',

    'games brasil'

  ];



  useEffect(() => {

    setQuery(initialValue);

  }, [initialValue]);



  useEffect(() => {

    const handleClickOutside = (event) => {

      if (suggestionsRef.current && !suggestionsRef.current.contains(event.target)) {

        setShowSuggestions(false);

      }

    };



    document.addEventListener('mousedown', handleClickOutside);

    return () => document.removeEventListener('mousedown', handleClickOutside);

  }, []);



  const handleInputChange = (e) => {

    const value = e.target.value;

    setQuery(value);



    if (value.trim().length > 0) {

      // Filter popular searches based on input

      const filtered = popularSearches.filter(search =>

        search.toLowerCase().includes(value.toLowerCase())

      );

      setSuggestions(filtered.slice(0, 5));

      setShowSuggestions(true);

    } else {

      setSuggestions(popularSearches.slice(0, 8));

      setShowSuggestions(isFocused);

    }

  };



  const handleSubmit = (e) => {

    e.preventDefault();

    if (query.trim()) {

      onSearch(query.trim());

      setShowSuggestions(false);

      inputRef.current?.blur();

    }

  };



  const handleSuggestionClick = (suggestion) => {

    setQuery(suggestion);

    onSearch(suggestion);

    setShowSuggestions(false);

    inputRef.current?.blur();

  };



  const handleFocus = () => {

    setIsFocused(true);

    if (query.trim().length === 0) {

      setSuggestions(popularSearches.slice(0, 8));

    }

    setShowSuggestions(true);

  };



  const handleBlur = () => {

    setIsFocused(false);

    // Delay hiding suggestions to allow for clicks

    setTimeout(() => setShowSuggestions(false), 150);

  };



  const clearSearch = () => {

    setQuery('');

    setSuggestions(popularSearches.slice(0, 8));

    inputRef.current?.focus();

  };



  return (

    <div className="relative w-full max-w-2xl" ref={suggestionsRef}>

      <form onSubmit={handleSubmit} className="relative">

        <div className={`flex items-center bg-white border rounded-full transition-all duration-200 ${

          isFocused ? 'border-blue-500 shadow-md' : 'border-gray-300 hover:border-gray-400'

        }`}>

          <input

            ref={inputRef}

            type="text"

            value={query}

            onChange={handleInputChange}

            onFocus={handleFocus}

            onBlur={handleBlur}

            placeholder="Pesquisar no YouTube"

            className="flex-1 px-0 py-1 bg-transparent outline-none text-gray-900 placeholder-gray-500"

          />

         

          {query && (

            <button

              type="button"

              onClick={clearSearch}

              className="p-2 text-gray-400 hover:text-gray-600 transition-colors"

              aria-label="Limpar busca"

            >

              <X className="w-4 h-4" />

            </button>

          )}

         

          <div className="flex items-center">

            <button

              type="button"

              className="p-2 text-gray-400 hover:text-gray-600 transition-colors hidden sm:block"

              aria-label="Busca por voz"

            >

              <Mic className="w-4 h-4" />

            </button>

           

            <button

              type="submit"

              className="bg-gray-100 hover:bg-gray-200 p-2 rounded-r-full transition-colors border-l border-gray-300"

              aria-label="Pesquisar"

            >

              <Search className="w-4 h-4 text-gray-600" />

            </button>

          </div>

        </div>

      </form>



      <AnimatePresence>

        {showSuggestions && (suggestions.length > 0 || query.trim().length === 0) && (

          <motion.div

            initial={{ opacity: 0, y: -10 }}

            animate={{ opacity: 1, y: 0 }}

            exit={{ opacity: 0, y: -10 }}

            transition={{ duration: 0.2 }}

            className="absolute top-full left-0 right-0 bg-white border border-gray-200 rounded-lg shadow-lg mt-1 z-50 max-h-80 overflow-y-auto"

          >

            {query.trim().length === 0 && (

              <div className="px-4 py-2 text-sm text-gray-500 border-b border-gray-100">

                Pesquisas populares no Brasil

              </div>

            )}

           

            {suggestions.map((suggestion, index) => (

              <button

                key={index}

                onClick={() => handleSuggestionClick(suggestion)}

                className="w-full text-left px-4 py-2 hover:bg-gray-100 transition-colors flex items-center space-x-3"

              >

                <Search className="w-4 h-4 text-gray-400" />

                <span className="text-gray-900">{suggestion}</span>

              </button>

            ))}

           

            {query.trim().length > 0 && suggestions.length === 0 && (

              <div className="px-4 py-3 text-sm text-gray-500 text-center">

                Nenhuma sugestão encontrada

              </div>

            )}

          </motion.div>

        )}

      </AnimatePresence>

    </div>

  );

};



export default SearchBar;