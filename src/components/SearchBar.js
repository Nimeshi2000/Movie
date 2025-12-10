import React, { useState, useEffect } from 'react';
import { Paper, InputBase, IconButton, Box, Collapse, useTheme, Typography } from '@mui/material';
import { Search as SearchIcon, FilterList as FilterIcon } from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import FilterPanel from './FilterPanel';
import { useMovies } from '../hooks/useMovies';

const SearchBar = ({ onSearch }) => {
  const [input, setInput] = useState('');
  const [searchSuggestions, setSearchSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const { searchMovies, setOnSearchReset } = useMovies();
  const theme = useTheme();
  const isDarkMode = theme.palette.mode === 'dark';

  useEffect(() => {
    // Register the reset callback
    setOnSearchReset(() => () => {
      setInput('');
      setSearchSuggestions([]);
      setShowSuggestions(false);
    });
  }, [setOnSearchReset]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (input.trim()) {
      // Get existing searches from localStorage
      const searches = JSON.parse(localStorage.getItem('recentSearches') || '[]');
      // Add new search to the beginning and keep only unique values
      const updatedSearches = [input.trim(), ...searches.filter(s => s !== input.trim())]
        .slice(0, 4); // Keep only the latest 4 searches
      
      localStorage.setItem('recentSearches', JSON.stringify(updatedSearches));
      
      if (onSearch) {
        onSearch(input.trim());
      } else {
        searchMovies(input.trim());
      }
    }
  };

  const handleFocus = () => {
    const recentSearches = JSON.parse(localStorage.getItem('recentSearches') || '[]');
    if (recentSearches.length > 0) {
      setSearchSuggestions(recentSearches);
      setShowSuggestions(true);
    }
  };

  const handleBlur = () => {
    // Delay hiding suggestions to allow click
    setTimeout(() => setShowSuggestions(false), 200);
  };

  const handleSuggestionClick = (suggestion) => {
    setInput(suggestion);
    setShowSuggestions(false);
    searchMovies(suggestion);
  };

  const toggleFilters = () => {
    setShowFilters(prev => !prev);
  };

  return (
    <Box sx={{ width: '100%', position: 'relative', mb: onSearch ? 0 : 4 }}>
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Paper
          component="form"
          sx={{
            p: '2px 4px',
            display: 'flex',
            alignItems: 'center',
            width: '100%',
            background: isDarkMode 
              ? 'linear-gradient(135deg, rgba(17, 24, 39, 0.9) 0%, rgba(31, 41, 55, 0.9) 100%)'
              : 'linear-gradient(135deg, rgba(255, 255, 255, 0.98) 0%, rgba(254, 243, 199, 0.4) 100%)',
            backdropFilter: 'blur(20px)',
            boxShadow: isDarkMode 
              ? '0 10px 40px rgba(0, 0, 0, 0.4)' 
              : '0 10px 40px rgba(236, 72, 153, 0.08)',
            borderRadius: 4,
            border: isDarkMode 
              ? '1px solid rgba(139, 92, 246, 0.3)' 
              : '1px solid rgba(236, 72, 153, 0.2)',
            transition: 'all 0.3s ease',
            '&:hover': {
              boxShadow: isDarkMode 
                ? '0 12px 48px rgba(139, 92, 246, 0.3)' 
                : '0 12px 48px rgba(236, 72, 153, 0.12)',
              border: isDarkMode 
                ? '1px solid rgba(139, 92, 246, 0.5)' 
                : '1px solid rgba(236, 72, 153, 0.4)',
            },
          }}
          elevation={0}
          onSubmit={handleSearch}
        >
        <InputBase
          sx={{ 
            ml: 2, 
            flex: 1,
            color: isDarkMode ? '#FFFFFF' : 'inherit',
            fontSize: '1.1rem',
            '& input::placeholder': {
              color: isDarkMode ? '#B3B3B3' : 'rgba(0, 0, 0, 0.5)',
              opacity: 1,
            }
          }}
          placeholder="Search for movies..."
          inputProps={{ 'aria-label': 'search movies' }}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onFocus={handleFocus}
          onBlur={handleBlur}
        />
        <AnimatePresence>
          {showSuggestions && searchSuggestions.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <Box
                sx={{
                  position: 'absolute',
                  top: '100%',
                  left: 0,
                  right: 0,
                  zIndex: 9999,
                  background: isDarkMode 
                    ? 'linear-gradient(135deg, rgba(17, 24, 39, 0.98) 0%, rgba(31, 41, 55, 0.98) 100%)'
                    : 'linear-gradient(135deg, rgba(255, 255, 255, 0.98) 0%, rgba(254, 243, 199, 0.5) 100%)',
                  backdropFilter: 'blur(20px)',
                  boxShadow: isDarkMode 
                    ? '0 10px 40px rgba(0, 0, 0, 0.4)' 
                    : '0 10px 40px rgba(236, 72, 153, 0.1)',
                  borderRadius: '0 0 16px 16px',
                  border: isDarkMode 
                    ? '1px solid rgba(139, 92, 246, 0.3)' 
                    : '1px solid rgba(236, 72, 153, 0.2)',
                  borderTop: 'none',
                  mt: 0.5,
                  overflow: 'hidden',
                }}
              >
                {searchSuggestions.map((suggestion, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                  >
                    <Box
                      sx={{
                        p: 1.5,
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                        '&:hover': {
                          bgcolor: isDarkMode 
                            ? 'rgba(139, 92, 246, 0.2)' 
                            : 'rgba(236, 72, 153, 0.1)',
                          transform: 'translateX(8px)',
                        },
                        borderBottom: index < searchSuggestions.length - 1 ? 
                          (isDarkMode ? '1px solid rgba(139, 92, 246, 0.2)' : '1px solid rgba(236, 72, 153, 0.15)') : 'none'
                      }}
                      onClick={() => handleSuggestionClick(suggestion)}
                    >
                      <Typography variant="body2" sx={{ 
                        color: isDarkMode ? 'rgba(255,255,255,0.8)' : 'rgba(0, 0, 0, 0.7)',
                        display: 'flex',
                        alignItems: 'center'
                      }}>
                        <SearchIcon sx={{ fontSize: 16, mr: 1 }} />
                        {suggestion}
                      </Typography>
                    </Box>
                  </motion.div>
                ))}
              </Box>
            </motion.div>
          )}
        </AnimatePresence>
        <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
          <IconButton 
            type="submit" 
            sx={{ 
              p: '10px',
              background: isDarkMode
                ? 'linear-gradient(135deg, #8b5cf6 0%, #ec4899 100%)'
                : 'linear-gradient(135deg, #ec4899 0%, #fb923c 100%)',
              color: '#fff',
              boxShadow: isDarkMode
                ? '0 4px 16px rgba(139, 92, 246, 0.3)'
                : '0 4px 16px rgba(236, 72, 153, 0.25)',
              '&:hover': {
                background: isDarkMode
                  ? 'linear-gradient(135deg, #ec4899 0%, #8b5cf6 100%)'
                  : 'linear-gradient(135deg, #fb923c 0%, #ec4899 100%)',
                boxShadow: isDarkMode
                  ? '0 6px 20px rgba(139, 92, 246, 0.4)'
                  : '0 6px 20px rgba(236, 72, 153, 0.3)',
              }
            }} 
            aria-label="search"
          >
            <SearchIcon />
          </IconButton>
        </motion.div>
        {!onSearch && (
          <IconButton 
            sx={{ 
              p: '10px',
              mr: 1,
              color: showFilters 
                ? (isDarkMode ? '#E50914' : 'primary.main')
                : (isDarkMode ? '#FFFFFF' : 'rgba(0, 0, 0, 0.54)'),
              '&:hover': {
                bgcolor: isDarkMode ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.04)',
              }
            }} 
            aria-label="filter options"
            onClick={toggleFilters}
          >
            <FilterIcon />
          </IconButton>
        )}
      </Paper>
      </motion.div>
      
      {!onSearch && (
        <Collapse in={showFilters} timeout="auto" unmountOnExit>
          <FilterPanel />
        </Collapse>
      )}
    </Box>
  );
};

export default SearchBar;