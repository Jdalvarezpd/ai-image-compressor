import React from 'react';
import { ImageItem } from './ImageItem';
import { DownloadCloud, Trash2 } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export function ImageList({ images, onDownload, onDownloadAll, onClear }) {
  const { t } = useLanguage();
  if (!images || images.length === 0) return null;

  const allDone = images.length > 0 && images.every(img => img.status === 'done' || img.status === 'error');
  const totalOriginal = images.reduce((acc, img) => acc + (img.originalSize || 0), 0);
  const totalCompressed = images.reduce((acc, img) => acc + (img.compressedSize || 0), 0);
  
  const formatSize = (bytes) => {
    if (!bytes) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const totalSaved = totalOriginal - totalCompressed;
  const savedPercent = totalOriginal ? ((totalSaved / totalOriginal) * 100).toFixed(1) : 0;

  return (
    <div className="animate-fade-in animate-delay-2" style={{ marginTop: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h3 style={{ fontSize: '1.25rem', margin: 0 }}>
          {t('imagelist_title')} ({images.length})
        </h3>
        
        {allDone && (
          <div style={{ display: 'flex', gap: '1rem' }}>
            <button
              onClick={onClear}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                background: 'hsla(var(--text-danger), 0.1)',
                color: 'hsl(var(--text-danger))',
                padding: '0.5rem 1rem',
                borderRadius: 'var(--radius-md)',
                fontSize: '0.9rem',
                fontWeight: '600'
              }}
              onMouseOver={(e) => e.currentTarget.style.background = 'hsla(var(--text-danger), 0.2)'}
              onMouseOut={(e) => e.currentTarget.style.background = 'hsla(var(--text-danger), 0.1)'}
            >
              <Trash2 size={16} /> {t('imagelist_clear')}
            </button>
            
            <button
              onClick={onDownloadAll}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                background: 'hsl(var(--color-primary))',
                color: 'white',
                padding: '0.5rem 1.5rem',
                borderRadius: 'var(--radius-md)',
                fontSize: '0.9rem',
                fontWeight: '600',
                boxShadow: '0 4px 10px hsla(var(--color-primary), 0.3)'
              }}
              onMouseOver={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
              onMouseOut={(e) => e.currentTarget.style.transform = 'translateY(0)'}
            >
              <DownloadCloud size={16} /> {t('imagelist_download_all')}
            </button>
          </div>
        )}
      </div>

      {allDone && totalSaved > 0 && (
        <div className="glass-panel animate-fade-in" style={{ 
          padding: '1.5rem', 
          marginBottom: '2rem',
          display: 'flex',
          justifyContent: 'space-around',
          background: 'linear-gradient(135deg, hsla(var(--color-primary), 0.1), hsla(var(--color-secondary), 0.1))',
          border: '1px solid hsla(var(--color-primary), 0.2)'
        }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ color: 'hsl(var(--text-secondary))', fontSize: '0.9rem', marginBottom: '0.25rem' }}>{t('imagelist_original')}</div>
            <div style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>{formatSize(totalOriginal)}</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ color: 'hsl(var(--text-secondary))', fontSize: '0.9rem', marginBottom: '0.25rem' }}>{t('imagelist_saved')}</div>
            <div style={{ fontSize: '1.25rem', fontWeight: 'bold', color: 'hsl(var(--text-success))' }}>
              {formatSize(totalSaved)} (-{savedPercent}%)
            </div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ color: 'hsl(var(--text-secondary))', fontSize: '0.9rem', marginBottom: '0.25rem' }}>{t('imagelist_compressed')}</div>
            <div style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>{formatSize(totalCompressed)}</div>
          </div>
        </div>
      )}

      <div>
        {images.map((img, idx) => (
          <ImageItem 
            key={img.id} 
            index={idx}
            image={img} 
            onDownload={onDownload} 
          />
        ))}
      </div>
    </div>
  );
}
