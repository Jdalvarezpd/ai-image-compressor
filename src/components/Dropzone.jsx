import React, { useState, useRef } from 'react';
import { UploadCloud } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export function Dropzone({ onImagesSelected, isLimitReached }) {
  const { t } = useLanguage();
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  const handleDragOver = (e) => {
    e.preventDefault();
    if (!isLimitReached) setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (isLimitReached) return;
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFiles(Array.from(e.dataTransfer.files));
    }
  };

  const handleFileChange = (e) => {
    if (isLimitReached) return;
    
    if (e.target.files && e.target.files.length > 0) {
      processFiles(Array.from(e.target.files));
      e.target.value = null; // Reset
    }
  };

  const processFiles = (files) => {
    // Check if limit is reached before processing
    if (isLimitReached) return;

    // Filter only images
    const imageFiles = files.filter(file => file.type.startsWith('image/'));
    
    if (imageFiles.length === 0) {
      alert(t('dropzone_alert_invalid'));
      return;
    }

    // Size limit: 20MB (20 * 1024 * 1024 bytes)
    const MAX_SIZE_MB = 20;
    const MAX_SIZE_BYTES = MAX_SIZE_MB * 1024 * 1024;
    
    const validSizeFiles = [];
    imageFiles.forEach(file => {
      if (file.size > MAX_SIZE_BYTES) {
        alert(t('dropzone_alert_limit_size', { name: file.name }));
      } else {
        validSizeFiles.push(file);
      }
    });

    if (validSizeFiles.length === 0) return;
    
    // Batch limit: 10 images
    if (validSizeFiles.length > 10) {
      alert(t('dropzone_alert_limit_batch'));
      onImagesSelected(validSizeFiles.slice(0, 10));
    } else {
      onImagesSelected(validSizeFiles);
    }
  };

  const isDisabled = isLimitReached;

  return (
    <div 
      className={`glass-panel animate-fade-in animate-delay-1`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={() => !isDisabled && fileInputRef.current.click()}
      style={{
        padding: '3.5rem 2rem',
        textAlign: 'center',
        cursor: isDisabled ? 'not-allowed' : 'pointer',
        border: `2px dashed ${isDragging ? 'hsl(var(--color-primary))' : 'hsla(var(--text-secondary), 0.3)'}`,
        transition: 'all var(--transition-normal)',
        transform: isDragging ? 'scale(1.02)' : 'scale(1)',
        backgroundColor: isDragging 
          ? 'hsla(var(--color-primary), 0.1)' 
          : isDisabled 
            ? 'hsla(var(--text-danger), 0.05)' 
            : 'hsla(var(--bg-glass), 0.4)',
        opacity: isDisabled ? 0.6 : 1
      }}
    >
      <input 
        type="file" 
        multiple 
        accept="image/png, image/jpeg, image/webp"
        ref={fileInputRef} 
        style={{ display: 'none' }}
        onChange={handleFileChange}
        disabled={isDisabled}
      />
      
      <div style={{ 
        width: '80px', 
        height: '80px', 
        borderRadius: '50%', 
        background: 'linear-gradient(135deg, hsla(var(--color-primary), 0.2), hsla(var(--color-secondary), 0.2))',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        margin: '0 auto 1.5rem',
        boxShadow: isDragging ? '0 0 0 15px hsla(var(--color-primary), 0.1)' : 'none',
        transition: 'box-shadow 0.3s'
      }}>
        <UploadCloud size={40} color={isDisabled ? 'hsl(var(--text-secondary))' : 'hsl(var(--color-primary))'} />
      </div>
      
      <h3 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>
        {isDisabled ? t('dropzone_title_limit') : t('dropzone_title')}
      </h3>
      <p style={{ color: 'hsl(var(--text-secondary))', marginBottom: '1.5rem' }}>
        {isDisabled 
          ? t('dropzone_desc_limit')
          : t('dropzone_desc')}
      </p>
      
      <button 
        style={{
          background: isDisabled 
            ? 'hsla(var(--text-secondary), 0.2)' 
            : 'linear-gradient(135deg, hsl(var(--color-primary)), hsl(var(--color-secondary)))',
          color: isDisabled ? 'hsl(var(--text-secondary))' : 'white',
          padding: '0.8rem 2.5rem',
          borderRadius: 'var(--radius-lg)',
          fontWeight: '600',
          fontSize: '1rem',
          boxShadow: isDisabled ? 'none' : '0 4px 15px hsla(var(--color-primary), 0.3)',
          cursor: isDisabled ? 'not-allowed' : 'pointer'
        }}
        onClick={(e) => {
          e.stopPropagation();
          if (!isDisabled) fileInputRef.current.click();
        }}
        disabled={isDisabled}
      >
        {t('dropzone_button')}
      </button>
    </div>
  );
}
