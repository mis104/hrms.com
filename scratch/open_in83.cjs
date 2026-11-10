const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

const envContent = fs.readFileSync('.env', 'utf8');
const env = {};
envContent.split('\n').forEach(line => {
  const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
  if (match) {
    let val = match[2] || '';
    if (val.startsWith('"') && val.endsWith('"')) val = val.slice(1, -1);
    env[match[1]] = val;
  }
});

const supabase = createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_ANON_KEY);

async function main() {
  const { error } = await supabase
    .from('fms')
    .update({ position_status: 'OPEN', updated_at: new Date().toISOString() })
    .eq('indent_no', 'IN-83');

  if (error) { console.error('Update error:', error); return; }

  const { data } = await supabase
    .from('fms')
    .select('indent_no, position_status, post, person_name, updated_at')
    .eq('indent_no', 'IN-83');
  console.log('After update:', JSON.stringify(data, null, 2));
}

main().catch(console.error);
