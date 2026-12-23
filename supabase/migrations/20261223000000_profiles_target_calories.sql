-- =========================================================
-- Sport Start — Migration: profiles + calorie target
-- File: supabase/migrations/20261223000000_profiles_target_calories.sql
--
-- الغرض:
--   جدول public.profiles لحفظ الاسم وهدف السعرات اليومي وبيانات الحساب
--   المرتبطة بالحاسبة (BMR / TDEE / الماكروز / النشاط / الهدف).
--   يستخدمه:
--     - assets/js/bot-actions.js  (saveCalories → upsert, getProfile → select)
--     - assets/js/navbar.js       (اسم العرض + هدف السعرات في نافذة "حسابي")
--     - assets/js/chatbot.js      (حفظ نتيجة الحاسبة في حساب المستخدم)
--
-- ملاحظة: هذا الملف لم يُنفَّذ تلقائيًا. نفّذه يدويًا من
--   Supabase Dashboard > SQL Editor (أو supabase db push) بعد مراجعته.
-- =========================================================

-- 1) الجدول (إنشاء آمن + إضافة الأعمدة لو الجدول موجود مسبقًا)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  target_calories integer,
  bmr integer,
  tdee integer,
  protein_g integer,
  carbs_g integer,
  fat_g integer,
  goal text,
  activity text,
  sex text,
  age integer,
  height_cm numeric(5, 1),
  weight_kg numeric(5, 1),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles add column if not exists full_name text;
alter table public.profiles add column if not exists target_calories integer;
alter table public.profiles add column if not exists bmr integer;
alter table public.profiles add column if not exists tdee integer;
alter table public.profiles add column if not exists protein_g integer;
alter table public.profiles add column if not exists carbs_g integer;
alter table public.profiles add column if not exists fat_g integer;
alter table public.profiles add column if not exists goal text;
alter table public.profiles add column if not exists activity text;
alter table public.profiles add column if not exists sex text;
alter table public.profiles add column if not exists age integer;
alter table public.profiles add column if not exists height_cm numeric(5, 1);
alter table public.profiles add column if not exists weight_kg numeric(5, 1);
alter table public.profiles add column if not exists created_at timestamptz not null default now();
alter table public.profiles add column if not exists updated_at timestamptz not null default now();

comment on table public.profiles is 'Sport Start user profiles: display name, daily calorie target and latest calculator result.';
comment on column public.profiles.target_calories is 'Daily calorie target saved from the calculator / coach bot (kcal).';

-- 2) Row Level Security + صلاحيات المستخدمين المسجلين فقط
alter table public.profiles enable row level security;

revoke all on table public.profiles from anon;
revoke all on table public.profiles from authenticated;
grant select, insert, update on table public.profiles to authenticated;

-- 3) سياسات RLS: كل مستخدم يقرأ/ينشئ/يعدّل صفه هو فقط
drop policy if exists "Users read own profile" on public.profiles;
create policy "Users read own profile"
on public.profiles
for select
to authenticated
using ((select auth.uid()) = id);

drop policy if exists "Users insert own profile" on public.profiles;
create policy "Users insert own profile"
on public.profiles
for insert
to authenticated
with check ((select auth.uid()) = id);

drop policy if exists "Users update own profile" on public.profiles;
create policy "Users update own profile"
on public.profiles
for update
to authenticated
using ((select auth.uid()) = id)
with check ((select auth.uid()) = id);

-- لا توجد سياسة delete: الصف يُحذف تلقائيًا عبر on delete cascade عند حذف حساب auth.users.

-- 4) تحديث updated_at تلقائيًا
create or replace function public.profiles_touch_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_touch_updated_at on public.profiles;
create trigger profiles_touch_updated_at
before update on public.profiles
for each row
execute function public.profiles_touch_updated_at();

-- 5) إنشاء صف profile تلقائيًا عند تسجيل مستخدم جديد (اختياري لكن مستحسن)
--    ينقل الاسم من raw_user_meta_data.full_name / name / display_name إن وُجد.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (
    new.id,
    nullif(coalesce(
      new.raw_user_meta_data ->> 'full_name',
      new.raw_user_meta_data ->> 'name',
      new.raw_user_meta_data ->> 'display_name'
    ), '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row
execute function public.handle_new_user();

-- 6) تحقق سريع بعد التنفيذ (اختياري)
select tablename, rowsecurity
from pg_tables
where schemaname = 'public' and tablename = 'profiles';

select policyname, cmd, roles, qual, with_check
from pg_policies
where schemaname = 'public' and tablename = 'profiles';
