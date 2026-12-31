update public.tenancies t
set room_label = case t.room_label
  when 'Front Room' then 'Room A'
  else 'Room B'
end
from public.units u
join public.properties p on p.id = u.property_id
where u.id = t.unit_id
  and p.nickname = 'Sample Three-Family'
  and u.name = 'Second Floor'
  and t.room_label in ('Front Room', 'Back Room');