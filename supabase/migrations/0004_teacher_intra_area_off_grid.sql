alter table public.teachers add column if not exists intra_area_off_grid_hours numeric not null default 0 check (intra_area_off_grid_hours >= 0);
comment on column public.teachers.intra_area_off_grid_hours is 'Planejamento intra-area nao alocado na grade (h/semana). Soma ao planejamento lancado na grade.';
