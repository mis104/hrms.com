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
  const { data, error } = await supabase
    .from('fms')
    .select('indent_no, position_status, post, person_name, number_of_post, completion_date, indent_close_status, closer_status, stage1_status, stage2_status, updated_at')
    .or('indent_no.eq.IN-83,indent_no.eq.IND-83,indent_no.eq.IN-083');

  if (error) { console.error('Error:', error); return; }
  console.log('Rows found:', data.length);
  console.log(JSON.stringify(data, null, 2));
}

main().catch(console.error);
