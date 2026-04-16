import React from 'react';
import { Sparkles, Image as ImageIcon } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export function Header() {
  const { t } = useLanguage();

  return (
    <header className="animate-fade-in" style={{ padding: '2rem 0', textAlign: 'center' }}>
      <div 
        className="glass-panel" 
        style={{ 
          display: 'inline-flex', 
          alignItems: 'center', 
          gap: '1rem', 
          padding: '1rem 2rem',
          marginBottom: '1rem'
        }}
      >
        <div 
          style={{ 
            background: 'linear-gradient(135deg, hsl(var(--color-primary)), hsl(var(--color-secondary)))',
            padding: '0.75rem',
            borderRadius: '1rem',
            display: 'flex',
            boxShadow: '0 4px 15px hsla(var(--color-primary), 0.4)'
          }}
        >
          <ImageIcon color="white" size={28} />
        </div>
        <h1 style={{ fontSize: '2.5rem', margin: 0, fontWeight: 700 }}>
          {t('header_title_1')}<span className="text-gradient">{t('header_title_2')}</span>
        </h1>
      </div>
      
      <p 
        style={{ 
          color: 'hsl(var(--text-secondary))', 
          fontSize: '1.1rem', 
          maxWidth: '600px', 
          margin: '0 auto',
          lineHeight: '1.6'
        }}
      >
        {t('header_subtitle_1')}
        <br />
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.5rem', color: 'hsl(var(--color-accent))' }}>
          <Sparkles size={18} /> {t('header_subtitle_2')}
        </span>
      </p>
    </header>
  );
}
