begin;

-- Only one whole-apartment lease per unit at a time.
-- room_label is null = whole apartment.
alter table public.tenancies
  add constraint tenancies_one_whole_unit
  exclude using gist (
    unit_id with =,
    daterange(start_date, end_date, '[]') with &&
  ) where (room_label is null);

-- A whole-apartment lease and a room lease can't overlap
-- on the same unit.
alter table public.tenancies
  add constraint tenancies_no_whole_and_room_mix
  exclude using gist (
    unit_id with =,
    ((room_label is null)::int) with <>,
    daterange(start_date, end_date, '[]') with &&
  );

commit;