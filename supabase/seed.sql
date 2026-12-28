-- Local development seed data.
--
-- This user is only a placeholder owner for the seeded rows. It has no
-- password or identity record, so it cannot sign in through Supabase Auth.
-- Local-development credentials only:
--   Email: local-owner@example.com
--   Password: rental-tracker-local

insert into auth.users (
  instance_id,
  id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  raw_app_meta_data,
  raw_user_meta_data,
  created_at,
  updated_at,
  confirmation_token,
  recovery_token,
  email_change_token_new,
  email_change
)
values (
  '00000000-0000-0000-0000-000000000000',
  'd0e3c8f0-1234-5678-9abc-def012345678',
  'authenticated',
  'authenticated',
  'local-owner@example.com',
  crypt('rental-tracker-local', gen_salt('bf')),
  now(),
  '{"provider":"email","providers":["email"]}'::jsonb,
  '{}'::jsonb,
  now(),
  now(),
  '',
  '',
  '',
  ''
)
on conflict (id) do nothing;

insert into auth.identities (
  provider_id,
  user_id,
  identity_data,
  provider,
  last_sign_in_at,
  created_at,
  updated_at
)
values (
  'd0e3c8f0-1234-5678-9abc-def012345678',
  'd0e3c8f0-1234-5678-9abc-def012345678',
  jsonb_build_object(
    'sub',
    'd0e3c8f0-1234-5678-9abc-def012345678',
    'email',
    'local-owner@example.com',
    'email_verified',
    true,
    'phone_verified',
    false
  ),
  'email',
  now(),
  now(),
  now()
)
on conflict (provider_id, provider) do nothing;

do $$
declare
  v_user_id constant uuid :=
    'd0e3c8f0-1234-5678-9abc-def012345678';

  v_property_id bigint;
  v_duplex_id bigint;

  v_second_floor_id bigint;
  v_third_floor_id bigint;
  v_basement_id bigint;
  v_apt1_id bigint;
  v_apt2_id bigint;

  v_john_id bigint;
  v_james_id bigint;
  v_maria_id bigint;
  v_kevin_id bigint;
  v_linda_id bigint;
  v_carlos_id bigint;
  v_aisha_id bigint;

  v_john_old_tenancy_id bigint;
  v_james_tenancy_id bigint;
  v_maria_tenancy_id bigint;
  v_kevin_tenancy_id bigint;
  v_linda_tenancy_id bigint;
  v_carlos_tenancy_id bigint;
  v_aisha_tenancy_id bigint;

  v_water_category_id smallint;
  v_electric_category_id smallint;

  v_water_account_id bigint;
  v_second_floor_electric_id bigint;
  v_third_basement_electric_id bigint;
  v_duplex_water_id bigint;
  v_apt1_electric_id bigint;
  v_apt2_electric_id bigint;
