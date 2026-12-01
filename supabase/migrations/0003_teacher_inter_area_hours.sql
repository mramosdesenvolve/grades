alter table public.teachers add column if not exists inter_area_hours numeric not null default 0 check (inter_area_hours >= 0);
comment on column public.teachers.inter_area_hours is 'Planejamento inter-areas + projetos + formacao (h/semana). Nao e alocado na grade.';
