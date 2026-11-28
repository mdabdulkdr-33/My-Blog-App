const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = 'https://sbttoeuutyszyopagapf.supabase.co';
const SUPABASE_KEY = 'sb_publishable_5ymgahBaSptUOYNLs03TJg_JoDE1FKs';

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

module.exports = supabase;