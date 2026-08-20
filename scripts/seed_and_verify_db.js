const fs = require('fs');
const path = require('path');
const { createClient } = require('@supabase/supabase-js');

// Parse .env.local natively
function loadEnv() {
  const envPath = path.resolve(__dirname, '..', '.env.local');
  if (!fs.existsSync(envPath)) return {};
  const content = fs.readFileSync(envPath, 'utf8');
  const env = {};
  content.split('\n').forEach(line => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) return;
    const idx = trimmed.indexOf('=');
    if (idx !== -1) {
      const key = trimmed.slice(0, idx).trim();
      const val = trimmed.slice(idx + 1).trim();
      env[key] = val;
    }
  });
  return env;
}

const env = loadEnv();
const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceKey) {
  console.error('❌ Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

async function checkDatabase() {
  console.log('🔍 Checking Supabase Database Tables and Connection...');

  // 1. Check Profiles table
  const { data: profiles, error: profileErr } = await supabase
    .from('profiles')
    .select('count', { count: 'exact', head: true });

  if (profileErr) {
    console.error('❌ Table "profiles" check failed:', profileErr.message);
    console.log('\n👉 Vui lòng dán nội dung file "supabase/migrations/001_initial_schema.sql" vào SQL Editor trên Supabase Dashboard và bấm RUN!');
    return false;
  }
  console.log('✅ Table "profiles" is ready!');

  // 2. Check Timekeeping table
  const { error: tkErr } = await supabase
    .from('timekeeping')
    .select('count', { count: 'exact', head: true });

  if (tkErr) {
    console.error('❌ Table "timekeeping" check failed:', tkErr.message);
    return false;
  }
  console.log('✅ Table "timekeeping" is ready!');

  // 3. Check Timekeeping Requests table
  const { error: reqErr } = await supabase
    .from('timekeeping_requests')
    .select('count', { count: 'exact', head: true });

  if (reqErr) {
    console.error('❌ Table "timekeeping_requests" check failed:', reqErr.message);
    return false;
  }
  console.log('✅ Table "timekeeping_requests" is ready!');

  console.log('\n🎉 ALL DATABASE TABLES & SCHEMA ARE VERIFIED SUCCESSFULLY!');
  return true;
}

async function seedTestUsers() {
  console.log('\n🌱 Checking / Seeding Test Users...');

  const testAccounts = [
    {
      email: 'admin@icy.vn',
      password: 'AdminPassword123!',
      full_name: 'Quản Trị Viên (Admin)',
      role: 'ADMIN',
      hourly_rate: 0,
      phone: '0901234567'
    },
    {
      email: 'nv.offline@icy.vn',
      password: 'StaffPassword123!',
      full_name: 'Nguyễn Văn Nam (NV Offline)',
      role: 'STAFF_OFFLINE',
      hourly_rate: 30000,
      phone: '0909888777'
    },
    {
      email: 'nv.online@icy.vn',
      password: 'StaffPassword123!',
      full_name: 'Trần Thị Mai (NV Online)',
      role: 'STAFF_ONLINE',
      hourly_rate: 0,
      phone: '0912333444'
    }
  ];

  for (const acc of testAccounts) {
    // Check if user already exists
    const { data: existingUsers } = await supabase.auth.admin.listUsers();
    const existing = existingUsers?.users?.find(u => u.email === acc.email);

    if (existing) {
      console.log(`ℹ️ User ${acc.email} already exists (ID: ${existing.id}). Updating profile role...`);
      // Update profile
      await supabase.from('profiles').upsert({
        id: existing.id,
        email: acc.email,
        full_name: acc.full_name,
        role: acc.role,
        hourly_rate: acc.hourly_rate,
        phone: acc.phone,
        status: 'ACTIVE'
      });
      console.log(`   Updated profile for ${acc.email}`);
    } else {
      console.log(`🚀 Creating user: ${acc.email} (${acc.role})...`);
      const { data: newUser, error: createErr } = await supabase.auth.admin.createUser({
        email: acc.email,
        password: acc.password,
        email_confirm: true,
        user_metadata: {
          full_name: acc.full_name,
          role: acc.role,
          hourly_rate: acc.hourly_rate,
          phone: acc.phone
        }
      });

      if (createErr) {
        console.error(`❌ Failed to create user ${acc.email}:`, createErr.message);
      } else {
        console.log(`✅ Created user ${acc.email} successfully! (ID: ${newUser.user.id})`);
      }
    }
  }

  // Print summary of profiles
  const { data: allProfiles } = await supabase.from('profiles').select('*');
  console.log('\n📋 Current Profiles in Database:');
  console.table(allProfiles?.map(p => ({
    Email: p.email,
    'Họ Tên': p.full_name,
    Role: p.role,
    'Lương/Giờ': p.hourly_rate + 'đ',
    'Trạng Thái': p.status
  })));
}

async function main() {
  const isDbReady = await checkDatabase();
  if (isDbReady) {
    await seedTestUsers();
  }
}

main().catch(console.error);
