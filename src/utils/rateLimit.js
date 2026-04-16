export async function getClientIP() {
  try {
    const response = await fetch('https://api.ipify.org?format=json');
    const data = await response.json();
    return data.ip;
  } catch (error) {
    console.warn("Failed to get IP, falling back to local storage ID");
    return 'local-fallback-ip';
  }
}

export async function checkRateLimit(imagesCount = 1) {
  const ip = await getClientIP();
  const STORAGE_KEY = `compress_limit_${ip}`;
  const MAX_LIMIT = 20;
  
  const now = Date.now();
  let record = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
  
  if (!record) {
    record = { count: 0, blockedUntil: null };
  }
  
  // Si está bloqueado actualmente
  if (record.blockedUntil) {
    if (now < record.blockedUntil) {
      return { allowed: false, remaining: 0, blockedUntil: record.blockedUntil };
    } else {
      // Si el tiempo de bloqueo ya expiró, reiniciamos
      record = { count: 0, blockedUntil: null };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(record));
    }
  }
  
  const remaining = MAX_LIMIT - record.count;
  
  if (imagesCount > remaining) {
    return { allowed: false, remaining };
  }
  
  return { allowed: true, remaining };
}

export async function checkDisabledStatus() {
  const limitCheck = await checkRateLimit(1);
  return !limitCheck.allowed && limitCheck.remaining === 0;
}

export async function incrementUsage(count = 1) {
  const ip = await getClientIP();
  const STORAGE_KEY = `compress_limit_${ip}`;
  const MAX_LIMIT = 20;
  const BLOCK_DURATION_MS = 24 * 60 * 60 * 1000; // 24 hours
  
  const now = Date.now();
  let record = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
  
  if (!record) {
    record = { count: 0, blockedUntil: null };
  }
  
  // Si estaba bloqueado pero ya pasó el tiempo, reiniciar antes de sumar
  if (record.blockedUntil && now >= record.blockedUntil) {
    record = { count: 0, blockedUntil: null };
  }
  
  record.count += count;
  
  // Si al sumar llega o pasa el límite y no estaba bloqueado aún,
  // aplicamos el bloqueo por exactamente 24 horas a partir de ahora.
  if (record.count >= MAX_LIMIT && !record.blockedUntil) {
    record.blockedUntil = now + BLOCK_DURATION_MS;
  }
  
  localStorage.setItem(STORAGE_KEY, JSON.stringify(record));
}
