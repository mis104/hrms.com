const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

const envContent = fs.readFileSync('.env', 'utf8');
const env = {};
envContent.split('\n').forEach(line => {
  const m = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
  if (m) { let v = m[2] || ''; if (v.startsWith('"') && v.endsWith('"')) v = v.slice(1, -1); env[m[1]] = v; }
});
const supabase = createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_ANON_KEY);

const ids = ['IN-83', 'IND-83', 'IN-083'];

async function main() {
  // fms (the real indent row)
  const fms = await supabase.from('fms').select('*').in('indent_no', ids);
  console.log('=== fms ===', fms.error || `${fms.data.length} row(s)`);
  if (fms.data) console.log(JSON.stringify(fms.data, null, 2));

  // joining_fms (candidate joining against indent)
  const jf = await supabase.from('joining_fms').select('id, employee_code, candidate_name, indent_no, designation, stage1_actual, stage5_actual, stage5_status, update_link')
    .in('indent_no', ids);
  console.log('\n=== joining_fms ===', jf.error || `${jf.data.length} row(s)`);
  if (jf.data) console.log(JSON.stringify(jf.data, null, 2));

  // data_response
  const dr = await supabase.from('data_response').select('*').in('unique_id', ids);
  console.log('\n=== data_response ===', dr.error || `${dr.data.length} row(s)`);
  if (dr.data) console.log(JSON.stringify(dr.data, null, 2));

  // final_selection
  const fsel = await supabase.from('final_selection').select('*').in('indent_no', ids);
  console.log('\n=== final_selection ===', fsel.error || `${fsel.data ? fsel.data.length : 0} row(s)`);
  if (fsel.data && fsel.data.length) console.log(JSON.stringify(fsel.data, null, 2));

  // candidate_selection (indent_and_name contains indent)
  const cs = await supabase.from('candidate_selection').select('*')
    .or(ids.map(i => `indent_and_name.ilike.%${i}%`).join(','));
  console.log('\n=== candidate_selection ===', cs.error || `${cs.data ? cs.data.length : 0} row(s)`);
  if (cs.data && cs.data.length) console.log(JSON.stringify(cs.data, null, 2));
}

main().catch(console.error);
