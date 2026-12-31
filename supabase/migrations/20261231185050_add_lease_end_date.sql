begin;

-- When the contract ends. Display only: it never frees the unit.
-- Null = month-to-month. end_date is the move-out date.
alter table public.tenancies
  add column lease_end_date date,
  add constraint tenancies_lease_end_after_start
    check (lease_end_date is null or lease_end_date >= start_date);

commit;