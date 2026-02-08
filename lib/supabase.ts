import { createClient } from '@supabase/supabase-js';

// Configuração do Supabase
const supabaseUrl = 'https://xssupwooaoglgmraxgbw.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inhzc3Vwd29vYW9nbGdtcmF4Z2J3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzA0MDQ1MDksImV4cCI6MjA4NTk4MDUwOX0.Vi6K-NXLj1xRVJnDKv13fbq5sI-fYg9EreWirpmuwPE';

export const supabase = createClient(supabaseUrl, supabaseKey);