create table post_likes (
  id bigserial primary key,
  "userId" text not null,
  "postId" text not null,
  "createdAt" timestamp with time zone not null default now(),
  unique ("userId", "postId")
);

create index on post_likes ("postId");

alter table post_likes enable row level security;
