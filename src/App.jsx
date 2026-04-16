import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { Dropzone } from './components/Dropzone';
import { ImageList } from './components/ImageList';
import { LanguageSwitcher } from './components/LanguageSwitcher';
import { useLanguage } from './context/LanguageContext';
import { compressImage, downloadFile } from './utils/compression';
import { checkRateLimit, checkDisabledStatus, incrementUsage } from './utils/rateLimit';
import JSZip from 'jszip';

function App() {
  const { t } = useLanguage();
  const [images, setImages] = useState([]);
  const [isLimitReached, setIsLimitReached] = useState(false);

  useEffect(() => {
    checkDisabledStatus().then(isDisabled => setIsLimitReached(isDisabled));
  }, []);

  const handleImagesSelected = async (files) => {
    const limitCheck = await checkRateLimit(files.length);
    if (!limitCheck.allowed) {
      if (limitCheck.remaining === 0) {
        setIsLimitReached(true);
        alert(t('app_alert_limit_daily'));
        return;
      } else {
        alert(t('app_alert_limit_remaining', { limit: limitCheck.remaining }));
        files = files.slice(0, limitCheck.remaining);
      }
    }

    const newImages = files.map(file => ({
      id: Math.random().toString(36).substr(2, 9),
      file,
      compressedFile: null,
      status: 'compressing',
      progress: 0,
      originalSize: file.size,
      compressedSize: 0,
      error: null
    }));

    // Add to top of the list
    setImages(prev => [...newImages, ...prev]);

    // Process images sequentially or in parallel. In browser, paralleling too many can crash page.
    for (const image of newImages) {
      try {
        const compressedFile = await compressImage(image.file, (p) => {
          setImages(current => current.map(img => 
            img.id === image.id ? { ...img, progress: p } : img
          ));
        });

        // Increment usage after successful compression
        await incrementUsage(1);

        setImages(current => current.map(img => 
          img.id === image.id ? {
            ...img,
            status: 'done',
            compressedFile,
            compressedSize: compressedFile.size,
            progress: 100
          } : img
        ));

        // Re-check global limit status
        const isNowDisabled = await checkDisabledStatus();
        if (isNowDisabled) setIsLimitReached(true);

      } catch (error) {
        setImages(current => current.map(img => 
          img.id === image.id ? { ...img, status: 'error', error: error.message || t('imageitem_error') } : img
        ));
      }
    }
  };

  const handleDownload = (file, name) => {
    downloadFile(file, name);
  };

  const handleDownloadAll = async () => {
    const zip = new JSZip();
    let hasFiles = false;

    images.forEach(img => {
      if (img.status === 'done' && img.compressedFile) {
        // Create new name: original-min.ext
        const originalName = img.file.name;
        const lastDotPos = originalName.lastIndexOf('.');
        const name = lastDotPos !== -1 ? originalName.substring(0, lastDotPos) : originalName;
        const ext = lastDotPos !== -1 ? originalName.substring(lastDotPos) : '';
        
        const newName = `${name}-min${ext}`;
        zip.file(newName, img.compressedFile);
        hasFiles = true;
      }
    });

    if (hasFiles) {
      try {
        const content = await zip.generateAsync({ type: 'blob' });
        downloadFile(content, 'imagenes-comprimidas.zip');
      } catch (error) {
        console.error("Error generating zip:", error);
        alert(t('imageitem_error'));
      }
    }
  };

  const handleClear = () => {
    setImages([]);
  };

  return (
    <div className="container">
      <LanguageSwitcher />
      <Header />
      
      <main className="main-content">
        <Dropzone 
          onImagesSelected={handleImagesSelected} 
          isLimitReached={isLimitReached} 
        />
        
        <ImageList 
          images={images} 
          onDownload={handleDownload}
          onDownloadAll={handleDownloadAll}
          onClear={handleClear}
        />
      </main>
      
      <footer style={{ marginTop: '4rem', textAlign: 'center', color: 'hsla(var(--text-secondary), 0.6)', fontSize: '0.9rem' }}>
        <p>Premium Image Compressor © {new Date().getFullYear()}. {t('footer_text')}</p>
      </footer>
    </div>
  );
}

export default App;
