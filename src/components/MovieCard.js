import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardMedia, CardContent, Typography, IconButton, Box, Tooltip, useTheme } from '@mui/material';
import { Favorite, FavoriteBorder, Star } from '@mui/icons-material';
import { motion } from 'framer-motion';
import { getImagePath } from '../services/tmdbApi';
import { extractYear } from '../utils/helpers';
import { useFavorites } from '../hooks/useFavorites';

const MovieCard = ({ movie, showRating = true }) => {
  const { isFavorite, addFavorite, removeFavorite } = useFavorites();
  const isMovieFavorite = isFavorite(movie.id);
  const theme = useTheme();
  const isDarkMode = theme.palette.mode === 'dark';
  const [isHovered, setIsHovered] = useState(false);

  const handleFavoriteToggle = (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (isMovieFavorite) {
      removeFavorite(movie.id);
    } else {
      addFavorite(movie);
    }
  };

  const ratingColor = movie.vote_average >= 7 
    ? '#10b981'
    : movie.vote_average >= 5 
      ? '#f59e0b'
      : '#ef4444';

  return (
    <motion.div
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      whileHover={{ y: -8 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      style={{ height: '100%' }}
    >
      <Card 
        sx={{ 
          width: '100%',
          height: '420px',
          display: 'flex', 
          flexDirection: 'column',
          borderRadius: 4,
          overflow: 'hidden',
          background: isDarkMode 
            ? 'linear-gradient(135deg, rgba(17, 24, 39, 0.95) 0%, rgba(31, 41, 55, 0.95) 100%)'
            : 'linear-gradient(135deg, #ffffff 0%, #fafafa 100%)',
          backdropFilter: 'blur(20px)',
          border: isDarkMode 
            ? '1px solid rgba(139, 92, 246, 0.3)' 
            : '1px solid rgba(236, 72, 153, 0.15)',
          boxShadow: isDarkMode 
            ? '0 10px 40px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(139, 92, 246, 0.1)' 
            : '0 10px 40px rgba(236, 72, 153, 0.08), 0 4px 12px rgba(0, 0, 0, 0.03)',
          transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
          position: 'relative',
          margin: '0 auto',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            borderRadius: 4,
            padding: '2px',
            background: isDarkMode
              ? 'linear-gradient(135deg, rgba(139, 92, 246, 0.4), rgba(236, 72, 153, 0.4))'
              : 'linear-gradient(135deg, rgba(236, 72, 153, 0.3), rgba(251, 146, 60, 0.3))',
            WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
            WebkitMaskComposite: 'xor',
            maskComposite: 'exclude',
            opacity: 0,
            transition: 'opacity 0.4s ease',
          },
          '&:hover': {
            transform: 'translateY(-8px)',
            boxShadow: isDarkMode 
              ? '0 20px 60px rgba(139, 92, 246, 0.3), 0 0 0 1px rgba(139, 92, 246, 0.3)' 
              : '0 20px 60px rgba(236, 72, 153, 0.15), 0 8px 24px rgba(251, 146, 60, 0.1)',
            '&::before': {
              opacity: 1,
            }
          }
        }}
        component={Link}
        to={`/movie/${movie.id}`}
        style={{ textDecoration: 'none' }}
      >
      {/* Shimmer effect overlay */}
      <motion.div
        initial={{ x: '-100%' }}
        animate={isHovered ? { x: '100%' } : { x: '-100%' }}
        transition={{ duration: 0.8, ease: 'easeInOut' }}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          background: isDarkMode
            ? 'linear-gradient(90deg, transparent, rgba(139, 92, 246, 0.1), transparent)'
            : 'linear-gradient(90deg, transparent, rgba(236, 72, 153, 0.1), transparent)',
          pointerEvents: 'none',
          zIndex: 1,
        }}
      />

      {/* Favorite Button */}
      <motion.div
        style={{ position: 'absolute', top: 12, right: 12, zIndex: 3 }}
        whileHover={{ scale: 1.15, rotate: 5 }}
        whileTap={{ scale: 0.85 }}
      >
        <IconButton 
          onClick={handleFavoriteToggle}
          size="medium"
          aria-label={isMovieFavorite ? "Remove from favorites" : "Add to favorites"}
          sx={{
            background: isDarkMode 
              ? 'linear-gradient(135deg, rgba(139, 92, 246, 0.9), rgba(236, 72, 153, 0.9))' 
              : 'linear-gradient(135deg, rgba(236, 72, 153, 0.95), rgba(251, 146, 60, 0.95))',
            backdropFilter: 'blur(12px)',
            color: '#FFFFFF',
            padding: '10px',
            boxShadow: isDarkMode
              ? '0 4px 16px rgba(139, 92, 246, 0.4)'
              : '0 4px 16px rgba(236, 72, 153, 0.3)',
            border: isDarkMode
              ? '1px solid rgba(255, 255, 255, 0.1)'
              : '1px solid rgba(255, 255, 255, 0.5)',
            '&:hover': {
              background: isDarkMode 
                ? 'linear-gradient(135deg, rgba(139, 92, 246, 1), rgba(236, 72, 153, 1))' 
                : 'linear-gradient(135deg, rgba(236, 72, 153, 1), rgba(251, 146, 60, 1))',
              boxShadow: isDarkMode
                ? '0 6px 20px rgba(139, 92, 246, 0.5)'
                : '0 6px 20px rgba(236, 72, 153, 0.4)',
            }
          }}
        >
          <motion.div
            animate={isMovieFavorite ? { scale: [1, 1.3, 1] } : {}}
            transition={{ duration: 0.3 }}
          >
            {isMovieFavorite ? <Favorite /> : <FavoriteBorder />}
          </motion.div>
        </IconButton>
      </motion.div>

      {/* Rating Badge */}
      {showRating && movie.vote_average > 0 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          style={{ position: 'absolute', top: 12, left: 12, zIndex: 3 }}
        >
          <Box 
            sx={{
              background: isDarkMode
                ? 'linear-gradient(135deg, rgba(17, 24, 39, 0.95), rgba(31, 41, 55, 0.95))'
                : 'linear-gradient(135deg, rgba(255, 255, 255, 0.98), rgba(249, 250, 251, 0.98))',
              backdropFilter: 'blur(12px)',
              color: ratingColor,
              borderRadius: '16px',
              padding: '8px 12px',
              display: 'flex',
              alignItems: 'center',
              fontSize: '0.95rem',
              fontWeight: 800,
              border: isDarkMode
                ? `1.5px solid ${ratingColor}50`
                : `1.5px solid ${ratingColor}30`,
              boxShadow: isDarkMode
                ? `0 4px 16px ${ratingColor}30, inset 0 1px 0 rgba(255,255,255,0.1)`
                : `0 4px 16px ${ratingColor}20, inset 0 1px 0 rgba(255,255,255,0.8)`,
            }}
          >
            <Star fontSize="small" sx={{ mr: 0.5, color: ratingColor }} />
            {movie.vote_average.toFixed(1)}
          </Box>
        </motion.div>
      )}

      <Box sx={{ 
        height: '300px', 
        position: 'relative', 
        overflow: 'hidden',
        '&::after': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: isDarkMode
            ? 'linear-gradient(180deg, transparent 0%, rgba(17, 24, 39, 0.3) 100%)'
            : 'linear-gradient(180deg, transparent 0%, rgba(0, 0, 0, 0.05) 100%)',
          pointerEvents: 'none',
          zIndex: 1,
        }
      }}>
        <motion.div
          animate={isHovered ? { scale: 1.08 } : { scale: 1 }}
          transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
          style={{ height: '100%', width: '100%' }}
        >
          <CardMedia
            component="img"
            sx={{ 
              height: '300px',
              width: '100%',
              objectFit: 'cover',
              objectPosition: 'center top',
              filter: isHovered 
                ? (isDarkMode ? 'brightness(1.1)' : 'brightness(1.05)')
                : 'brightness(1)',
              transition: 'filter 0.4s ease',
            }}
            image={movie.poster_path ? getImagePath(movie.poster_path, 'w500') : '/placeholder.jpg'}
            alt={movie.title}
          />
        </motion.div>
        
        {/* Enhanced gradient overlay on hover */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: isHovered ? 1 : 0 }}
          transition={{ duration: 0.4 }}
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: '60%',
            background: isDarkMode
              ? 'linear-gradient(to top, rgba(17, 24, 39, 0.98) 0%, rgba(17, 24, 39, 0.6) 50%, transparent 100%)'
              : 'linear-gradient(to top, rgba(255, 255, 255, 0.95) 0%, rgba(255, 255, 255, 0.4) 50%, transparent 100%)',
            pointerEvents: 'none',
            zIndex: 2,
          }}
        />
      </Box>
      
      <CardContent sx={{ 
        flex: '0 0 120px', 
        width: '100%',
        padding: 2.5,
        paddingBottom: '20px !important',
        background: isDarkMode 
          ? 'linear-gradient(180deg, rgba(17, 24, 39, 0.98) 0%, rgba(31, 41, 55, 0.98) 100%)'
          : 'linear-gradient(180deg, #ffffff 0%, #fafafa 100%)',
        position: 'relative',
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '1px',
          background: isDarkMode
            ? 'linear-gradient(90deg, transparent, rgba(139, 92, 246, 0.3), transparent)'
            : 'linear-gradient(90deg, transparent, rgba(236, 72, 153, 0.2), transparent)',
        }
      }}>
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
        >
          <Box>
            <Tooltip title={movie.title} placement="top">
              <Typography 
                variant="h6" 
                component="div" 
                sx={{ 
                  fontWeight: 700,
                  background: isDarkMode
                    ? 'linear-gradient(135deg, #ffffff 0%, #e5e7eb 100%)'
                    : 'linear-gradient(135deg, #1f2937 0%, #374151 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                  mb: 1,
                  lineHeight: 1.3,
                  height: '2.6em',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                  fontSize: '1.05rem',
                  letterSpacing: '-0.01em',
                }}
              >
                {movie.title}
              </Typography>
            </Tooltip>
            
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography 
                variant="body2" 
                sx={{ 
                  color: isDarkMode ? 'rgba(156, 163, 175, 0.9)' : 'rgba(107, 114, 128, 0.9)',
                  fontWeight: 600,
                  fontSize: '0.875rem',
                  letterSpacing: '0.02em',
                }}
              >
                {extractYear(movie.release_date)}
              </Typography>
              
              {/* Decorative dot */}
              <Box sx={{
                width: 4,
                height: 4,
                borderRadius: '50%',
                background: isDarkMode
                  ? 'linear-gradient(135deg, #8b5cf6, #ec4899)'
                  : 'linear-gradient(135deg, #ec4899, #fb923c)',
              }} />
              
              <Typography 
                variant="body2" 
                sx={{ 
                  color: isDarkMode ? 'rgba(139, 92, 246, 0.8)' : 'rgba(236, 72, 153, 0.8)',
                  fontWeight: 600,
                  fontSize: '0.75rem',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                }}
              >
                Movie
              </Typography>
            </Box>
          </Box>
        </motion.div>
      </CardContent>
    </Card>
    </motion.div>
  );
};

export default MovieCard; 