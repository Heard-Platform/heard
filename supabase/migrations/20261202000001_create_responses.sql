create table if not exists responses (
  id text primary key,
  "itemId" text not null,
  "itemType" text not null,
  "userId" text not null,
  answer jsonb not null,
  "timestamp" bigint not null,
  unique ("itemId", "userId")
);

create index if not exists responses_item_id_idx on responses ("itemId");
