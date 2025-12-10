import React, { useEffect, useState, useCallback, useRef } from 'react';
import { Typography, Grid, Box, Button, CircularProgress, Alert, Paper } from '@mui/material';
import { ClearAll, LocalMovies, TrendingUp, Star, Theaters, Whatshot, Search } from '@mui/icons-material';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import SearchBar from '../components/SearchBar';
import MovieCard from '../components/MovieCard';
import { useTheme } from '../hooks/useTheme';
import { useMovies } from '../hooks/useMovies';
import CustomContainer from '../components/Container';
import MovieCardSkeleton from '../components/MovieCardSkeleton';

gsap.registerPlugin(ScrollTrigger);

const HomePage = () => {
  const [trendingMovies, setTrendingMovies] = useState([]);
  const [popularMovies, setPopularMovies] = useState([]);
  const [topRatedMovies, setTopRatedMovies] = useState([]);
  const [upcomingMovies, setUpcomingMovies] = useState([]);
  const [searchResults, setSearchResults] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchPage, setSearchPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingSearch, setLoadingSearch] = useState(false);
  const [error, setError] = useState(null);
  const [errorSearch, setErrorSearch] = useState(null);
  const [totalPages, setTotalPages] = useState(0);
  const [genres, setGenres] = useState([]);
  const [selectedGenre, setSelectedGenre] = useState('');
  const [selectedYear, setSelectedYear] = useState('');
  const [selectedRating, setSelectedRating] = useState('');

  const { mode } = useTheme();
  const { fetchGenres, searchMovies, fetchTrendingMovies, discoverMovies, fetchPopularMovies, fetchTopRatedMovies, fetchUpcomingMovies } = useMovies();
  const isDarkMode = mode === 'dark';

  const heroRef = useRef(null);
  const categoriesRef = useRef([]);

  const currentYear = new Date().getFullYear();
  const years = Array.from(new Array(20), (val, index) => currentYear - index);
  const ratings = Array.from(new Array(11), (val, index) => index);

  // GSAP Animations
  useEffect(() => {
    if (!loading && heroRef.current) {
      gsap.fromTo(
        heroRef.current,
        { opacity: 0, y: 50 },
        { opacity: 1, y: 0, duration: 1, ease: 'power3.out' }
      );
    }
  }, [loading]);

  useEffect(() => {
    categoriesRef.current.forEach((el, index) => {
      if (el) {
        gsap.fromTo(
          el,
          { opacity: 0, y: 100 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            delay: index * 0.2,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 80%',
              toggleActions: 'play none none reverse'
            }
          }
        );
      }
    });
  }, [trendingMovies, popularMovies, topRatedMovies, upcomingMovies]);

  useEffect(() => {
    const fetchAllMovieData = async () => {
      setLoading(true);
      setError(null);
      
      try {
        const [trending, popular, topRated, upcoming, genreList] = await Promise.all([
          fetchTrendingMovies(),
          fetchPopularMovies(),
          fetchTopRatedMovies(),
          fetchUpcomingMovies(),
          fetchGenres()
        ]);
        
        setTrendingMovies(trending.slice(0, 12));
        setPopularMovies(popular.slice(0, 12));
        setTopRatedMovies(topRated.slice(0, 12));
        setUpcomingMovies(upcoming.slice(0, 12));
        setGenres(genreList);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching movie data:', err);
        setError(err.message || 'Failed to load movies');
        setLoading(false);
      }
    };

    fetchAllMovieData();
  }, [fetchTrendingMovies, fetchPopularMovies, fetchTopRatedMovies, fetchUpcomingMovies, fetchGenres]);

  const handleSearch = async (query) => {
    setSearchQuery(query);
    setSearchPage(1);
    setSearchResults([]);
    setErrorSearch(null);
    setLoadingSearch(true);
    setSelectedGenre('');
    setSelectedYear('');
    setSelectedRating('');

    try {
      const data = await searchMovies(query, 1);
      setSearchResults(data.results);
      setTotalPages(data.total_pages);
      setLoadingSearch(false);
    } catch (err) {
      setErrorSearch(err.message || 'Failed to search movies');
      setLoadingSearch(false);
    }
  };

  const handleResetSearch = () => {
    setSearchQuery('');
    setSearchResults([]);
    setSelectedGenre('');
    setSelectedYear('');
    setSelectedRating('');
    setErrorSearch(null);
    setTotalPages(0);
  };

  const handleFilterChange = useCallback(async () => {
    if (!selectedGenre && !selectedYear && !selectedRating) return;
    
    setSearchQuery('');
    setSearchPage(1);
    setSearchResults([]);
    setErrorSearch(null);
    setLoadingSearch(true);

    const filters = {};
    if (selectedGenre) filters.with_genres = selectedGenre;
    if (selectedYear) filters.primary_release_year = selectedYear;
    if (selectedRating) filters['vote_average.gte'] = selectedRating;

    try {
      const data = await discoverMovies(filters, 1);
      setSearchResults(data.results);
      setTotalPages(data.total_pages);
      setLoadingSearch(false);
    } catch (err) {
      setErrorSearch(err.message || 'Failed to filter movies');
      setLoadingSearch(false);
    }
  }, [selectedGenre, selectedYear, selectedRating, discoverMovies]);

  useEffect(() => {
    if (selectedGenre || selectedYear || selectedRating) {
      handleFilterChange();
    }
  }, [selectedGenre, selectedYear, selectedRating, handleFilterChange]);

  const handleLoadMore = async () => {
    const nextPage = searchPage + 1;
    setLoadingSearch(true);
    setErrorSearch(null);

    const filters = {};
    if (selectedGenre) filters.with_genres = selectedGenre;
    if (selectedYear) filters.primary_release_year = selectedYear;
    if (selectedRating) filters['vote_average.gte'] = selectedRating;

    try {
      let data;
      if (searchQuery) {
        data = await searchMovies(searchQuery, nextPage);
      } else if (selectedGenre || selectedYear || selectedRating) {
        data = await discoverMovies(filters, nextPage);
      } else {
         setLoadingSearch(false);
         return;
      }
      setSearchResults([...searchResults, ...data.results]);
      setSearchPage(nextPage);
      setLoadingSearch(false);
    } catch (err) {
      setErrorSearch(err.message || 'Failed to load more movies');
      setLoadingSearch(false);
    }
  };

  const isShowingSearchResults = searchQuery || selectedGenre || selectedYear || selectedRating;
  const displayMovies = isShowingSearchResults ? searchResults : [];
  const isLoading = isShowingSearchResults ? loadingSearch : loading;
  const displayError = isShowingSearchResults ? errorSearch : error;
  const showCategories = !isShowingSearchResults;

  // Magic UI Shimmer Button Component
  const ShimmerButton = ({ children, onClick, ...props }) => (
    <motion.div
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
    >
      <Button
        onClick={onClick}
        sx={{
          background: isDarkMode 
            ? 'linear-gradient(90deg, #8b5cf6 0%, #ec4899 50%, #8b5cf6 100%)'
            : 'linear-gradient(90deg, #ec4899 0%, #fb923c 50%, #ec4899 100%)',
          backgroundSize: '200% 100%',
          animation: 'shimmer 3s infinite',
          color: '#fff',
          fontWeight: 700,
          px: 4,
          py: 1.5,
          borderRadius: 3,
          boxShadow: isDarkMode 
            ? '0 8px 32px rgba(139, 92, 246, 0.4)'
            : '0 8px 32px rgba(236, 72, 153, 0.3)',
          border: '1px solid rgba(255, 255, 255, 0.2)',
          '@keyframes shimmer': {
            '0%': { backgroundPosition: '200% 0' },
            '100%': { backgroundPosition: '-200% 0' }
          },
          ...props.sx
        }}
        {...props}
      >
        {children}
      </Button>
    </motion.div>
  );

  // Animated Movie Grid Section
  const MovieGridSection = ({ title, movies, loading, icon, index }) => {
    return (
      <Box 
        ref={el => categoriesRef.current[index] = el}
        sx={{ mb: 8, width: '100%' }}
      >
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: index * 0.1 }}
        >
          <Box sx={{ 
            display: 'flex', 
            alignItems: 'center', 
            mb: 4,
            pb: 2,
            borderBottom: isDarkMode ? '2px solid rgba(255,255,255,0.1)' : '2px solid rgba(0,0,0,0.1)'
          }}>
            <Box sx={{
              background: isDarkMode 
                ? 'linear-gradient(135deg, #8b5cf6 0%, #ec4899 100%)'
                : 'linear-gradient(135deg, #ec4899 0%, #fb923c 100%)',
              borderRadius: 3,
              p: 1.5,
              mr: 2,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: isDarkMode
                ? '0 4px 20px rgba(139, 92, 246, 0.3)'
                : '0 4px 20px rgba(236, 72, 153, 0.25)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
            }}>
              {icon}
            </Box>
            <Typography 
              variant="h4" 
              component="h2" 
              sx={{ 
                fontWeight: 800,
                background: isDarkMode
                  ? 'linear-gradient(135deg, #8b5cf6 0%, #ec4899 100%)'
                  : 'linear-gradient(135deg, #ec4899 0%, #fb923c 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text'
              }}
            >
              {title}
            </Typography>
          </Box>
        </motion.div>
        
        <Grid container spacing={3}>
          {loading ? (
            [...Array(6)].map((_, idx) => (
              <Grid item xs={12} sm={6} md={4} lg={3} xl={2.4} key={idx}>
                <MovieCardSkeleton />
              </Grid>
            ))
          ) : (
            movies.slice(0, 6).map((movie, idx) => (
              <Grid item xs={12} sm={6} md={4} lg={3} xl={2.4} key={movie.id}>
                <motion.div
                  initial={{ opacity: 0, y: 50 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: idx * 0.1 }}
                  whileHover={{ y: -10 }}
                >
                  <MovieCard movie={movie} />
                </motion.div>
              </Grid>
            ))
          )}
        </Grid>
      </Box>
    );
  };

  return (
    <Box sx={{ 
      minHeight: '100vh',
      background: isDarkMode 
        ? 'radial-gradient(ellipse at top, #1a1a2e 0%, #0f0f1e 50%, #000000 100%)'
        : 'radial-gradient(ellipse at top, #fdf2f8 0%, #ffffff 50%, #fef3c7 100%)',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Animated Background Particles */}
      <Box sx={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        overflow: 'hidden',
        zIndex: 0,
        pointerEvents: 'none'
      }}>
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            style={{
              position: 'absolute',
              width: Math.random() * 4 + 2,
              height: Math.random() * 4 + 2,
              borderRadius: '50%',
              background: isDarkMode 
                ? 'rgba(139, 92, 246, 0.3)' 
                : 'rgba(236, 72, 153, 0.25)',
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              y: [0, -30, 0],
              opacity: [0.2, 0.8, 0.2],
            }}
            transition={{
              duration: Math.random() * 3 + 2,
              repeat: Infinity,
              delay: Math.random() * 2,
            }}
          />
        ))}
      </Box>

      <CustomContainer sx={{ position: 'relative', zIndex: 1 }}>
        {/* Hero Section */}
        {showCategories && !loading && !error && (
          <Box 
            ref={heroRef}
            sx={{ 
              py: 8, 
              textAlign: 'center',
              mb: 6,
              position: 'relative'
            }}
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
            >
              <Box sx={{ 
                display: 'inline-block',
                mb: 3,
                position: 'relative'
              }}>
                <motion.div
                  animate={{ 
                    rotate: [0, 360],
                  }}
                  transition={{ 
                    duration: 20, 
                    repeat: Infinity,
                    ease: 'linear'
                  }}
                  style={{
                    position: 'absolute',
                    top: -20,
                    left: -20,
                    right: -20,
                    bottom: -20,
                    background: isDarkMode
                      ? 'linear-gradient(135deg, #8b5cf6, #ec4899, #f472b6, #8b5cf6)'
                      : 'linear-gradient(135deg, #ec4899, #fb923c, #fbbf24, #ec4899)',
                    borderRadius: '50%',
                    filter: 'blur(20px)',
                    opacity: 0.3,
                    zIndex: -1
                  }}
                />
                <LocalMovies sx={{ 
                  fontSize: 80, 
                  color: isDarkMode ? '#8b5cf6' : '#ec4899',
                  filter: isDarkMode 
                    ? 'drop-shadow(0 0 20px rgba(139, 92, 246, 0.5))'
                    : 'drop-shadow(0 0 20px rgba(236, 72, 153, 0.5))'
                }} />
              </Box>
            </motion.div>

            <motion.div
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.3 }}
            >
              <Typography 
                variant="h1" 
                component="h1"
                sx={{ 
                  fontWeight: 900, 
                  fontSize: { xs: '2.5rem', md: '4rem' },
                  background: isDarkMode
                    ? 'linear-gradient(135deg, #8b5cf6 0%, #ec4899 50%, #f472b6 100%)'
                    : 'linear-gradient(135deg, #ec4899 0%, #fb923c 50%, #fbbf24 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                  mb: 2,
                  textShadow: isDarkMode 
                    ? '0 0 80px rgba(139, 92, 246, 0.5)'
                    : '0 0 80px rgba(236, 72, 153, 0.5)'
                }}
              >
                Discover Amazing Movies
              </Typography>
            </motion.div>

            <motion.div
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.5 }}
            >
              <Typography 
                variant="h5" 
                sx={{ 
                  color: isDarkMode ? 'rgba(255,255,255,0.7)' : 'rgba(0,0,0,0.6)',
                  maxWidth: 700,
                  mx: 'auto',
                  mb: 4,
                  fontWeight: 400,
                  lineHeight: 1.6
                }}
              >
                Explore trending blockbusters, timeless classics, and hidden gems from around the world
              </Typography>
            </motion.div>

            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.7 }}
            >
              <Box sx={{ 
                display: 'flex', 
                gap: 2, 
                justifyContent: 'center',
                flexWrap: 'wrap'
              }}>
                <ShimmerButton
                  startIcon={<Search />}
                  onClick={() => document.querySelector('input[type="text"]')?.focus()}
                >
                  Start Exploring
                </ShimmerButton>
              </Box>
            </motion.div>
          </Box>
        )}

        {/* Search Bar */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6 }}
        >
          <Box sx={{ mb: 4, display: 'flex', alignItems: 'center', gap: 2 }}>
            <Box sx={{ flexGrow: 1 }}>
              <SearchBar onSearch={handleSearch} />
            </Box>
            {isShowingSearchResults && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 200 }}
              >
                <Button
                  variant="outlined"
                  startIcon={<ClearAll />}
                  onClick={handleResetSearch}
                  sx={{
                    borderColor: isDarkMode ? 'rgba(102, 126, 234, 0.5)' : 'rgba(79, 172, 254, 0.5)',
                    color: isDarkMode ? '#667eea' : '#4facfe',
                    fontWeight: 600,
                    '&:hover': {
                      borderColor: isDarkMode ? '#667eea' : '#4facfe',
                      bgcolor: isDarkMode ? 'rgba(102, 126, 234, 0.1)' : 'rgba(79, 172, 254, 0.1)',
                    }
                  }}
                >
                  Reset
                </Button>
              </motion.div>
            )}
          </Box>
        </motion.div>

        {/* Filter Panel */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <Paper 
            elevation={0}
            sx={{ 
              p: 4,
              mb: 6, 
              borderRadius: 4,
              background: isDarkMode 
                ? 'linear-gradient(135deg, rgba(17, 24, 39, 0.9) 0%, rgba(31, 41, 55, 0.9) 100%)'
                : 'linear-gradient(135deg, rgba(255, 255, 255, 0.95) 0%, rgba(254, 243, 199, 0.3) 100%)',
              backdropFilter: 'blur(20px)',
              border: isDarkMode 
                ? '1px solid rgba(139, 92, 246, 0.3)' 
                : '1px solid rgba(236, 72, 153, 0.2)',
              boxShadow: isDarkMode 
                ? '0 10px 40px rgba(0, 0, 0, 0.4)'
                : '0 10px 40px rgba(236, 72, 153, 0.08)',
            }}
          >
            <Box sx={{ 
              display: 'flex', 
              alignItems: 'center', 
              mb: 3,
              pb: 2,
              borderBottom: isDarkMode 
                ? '2px solid rgba(139, 92, 246, 0.3)' 
                : '2px solid rgba(236, 72, 153, 0.2)',
            }}>
              <Typography 
                variant="h5" 
                sx={{ 
                  fontWeight: 700,
                  background: isDarkMode
                    ? 'linear-gradient(135deg, #8b5cf6 0%, #ec4899 100%)'
                    : 'linear-gradient(135deg, #ec4899 0%, #fb923c 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text'
                }}
              >
                Filter Movies
              </Typography>
              
              {(selectedGenre || selectedYear || selectedRating) && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  style={{ marginLeft: 16 }}
                >
                  <Box sx={{ 
                    background: isDarkMode 
                      ? 'linear-gradient(135deg, #8b5cf6 0%, #ec4899 100%)'
                      : 'linear-gradient(135deg, #ec4899 0%, #fb923c 100%)',
                    borderRadius: 3,
                    px: 2,
                    py: 0.5,
                    boxShadow: isDarkMode
                      ? '0 4px 12px rgba(139, 92, 246, 0.3)'
                      : '0 4px 12px rgba(236, 72, 153, 0.2)',
                  }}>
                    <Typography
                      variant="body2"
                      sx={{
                        fontWeight: 700,
                        color: '#fff',
                        fontSize: '0.75rem',
                      }}
                    >
                      Active
                    </Typography>
                  </Box>
                </motion.div>
              )}
              
              <Box sx={{ flexGrow: 1 }} />
              
              {(selectedGenre || selectedYear || selectedRating) && (
                <Button
                  size="small"
                  variant="text"
                  startIcon={<ClearAll />}
                  onClick={() => {
                    setSelectedGenre('');
                    setSelectedYear('');
                    setSelectedRating('');
                    setSearchResults([]);
                    setSearchQuery('');
                  }}
                  sx={{
                    color: isDarkMode ? 'rgba(255, 255, 255, 0.7)' : 'rgba(0, 0, 0, 0.6)',
                    fontWeight: 600,
                    '&:hover': {
                      color: isDarkMode ? '#fff' : '#000',
                    },
                  }}
                >
                  Clear All
                </Button>
              )}
            </Box>

            <Grid container spacing={3}>
              <Grid item xs={12} sm={4}>
                <Typography variant="body2" sx={{ mb: 1, fontWeight: 600, color: isDarkMode ? 'rgba(255,255,255,0.7)' : 'rgba(0,0,0,0.6)' }}>
                  Genre
                </Typography>
                <Button
                  fullWidth
                  onClick={(e) => {
                    const menu = document.getElementById('genre-menu');
                    if (menu) menu.style.display = menu.style.display === 'block' ? 'none' : 'block';
                  }}
                  sx={{
                    justifyContent: 'space-between',
                    background: isDarkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)',
                    color: isDarkMode ? '#fff' : '#000',
                    border: isDarkMode ? '1px solid rgba(102, 126, 234, 0.3)' : '1px solid rgba(79, 172, 254, 0.3)',
                    borderRadius: 2,
                    py: 1.5,
                    textTransform: 'none',
                    fontWeight: 500,
                    '&:hover': {
                      background: isDarkMode ? 'rgba(102, 126, 234, 0.1)' : 'rgba(79, 172, 254, 0.1)',
                    }
                  }}
                >
                  <span>{selectedGenre ? genres.find(g => g.id === selectedGenre)?.name : 'All Genres'}</span>
                  <span>▾</span>
                </Button>
                <Paper
                  id="genre-menu"
                  sx={{
                    position: 'absolute',
                    zIndex: 10000,
                    mt: 1,
                    maxHeight: 300,
                    overflowY: 'auto',
                    display: 'none',
                    background: isDarkMode ? 'rgba(26, 26, 46, 0.95)' : 'rgba(255, 255, 255, 0.95)',
                    backdropFilter: 'blur(20px)',
                    borderRadius: 2,
                    border: isDarkMode ? '1px solid rgba(102, 126, 234, 0.3)' : '1px solid rgba(79, 172, 254, 0.3)',
                  }}
                >
                  <Box sx={{ p: 1 }}>
                    <Box 
                      sx={{ 
                        p: 1.5, 
                        cursor: 'pointer',
                        borderRadius: 1,
                        '&:hover': { bgcolor: isDarkMode ? 'rgba(102, 126, 234, 0.2)' : 'rgba(79, 172, 254, 0.2)' },
                      }}
                      onClick={() => {
                        setSelectedGenre('');
                        document.getElementById('genre-menu').style.display = 'none';
                      }}
                    >
                      <em>All Genres</em>
                    </Box>
                    {genres.map((genre) => (
                      <Box 
                        key={genre.id} 
                        sx={{ 
                          p: 1.5, 
                          cursor: 'pointer',
                          borderRadius: 1,
                          bgcolor: selectedGenre === genre.id ? (isDarkMode ? 'rgba(102, 126, 234, 0.3)' : 'rgba(79, 172, 254, 0.3)') : 'transparent',
                          '&:hover': { bgcolor: isDarkMode ? 'rgba(102, 126, 234, 0.2)' : 'rgba(79, 172, 254, 0.2)' },
                        }}
                        onClick={() => {
                          setSelectedGenre(genre.id);
                          document.getElementById('genre-menu').style.display = 'none';
                        }}
                      >
                        {genre.name}
                      </Box>
                    ))}
                  </Box>
                </Paper>
              </Grid>

              <Grid item xs={12} sm={4}>
                <Typography variant="body2" sx={{ mb: 1, fontWeight: 600, color: isDarkMode ? 'rgba(255,255,255,0.7)' : 'rgba(0,0,0,0.6)' }}>
                  Release Year
                </Typography>
                <Button
                  fullWidth
                  onClick={() => {
                    const menu = document.getElementById('year-menu');
                    if (menu) menu.style.display = menu.style.display === 'block' ? 'none' : 'block';
                  }}
                  sx={{
                    justifyContent: 'space-between',
                    background: isDarkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)',
                    color: isDarkMode ? '#fff' : '#000',
                    border: isDarkMode ? '1px solid rgba(102, 126, 234, 0.3)' : '1px solid rgba(79, 172, 254, 0.3)',
                    borderRadius: 2,
                    py: 1.5,
                    textTransform: 'none',
                    fontWeight: 500,
                    '&:hover': {
                      background: isDarkMode ? 'rgba(102, 126, 234, 0.1)' : 'rgba(79, 172, 254, 0.1)',
                    }
                  }}
                >
                  <span>{selectedYear || 'All Years'}</span>
                  <span>▾</span>
                </Button>
                <Paper
                  id="year-menu"
                  sx={{
                    position: 'absolute',
                    zIndex: 10000,
                    mt: 1,
                    maxHeight: 300,
                    overflowY: 'auto',
                    display: 'none',
                    background: isDarkMode ? 'rgba(26, 26, 46, 0.95)' : 'rgba(255, 255, 255, 0.95)',
                    backdropFilter: 'blur(20px)',
                    borderRadius: 2,
                    border: isDarkMode ? '1px solid rgba(102, 126, 234, 0.3)' : '1px solid rgba(79, 172, 254, 0.3)',
                  }}
                >
                  <Box sx={{ p: 1 }}>
                    <Box 
                      sx={{ 
                        p: 1.5, 
                        cursor: 'pointer',
                        borderRadius: 1,
                        '&:hover': { bgcolor: isDarkMode ? 'rgba(102, 126, 234, 0.2)' : 'rgba(79, 172, 254, 0.2)' },
                      }}
                      onClick={() => {
                        setSelectedYear('');
                        document.getElementById('year-menu').style.display = 'none';
                      }}
                    >
                      <em>All Years</em>
                    </Box>
                    {years.map((year) => (
                      <Box 
                        key={year} 
                        sx={{ 
                          p: 1.5, 
                          cursor: 'pointer',
                          borderRadius: 1,
                          bgcolor: selectedYear === year ? (isDarkMode ? 'rgba(102, 126, 234, 0.3)' : 'rgba(79, 172, 254, 0.3)') : 'transparent',
                          '&:hover': { bgcolor: isDarkMode ? 'rgba(102, 126, 234, 0.2)' : 'rgba(79, 172, 254, 0.2)' },
                        }}
                        onClick={() => {
                          setSelectedYear(year);
                          document.getElementById('year-menu').style.display = 'none';
                        }}
                      >
                        {year}
                      </Box>
                    ))}
                  </Box>
                </Paper>
              </Grid>

              <Grid item xs={12} sm={4}>
                <Typography variant="body2" sx={{ mb: 1, fontWeight: 600, color: isDarkMode ? 'rgba(255,255,255,0.7)' : 'rgba(0,0,0,0.6)' }}>
                  Minimum Rating
                </Typography>
                <Button
                  fullWidth
                  onClick={() => {
                    const menu = document.getElementById('rating-menu');
                    if (menu) menu.style.display = menu.style.display === 'block' ? 'none' : 'block';
                  }}
                  sx={{
                    justifyContent: 'space-between',
                    background: isDarkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)',
                    color: isDarkMode ? '#fff' : '#000',
                    border: isDarkMode ? '1px solid rgba(102, 126, 234, 0.3)' : '1px solid rgba(79, 172, 254, 0.3)',
                    borderRadius: 2,
                    py: 1.5,
                    textTransform: 'none',
                    fontWeight: 500,
                    '&:hover': {
                      background: isDarkMode ? 'rgba(102, 126, 234, 0.1)' : 'rgba(79, 172, 254, 0.1)',
                    }
                  }}
                >
                  <Box component="span" sx={{ display: 'flex', alignItems: 'center' }}>
                    {selectedRating ? (
                      <>
                        {selectedRating} {selectedRating > 0 && <Star sx={{ fontSize: 14, ml: 0.5, color: '#FFC107' }} />}
                      </>
                    ) : 'Any Rating'}
                  </Box>
                  <span>▾</span>
                </Button>
                <Paper
                  id="rating-menu"
                  sx={{
                    position: 'absolute',
                    zIndex: 10000,
                    mt: 1,
                    maxHeight: 300,
                    overflowY: 'auto',
                    display: 'none',
                    background: isDarkMode ? 'rgba(26, 26, 46, 0.95)' : 'rgba(255, 255, 255, 0.95)',
                    backdropFilter: 'blur(20px)',
                    borderRadius: 2,
                    border: isDarkMode ? '1px solid rgba(102, 126, 234, 0.3)' : '1px solid rgba(79, 172, 254, 0.3)',
                  }}
                >
                  <Box sx={{ p: 1 }}>
                    <Box 
                      sx={{ 
                        p: 1.5, 
                        cursor: 'pointer',
                        borderRadius: 1,
                        '&:hover': { bgcolor: isDarkMode ? 'rgba(102, 126, 234, 0.2)' : 'rgba(79, 172, 254, 0.2)' },
                      }}
                      onClick={() => {
                        setSelectedRating('');
                        document.getElementById('rating-menu').style.display = 'none';
                      }}
                    >
                      <em>Any Rating</em>
                    </Box>
                    {ratings.map((rating) => (
                      <Box 
                        key={rating} 
                        sx={{ 
                          p: 1.5, 
                          cursor: 'pointer',
                          borderRadius: 1,
                          display: 'flex',
                          alignItems: 'center',
                          bgcolor: selectedRating === rating ? (isDarkMode ? 'rgba(102, 126, 234, 0.3)' : 'rgba(79, 172, 254, 0.3)') : 'transparent',
                          '&:hover': { bgcolor: isDarkMode ? 'rgba(102, 126, 234, 0.2)' : 'rgba(79, 172, 254, 0.2)' },
                        }}
                        onClick={() => {
                          setSelectedRating(rating);
                          document.getElementById('rating-menu').style.display = 'none';
                        }}
                      >
                        {rating} {rating > 0 && <Star sx={{ fontSize: 14, ml: 0.5, color: '#FFC107' }} />}
                      </Box>
                    ))}
                  </Box>
                </Paper>
              </Grid>
            </Grid>
          </Paper>
        </motion.div>

        {displayError && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Alert 
              severity="error"
              sx={{ 
                my: 3,
                borderRadius: 2,
                background: isDarkMode ? 'rgba(244, 67, 54, 0.1)' : 'rgba(244, 67, 54, 0.1)',
                border: '1px solid rgba(244, 67, 54, 0.3)',
              }}
            >
              {displayError}
            </Alert>
          </motion.div>
        )}

        {isLoading && (
          <Box display="flex" justifyContent="center" sx={{ my: 8 }}>
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
            >
              <CircularProgress 
                sx={{ 
                  color: isDarkMode ? '#667eea' : '#4facfe',
                  filter: 'drop-shadow(0 0 10px rgba(102, 126, 234, 0.5))'
                }} 
              />
            </motion.div>
          </Box>
        )}

        {/* Search Results */}
        {!isLoading && !displayError && isShowingSearchResults && (
          <>
            {displayMovies.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
              >
                <Paper sx={{ 
                  py: 8, 
                  px: 4, 
                  my: 4,
                  textAlign: 'center',
                  background: isDarkMode 
                    ? 'linear-gradient(135deg, rgba(26, 26, 46, 0.8) 0%, rgba(15, 15, 30, 0.8) 100%)'
                    : 'linear-gradient(135deg, rgba(255, 255, 255, 0.9) 0%, rgba(240, 247, 250, 0.9) 100%)',
                  backdropFilter: 'blur(20px)',
                  borderRadius: 4,
                  border: isDarkMode ? '1px solid rgba(102, 126, 234, 0.2)' : '1px solid rgba(79, 172, 254, 0.2)',
                }}>
                  <Typography variant="h5" sx={{ fontWeight: 700, mb: 2 }}>
                    No results found
                  </Typography>
                  <Typography variant="body1" sx={{ color: isDarkMode ? 'rgba(255,255,255,0.6)' : 'rgba(0,0,0,0.6)' }}>
                    Try adjusting your filters or search terms
                  </Typography>
                </Paper>
              </motion.div>
            ) : (
              <>
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography 
                      variant="h4" 
                      sx={{ 
                        fontWeight: 800,
                        background: isDarkMode
                          ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                          : 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        backgroundClip: 'text'
                      }}
                    >
                      {searchQuery ? `Results for "${searchQuery}"` : 'Filtered Movies'}
                    </Typography>
                    <Typography variant="body2" sx={{ color: isDarkMode ? 'rgba(255,255,255,0.6)' : 'rgba(0,0,0,0.6)' }}>
                      {displayMovies.length} movies
                    </Typography>
                  </Box>
                </motion.div>
                
                <Grid container spacing={3}>
                  {displayMovies.map((movie, idx) => (
                    <Grid item xs={12} sm={6} md={4} lg={3} xl={2.4} key={movie.id}>
                      <motion.div
                        initial={{ opacity: 0, y: 50 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: idx * 0.05 }}
                        whileHover={{ y: -10 }}
                      >
                        <MovieCard movie={movie} />
                      </motion.div>
                    </Grid>
                  ))}
                </Grid>

                {searchPage < totalPages && (
                  <Box display="flex" justifyContent="center" sx={{ mt: 6, mb: 4 }}>
                    <ShimmerButton onClick={handleLoadMore}>
                      Load More Movies
                    </ShimmerButton>
                  </Box>
                )}
              </>
            )}
          </>
        )}

        {/* Movie Categories */}
        {showCategories && !isLoading && !displayError && (
          <Box sx={{ maxWidth: '100%', overflow: 'hidden' }}>
            <MovieGridSection 
              title="Trending Now" 
              movies={trendingMovies} 
              loading={loading} 
              icon={<TrendingUp sx={{ color: '#fff', fontSize: 28 }} />} 
              index={0}
            />

            <MovieGridSection 
              title="Popular Movies" 
              movies={popularMovies} 
              loading={loading} 
              icon={<Whatshot sx={{ color: '#fff', fontSize: 28 }} />} 
              index={1}
            />

            <MovieGridSection 
              title="Top Rated" 
              movies={topRatedMovies} 
              loading={loading} 
              icon={<Star sx={{ color: '#fff', fontSize: 28 }} />} 
              index={2}
            />

            <MovieGridSection 
              title="Coming Soon" 
              movies={upcomingMovies} 
              loading={loading} 
              icon={<Theaters sx={{ color: '#fff', fontSize: 28 }} />} 
              index={3}
            />
          </Box>
        )}
      </CustomContainer>
    </Box>
  );
};

export default HomePage;