begin
  -- One physical property.
  insert into public.properties (
    user_id,
    nickname,
    street_address,
    city,
    state,
    zip_code,
    purchase_price,
    status
  )
  values (
    v_user_id,
    'Sample Three-Family',
    '123 Example Street',
    'Brooklyn',
    'NY',
    '11201',
    650000.00,
    'active'
  )
  returning id into v_property_id;

  -- Physical apartments/units inside the property.
  insert into public.units (
    property_id,
    name,
    display_order
  )
  values (
    v_property_id,
    'Second Floor',
    10
  )
  returning id into v_second_floor_id;

  insert into public.units (
    property_id,
    name,
    display_order
  )
  values (
    v_property_id,
    'Third Floor',
    20
  )
  returning id into v_third_floor_id;

  insert into public.units (
    property_id,
    name,
    display_order
  )
  values (
    v_property_id,
    'Basement',
    30
  )
  returning id into v_basement_id;

  -- Tenants belong to the landlord. user_id is set explicitly because
  -- auth.uid() is null while the seed runs.
  insert into public.tenants (user_id, first_name, last_name, phone, email)
  values (v_user_id, 'John', 'Doe', '555-201-0001', 'john.d@example.com')
  returning id into v_john_id;

  insert into public.tenants (user_id, first_name, last_name, phone, email)
  values (v_user_id, 'James', 'Doe', '555-201-0002', 'james.d@example.com')
  returning id into v_james_id;

  insert into public.tenants (user_id, first_name, last_name, phone, email)
  values (v_user_id, 'Maria', 'Garcia', '555-201-0003', 'maria.g@example.com')
  returning id into v_maria_id;

  insert into public.tenants (user_id, first_name, last_name, phone, email)
  values (v_user_id, 'Kevin', 'Brown', '555-201-0004', null)
  returning id into v_kevin_id;

  insert into public.tenants (user_id, first_name, last_name, phone, email)
  values (v_user_id, 'Linda', 'Smith', '555-201-0005', 'linda.s@example.com')
  returning id into v_linda_id;

  -- Second floor is rented per room to two brothers on separate leases.
  -- John's rent goes from $1,000 to $1,100 in March 2026, so his first
  -- tenancy ends and a new one starts instead of editing the rent.
  insert into public.tenancies (
    unit_id,
    tenant_id,
    room_label,
    monthly_rent,
    start_date,
    end_date
  )
  values (
    v_second_floor_id,
    v_john_id,
    'Front Room',
    1000.00,
    '2025-01-01',
    '2026-02-28'
  )
  returning id into v_john_old_tenancy_id;

  insert into public.tenancies (
    unit_id,
    tenant_id,
    room_label,
    monthly_rent,
    start_date,
    notes
  )
  values (
    v_second_floor_id,
    v_john_id,
    'Front Room',
    1100.00,
    '2026-03-01',
    'Rent increase from $1,000.'
  );

  insert into public.tenancies (
    unit_id,
    tenant_id,
    room_label,
    monthly_rent,
    start_date
  )
  values (
    v_second_floor_id,
    v_james_id,
    'Back Room',
    1500.00,
    '2025-01-01'
  )
  returning id into v_james_tenancy_id;

  -- The third floor was rented as a whole apartment until June 2025.
  insert into public.tenancies (
    unit_id,
    tenant_id,
    monthly_rent,
    start_date,
    end_date,
    notes
  )
  values (
    v_third_floor_id,
    v_maria_id,
    2200.00,
    '2025-01-01',
    '2025-06-30',
    'Moved out; the floor switched to room rentals.'
  )
  returning id into v_maria_tenancy_id;

  -- Beginning July 2025, the third floor is rented by room. Only one
  -- room is leased; the other room is vacant (no tenancy).
  insert into public.tenancies (
    unit_id,
    tenant_id,
    room_label,
    monthly_rent,
    start_date
  )
  values (
    v_third_floor_id,
    v_kevin_id,
    'Room A',
    1200.00,
    '2025-07-01'
  )
  returning id into v_kevin_tenancy_id;

  insert into public.tenancies (
    unit_id,
    tenant_id,
    monthly_rent,
    start_date
  )
  values (
    v_basement_id,
    v_linda_id,
    1700.00,
    '2025-01-01'
  )
  returning id into v_linda_tenancy_id;

  -- Final month of the whole-apartment third floor lease.
  insert into public.rent_payments (
    tenancy_id,
    period_month,
    amount,
    paid_on,
    method
  )
  values (
    v_maria_tenancy_id,
    '2025-06-01',
    2200.00,
    '2025-06-03',
    'check'
  );

  -- February 2026 payments.
  insert into public.rent_payments (
    tenancy_id,
    period_month,
    amount,
    paid_on,
    method,
    notes
  )
  values
    (
      v_john_old_tenancy_id,
      '2026-02-01',
      1000.00,
      '2026-02-05',
      'zelle',
      null
    ),
    (
      v_james_tenancy_id,
      '2026-02-01',
      1500.00,
      '2026-02-05',
      'zelle',
      null
    ),
    (
      v_kevin_tenancy_id,
      '2026-02-01',
      1200.00,
      '2026-02-01',
      'cash',
      null
    ),
    (
      v_linda_tenancy_id,
      '2026-02-01',
      1500.00,
      '2026-02-03',
      'check',
      'Paid $200 less than rent; balance remains outstanding.'
    );

  -- Look up the preset categories created by the migration.
  select id
  into v_water_category_id
  from public.utility_categories
  where code = 'water';

  select id
  into v_electric_category_id
  from public.utility_categories
  where code = 'electric';

  -- No unit links are added to this account, so it covers the
  -- entire property.
  insert into public.utility_accounts (
    property_id,
    utility_category_id,
    name,
    start_month,
    notes
  )
  values (
    v_property_id,
    v_water_category_id,
    'Water - Main House Account',
    '2025-01-01',
    'One owner-paid water account covers the entire property.'
  )
  returning id into v_water_account_id;

  -- One electric account covers only the second floor.
  insert into public.utility_accounts (
    property_id,
    utility_category_id,
    name,
    start_month
  )
  values (
    v_property_id,
    v_electric_category_id,
    'Electric - Second Floor',
    '2025-01-01'
  )
  returning id into v_second_floor_electric_id;

  insert into public.utility_account_units (
    utility_account_id,
    unit_id,
    property_id
  )
  values (
    v_second_floor_electric_id,
    v_second_floor_id,
    v_property_id
  );

  -- A second electric account covers both the third floor and basement.
  insert into public.utility_accounts (
    property_id,
    utility_category_id,
    name,
    start_month
  )
  values (
    v_property_id,
    v_electric_category_id,
    'Electric - Third Floor and Basement',
    '2025-01-01'
  )
  returning id into v_third_basement_electric_id;

  insert into public.utility_account_units (
    utility_account_id,
    unit_id,
    property_id
  )
  values
    (
      v_third_basement_electric_id,
      v_third_floor_id,
      v_property_id
    ),
    (
      v_third_basement_electric_id,
      v_basement_id,
      v_property_id
    );

  -- February 2026 owner-paid utility bills.
  insert into public.monthly_utility_bills (
    utility_account_id,
    month,
    amount,
    notes
  )
  values
    (
      v_water_account_id,
      '2026-02-01',
      185.40,
      'Whole-property water bill.'
    ),
    (
      v_second_floor_electric_id,
      '2026-02-01',
      132.15,
      null
    ),
    (
      v_third_basement_electric_id,
      '2026-02-01',
      248.70,
      'Combined third-floor and basement electric bill.'
    );

  -- Scheduled mortgage history. Previous amounts remain unchanged when
  -- a new effective period begins.
  insert into public.mortgage_periods (
    property_id,
    name,
    lender,
    start_month,
    end_month,
    interest_rate,
    scheduled_payment,
    notes
  )
  values
    (
      v_property_id,
      'Chase refinance',
      'Chase',
      '2025-01-01',
      '2026-04-01',
      6.2500,
      2500.00,
      'Scheduled payment after refinancing.'
    ),
    (
      v_property_id,
      'SCRA reduced rate',
      'Chase',
      '2026-05-01',
      '2026-11-01',
      4.0000,
      2100.00,
      'Temporary SCRA interest-rate reduction.'
    ),
    (
      v_property_id,
      'Post-SCRA restored rate',
      'Chase',
      '2026-12-01',
      null,
      6.2500,
      2500.00,
      'Scheduled payment after the temporary reduction ends.'
    );

  -- Newark duplex with two whole-unit apartments.
  insert into public.properties (
    user_id,
    nickname,
    street_address,
    city,
    state,
    zip_code,
    purchase_price,
    status
  )
  values (
    v_user_id,
    'Newark Duplex',
    '412 South 10th Street',
    'Newark',
    'NJ',
    '07103',
    425000.00,
    'active'
  )
  returning id into v_duplex_id;

  insert into public.units (
    property_id,
    name,
    display_order
  )
  values (
    v_duplex_id,
    'Apt 1',
    10
  )
  returning id into v_apt1_id;

  insert into public.units (
    property_id,
    name,
    display_order
  )
  values (
    v_duplex_id,
    'Apt 2',
    20
  )
  returning id into v_apt2_id;

  insert into public.tenants (user_id, first_name, last_name, phone, email)
  values (v_user_id, 'Carlos', 'Rivera', '555-301-0001', 'carlos.r@example.com')
  returning id into v_carlos_id;

  insert into public.tenants (user_id, first_name, last_name, phone, email)
  values (v_user_id, 'Aisha', 'Johnson', '555-301-0002', 'aisha.j@example.com')
  returning id into v_aisha_id;

  -- Each duplex apartment is one whole-unit lease.
  insert into public.tenancies (
    unit_id,
    tenant_id,
    monthly_rent,
    start_date
  )
  values (
    v_apt1_id,
    v_carlos_id,
    1800.00,
    '2025-01-01'
  )
  returning id into v_carlos_tenancy_id;

  insert into public.tenancies (
    unit_id,
    tenant_id,
    monthly_rent,
    start_date
  )
  values (
    v_apt2_id,
    v_aisha_id,
    1750.00,
    '2025-01-01'
  )
  returning id into v_aisha_tenancy_id;

  insert into public.rent_payments (
    tenancy_id,
    period_month,
    amount,
    paid_on,
    method
  )
  values
    (
      v_carlos_tenancy_id,
      '2026-02-01',
      1800.00,
      '2026-02-01',
      'zelle'
    ),
    (
      v_aisha_tenancy_id,
      '2026-02-01',
      1750.00,
      '2026-02-02',
      'check'
    );

  insert into public.utility_accounts (
    property_id,
    utility_category_id,
    name,
    start_month,
    notes
  )
  values (
    v_duplex_id,
    v_water_category_id,
    'Water - Main House Account',
    '2025-01-01',
    'One owner-paid water account covers the entire duplex.'
  )
  returning id into v_duplex_water_id;

  insert into public.utility_accounts (
    property_id,
    utility_category_id,
    name,
    start_month
  )
  values (
    v_duplex_id,
    v_electric_category_id,
    'Electric - Apt 1',
    '2025-01-01'
  )
  returning id into v_apt1_electric_id;

  insert into public.utility_account_units (
    utility_account_id,
    unit_id,
    property_id
  )
  values (
    v_apt1_electric_id,
    v_apt1_id,
    v_duplex_id
  );

  insert into public.utility_accounts (
    property_id,
    utility_category_id,
    name,
    start_month
  )
  values (
    v_duplex_id,
    v_electric_category_id,
    'Electric - Apt 2',
    '2025-01-01'
  )
  returning id into v_apt2_electric_id;

  insert into public.utility_account_units (
    utility_account_id,
    unit_id,
    property_id
  )
  values (
    v_apt2_electric_id,
    v_apt2_id,
    v_duplex_id
  );

  insert into public.monthly_utility_bills (
    utility_account_id,
    month,
    amount,
    notes
  )
  values
    (
      v_duplex_water_id,
      '2026-02-01',
      96.20,
      'Whole-property water bill.'
    ),
    (
      v_apt1_electric_id,
      '2026-02-01',
      87.45,
      null
    ),
    (
      v_apt2_electric_id,
      '2026-02-01',
      91.10,
      null
    );

  insert into public.mortgage_periods (
    property_id,
    name,
    lender,
    start_month,
    end_month,
    interest_rate,
    scheduled_payment,
    notes
  )
  values (
    v_duplex_id,
    'Original purchase loan',
    'Wells Fargo',
    '2025-01-01',
    null,
    6.5000,
    2150.00,
    'Scheduled payment on the original purchase mortgage.'
  );
end;
$$;
