import React from 'react';
import { Download, FileImage, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export function ImageItem({ image, onDownload, index }) {
  const { t } = useLanguage();
  const { file, compressedFile, status, progress, originalSize, compressedSize, error } = image;

  const formatSize = (bytes) => {
    if (!bytes) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const calculateSavings = () => {
    if (!originalSize || !compressedSize) return 0;
    const saving = ((originalSize - compressedSize) / originalSize) * 100;
    // Don't show negative savings as a success if compression made it larger
    if (saving < 0) return 0;
    return saving.toFixed(1);
  };

  return (
    <div 
      className={`glass-panel animate-fade-in animate-delay-${(index % 3) + 1}`} 
      style={{
        display: 'flex',
        alignItems: 'center',
        padding: '1rem 1.5rem',
        gap: '1.5rem',
        marginBottom: '1rem',
        background: 'hsla(var(--bg-surface), 0.6)',
        borderLeft: status === 'done' ? '4px solid hsl(var(--text-success))' : status === 'error' ? '4px solid hsl(var(--text-danger))' : '4px solid transparent'
      }}
    >
      <div style={{ 
        width: '50px', 
        height: '50px', 
        borderRadius: 'var(--radius-md)', 
        background: 'hsla(var(--color-primary), 0.1)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        {status === 'compressing' ? (
          <Loader2 size={24} color="hsl(var(--color-primary))" style={{ animation: 'spin 2s linear infinite' }} />
        ) : status === 'done' ? (
          <CheckCircle2 size={24} color="hsl(var(--text-success))" />
        ) : status === 'error' ? (
          <AlertCircle size={24} color="hsl(var(--text-danger))" />
        ) : (
          <FileImage size={24} color="hsl(var(--text-secondary))" />
        )}
      </div>

      <div style={{ flex: 1, minWidth: 0 }}>
        <h4 style={{ margin: '0 0 0.25rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {file.name}
        </h4>
        
        {status === 'error' ? (
          <div style={{ fontSize: '0.85rem', color: 'hsl(var(--text-danger))' }}>
            {error || t('imageitem_error')}
          </div>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', fontSize: '0.85rem', color: 'hsl(var(--text-secondary))' }}>
            <span>{formatSize(originalSize)}</span>
            {status === 'done' && (
              <>
                <span>→</span>
                <span style={{ color: 'hsl(var(--text-success))', fontWeight: '600' }}>
                  {formatSize(compressedSize)}
                </span>
                {calculateSavings() > 0 && (
                  <span style={{ background: 'hsla(var(--text-success), 0.1)', color: 'hsl(var(--text-success))', padding: '2px 6px', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 'bold' }}>
                    -{calculateSavings()}%
                  </span>
                )}
              </>
            )}
            {status === 'compressing' && <span>{t('imageitem_compressing')} {progress || 0}%</span>}
          </div>
        )}
        
        {status === 'compressing' && (
          <div style={{ width: '100%', height: '4px', background: 'hsla(var(--text-primary), 0.1)', borderRadius: '2px', marginTop: '0.5rem', overflow: 'hidden' }}>
            <div style={{ width: `${progress || 0}%`, height: '100%', background: 'linear-gradient(90deg, hsl(var(--color-primary)), hsl(var(--color-secondary)))', transition: 'width 0.2s' }}></div>
          </div>
        )}
      </div>

      {status === 'done' && compressedFile && (
        <button 
          onClick={() => onDownload(compressedFile, file.name)}
          title="Descargar imagen comprimida"
          style={{
            background: 'hsla(var(--color-primary), 0.15)',
            color: 'hsl(var(--color-primary))',
            padding: '0.75rem',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.2s'
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.background = 'hsl(var(--color-primary))';
            e.currentTarget.style.color = 'white';
            e.currentTarget.style.transform = 'scale(1.1)';
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.background = 'hsla(var(--color-primary), 0.15)';
            e.currentTarget.style.color = 'hsl(var(--color-primary))';
            e.currentTarget.style.transform = 'scale(1)';
          }}
        >
          <Download size={20} />
        </button>
      )}
      
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes spin { 100% { transform: rotate(360deg); } }
      `}} />
    </div>
  );
}
