-- Sport Start — تأمين جدول workout_plans على Supabase
-- نفّذ هذا الملف من Supabase Dashboard > SQL Editor بعد مراجعة أسماء الأعمدة الحالية.
-- ملاحظة: الكود لا يحتوي على تعريف Schema أو Migrations، لذلك تأكد أولاً من وجود الأعمدة:
-- id, user_id, title, goal, level, days, place, plan, created_at.

-- 1) تفعيل Row Level Security
alter table public.workout_plans enable row level security;

-- 2) منع الوصول المجهول وإعطاء المستخدمين المسجلين الصلاحيات المطلوبة فقط
revoke all on table public.workout_plans from anon;
revoke all on table public.workout_plans from authenticated;
grant select, insert, delete on table public.workout_plans to authenticated;

-- 3) سياسات تسمح لكل مستخدم بالوصول لخططه فقط
drop policy if exists "Users read own plans" on public.workout_plans;
create policy "Users read own plans"
on public.workout_plans
for select
to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists "Users insert own plans" on public.workout_plans;
create policy "Users insert own plans"
on public.workout_plans
for insert
to authenticated
with check ((select auth.uid()) = user_id);

drop policy if exists "Users delete own plans" on public.workout_plans;
create policy "Users delete own plans"
on public.workout_plans
for delete
to authenticated
using ((select auth.uid()) = user_id);

-- لا توجد سياسة update لأن التطبيق الحالي لا يعدّل الخطط المحفوظة.
-- أي عملية تحديث ستُرفض تلقائيًا مع تفعيل RLS.

-- 4) تحقق سريع بعد التنفيذ (اختياري)
select tablename, rowsecurity
from pg_tables
where schemaname = 'public' and tablename = 'workout_plans';

select policyname, cmd, roles, qual, with_check
from pg_policies
where schemaname = 'public' and tablename = 'workout_plans';
