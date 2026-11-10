const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

const envContent = fs.readFileSync('.env', 'utf8');
const env = {};
envContent.split('\n').forEach(line => {
  const m = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
  if (m) { let v = m[2] || ''; if (v.startsWith('"') && v.endsWith('"')) v = v.slice(1, -1); env[m[1]] = v; }
});
const supabase = createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_ANON_KEY);

async function main() {
  // 1) Reset the fms indent row to a FRESH OPEN indent (keep real indent info,
  //    clear only the demo progression/fulfilment fields).
  const resetFms = {
    position_status: 'OPEN',
    stage1_actual: null,
    stage1_status: 'Pending',
    stage1_time_delay: null,
    stage2_actual: null,
    stage2_status: 'Pending',
    stage2_time_delay: null,
    stage3_actual: null,
    stage3_status: 'Pending',
    stage3_time_delay: null,
    online_platform: null,
    online_platform_attachments: null,
    job_consultancy: null,
    contact_person_name: null,
    contact_no: null,
    screenshot: null,
    selected_candidate_name: null,
    finalized_salary: null,
    indent_close_status: null,
    closer_status: '',
    updated_at: new Date().toISOString(),
  };

  const { error: fmsErr } = await supabase.from('fms').update(resetFms).eq('indent_no', 'IN-83');
  if (fmsErr) { console.error('fms update error:', fmsErr); return; }
  console.log('fms IN-83 reset to fresh OPEN indent.');

  // 2) Delete the demo progression rows in data_response for IN-83.
  const { data: delData, error: drErr } = await supabase
    .from('data_response').delete().eq('unique_id', 'IN-83').select('id, step_code');
  if (drErr) { console.error('data_response delete error:', drErr); return; }
  console.log('data_response deleted rows:', JSON.stringify(delData));

  // 3) Verify
  const { data: fms } = await supabase.from('fms')
    .select('indent_no, position_status, post, person_name, stage1_status, stage2_status, stage3_status, stage1_actual, selected_candidate_name, online_platform')
    .eq('indent_no', 'IN-83');
  console.log('\nFinal fms:', JSON.stringify(fms, null, 2));
  const { data: dr } = await supabase.from('data_response').select('id').eq('unique_id', 'IN-83');
  console.log('data_response remaining for IN-83:', dr.length);
}

main().catch(console.error);
