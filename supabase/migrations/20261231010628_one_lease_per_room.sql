begin;

-- Only one lease per room at a time.
alter table public.tenancies
  add constraint tenancies_one_lease_per_room
  exclude using gist (
    unit_id with =,
    room_label with =,
    daterange(start_date, end_date, '[]') with &&
  ) where (room_label is not null);

commit;