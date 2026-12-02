alter table cards
  add column if not exists "isHidden" boolean not null default false;
