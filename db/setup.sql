-- Supabase > SQL Editor 에 통째로 붙여넣고 Run 하세요. (사이트 파일이 아니므로 GitHub에는 올리지 않아도 됩니다)
create table scholars(id bigint generated always as identity primary key,name text not null,phone text,sport text,amount bigint default 0,note text,created_at timestamptz default now());
create table donors(id bigint generated always as identity primary key,name text not null,phone text,amount bigint default 0,note text,created_at timestamptz default now());
create table stories(id bigint generated always as identity primary key,title text not null,body text,file_url text,file_path text,file_name text,created_at timestamptz default now());
create table files(id bigint generated always as identity primary key,title text not null,body text,file_url text,file_path text,file_name text,created_at timestamptz default now());
create table admins(user_id uuid primary key);
alter table scholars enable row level security;alter table donors enable row level security;
alter table stories enable row level security;alter table files enable row level security;alter table admins enable row level security;
create function is_admin() returns boolean language sql security definer set search_path=public as $$ select exists(select 1 from admins where user_id=auth.uid()) $$;
create policy a_all on scholars for all to authenticated using(is_admin()) with check(is_admin());
create policy a_all on donors for all to authenticated using(is_admin()) with check(is_admin());
create policy s_read on stories for select to anon,authenticated using(true);
create policy s_write on stories for all to authenticated using(is_admin()) with check(is_admin());
create policy f_read on files for select to anon,authenticated using(true);
create policy f_write on files for all to authenticated using(is_admin()) with check(is_admin());
insert into storage.buckets(id,name,public) values('media','media',true) on conflict do nothing;
create policy media_admin on storage.objects for all to authenticated using(bucket_id='media' and is_admin()) with check(bucket_id='media' and is_admin());
-- 관리자 계정을 Authentication > Users 에서 만든 뒤, 아래 이메일을 바꿔 한 번 더 Run 하세요.
-- insert into admins(user_id) select id from auth.users where email='관리자이메일@example.com';

-- [메인화면 수치용] 개인정보 없이 합계·인원수만 공개하는 함수 (이미 setup 을 실행했다면 이 부분만 따로 Run 하세요)
create or replace function site_stats() returns json language sql security definer set search_path=public as $$
 select json_build_object('scholars',(select count(*) from scholars),'amount',(select coalesce(sum(amount),0) from scholars),'donors',(select count(*) from donors),'donations',(select coalesce(sum(amount),0) from donors)) $$;
grant execute on function site_stats() to anon, authenticated;

-- [공지사항 관리용] 이미 setup 을 실행했다면 이 부분만 따로 Run 하세요
create table notices(id bigint generated always as identity primary key,title text not null,body text,pinned boolean default false,published boolean default true,created_at timestamptz default now(),updated_at timestamptz default now());
alter table notices enable row level security;
create policy n_read on notices for select to anon,authenticated using(published or is_admin());
create policy n_write on notices for all to authenticated using(is_admin()) with check(is_admin());
grant select on notices to anon;
grant select,insert,update,delete on notices to authenticated;
grant usage,select on all sequences in schema public to authenticated;

-- [방문 통계용] 이미 setup 을 실행했다면 이 부분만 따로 Run 하세요 (개인정보 없이 날짜별 숫자만 저장)
create table visit_days(day date primary key,views bigint default 0,visitors bigint default 0);
alter table visit_days enable row level security;
create policy v_admin on visit_days for select to authenticated using(is_admin());
grant select on visit_days to authenticated;
create or replace function track_visit(is_new boolean) returns void language sql security definer set search_path=public as $$
 insert into visit_days(day,views,visitors) values((now() at time zone 'Asia/Seoul')::date,1,case when is_new then 1 else 0 end)
 on conflict(day) do update set views=visit_days.views+1,visitors=visit_days.visitors+case when is_new then 1 else 0 end $$;
grant execute on function track_visit(boolean) to anon, authenticated;
