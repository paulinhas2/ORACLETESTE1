import { Platform, PlatformCategory } from './types';

// Helper to generate a large list of fake platforms
const generatePlatforms = (): Platform[] => {
  const platforms: Platform[] = [];
  const itemsPerPart = 60;
  const parts = 26; // Results in 1560 items
  const count = itemsPerPart * parts; 
  
  const now = Date.now();

  for (let i = 1; i <= count; i++) {
    const id = i.toString();
    // Pad ID to 4 digits for the larger set
    const paddedId = i.toString().padStart(4, '0');
    
    // Randomize category
    const cats: PlatformCategory[] = ['chinesa', 'brasileira', 'gringa'];
    const category = cats[Math.floor(Math.random() * cats.length)];
    
    // Randomize RTP (mostly hidden until scanned, but we pre-fill for the "reveal")
    const rtp = parseFloat((Math.random() * (99.5 - 40.0) + 40.0).toFixed(1));
    
    // Randomize Last Update Date (Dynamic: last 0-90 days)
    // This ensures a mix of very recent "fresh" leaks and older database entries (weeks/months ago).
    const maxDaysBack = 90; // 3 months range
    const timeOffset = Math.floor(Math.random() * maxDaysBack * 24 * 60 * 60 * 1000);
    const itemDate = new Date(now - timeOffset);
    
    const day = itemDate.getDate().toString().padStart(2, '0');
    const month = (itemDate.getMonth() + 1).toString().padStart(2, '0');
    const year = itemDate.getFullYear();
    
    const date = `${day}/${month}/${year}`;

    platforms.push({
      id,
      name: `ORACLE_BET_URL_${paddedId}`,
      category,
      rtp,
      validityMinutes: Math.floor(Math.random() * 30) + 5,
      lastUpdate: date,
      status: 'locked',
      cooldownEnd: null,
      url: `https://oracle-redirect.io/target-${paddedId}?secure=true`
    });
  }

  return platforms;
};

export const INITIAL_PLATFORMS: Platform[] = generatePlatforms();

export const COOLDOWN_DURATION_MS = 3 * 60 * 60 * 1000; // 3 Hours