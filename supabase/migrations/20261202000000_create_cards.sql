create table if not exists cards (
  id text primary key,
  "roomId" text not null,
  type text not null,
  text text not null,
  settings jsonb not null,
  "authorId" text not null,
  "createdAt" bigint not null
);

create index if not exists cards_room_id_idx on cards ("roomId");
