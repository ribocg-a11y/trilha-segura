create table if not exists learning_events (
  id bigserial primary key,
  payload jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists learning_shared (
  id integer primary key,
  state jsonb not null,
  updated_at timestamptz not null default now()
);

insert into learning_shared (id, state)
values (1, '{"memories":[],"boosts":[],"gaps":[],"aliases":[]}'::jsonb)
on conflict (id) do nothing;
