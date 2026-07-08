-- Live GoHighLevel location ID updates for current clients.
-- These updates use the exact client names that already exist in Supabase.

update public.clients set ghl_location_id = 'fN2r559vBsi49zNFKJMB' where name = '1take tint';
update public.clients set ghl_location_id = 'QdyUnAWa9XltLQFzk2A8' where name = 'Aggressor';
update public.clients set ghl_location_id = 'igqZqHBxavFuEptoa122' where name = 'Auto Revive 2';
update public.clients set ghl_location_id = 'ezIDAwB2N349cqTha5OE' where name = 'Blacked';
update public.clients set ghl_location_id = 'gtMRJUK503ZFZoQA2iUy' where name = 'Black Sheep Auto Detailing';
update public.clients set ghl_location_id = '6Ie0uKfraRiQrD8aXt4o' where name = 'ClearTech ad acc';
update public.clients set ghl_location_id = 'VblaLQkZwMerHnzwy3Cp' where name = 'Cloak HTX';
update public.clients set ghl_location_id = 'AKiHnmR9LuJfvAlmJlAE' where name = 'Columbus';
update public.clients set ghl_location_id = 't4pRauen0e51uGetOHK7' where name = 'Dapper pro';
update public.clients set ghl_location_id = 'Bl44IxhoWBTyvmtlsVUf' where name = 'Diamond Auto Restoration';
update public.clients set ghl_location_id = '0VaXSDqXhLhbBVh1cLAy' where name = 'Dontown Detailing - ECL';
update public.clients set ghl_location_id = 'qCmwGx9blaXjQk7lRNeh' where name = 'Fine Line Detailing';
update public.clients set ghl_location_id = 'VyXK6cqf9c8nCWkWyPzK' where name = 'GlightYearz';
update public.clients set ghl_location_id = 'pxdhJJfDvMjUfbPgeNBe' where name = 'Glamour Auto Detail';
update public.clients set ghl_location_id = '6yzCSlwfH5VvcGI5PGF1' where name = 'Hp Details';
update public.clients set ghl_location_id = 'pyWU6S7DoPAH6WAaB9p0' where name = 'JT''s Auto Detailing';
update public.clients set ghl_location_id = 'todSFcSuIugBi4Ef9kmv' where name = 'Mango Hand Carwash';
update public.clients set ghl_location_id = '06yDDTK8pCaxfHQRj3bh' where name = 'Martinez Auto detail';
update public.clients set ghl_location_id = 'IX09p0rREQty0CDKQcs0' where name = 'Prestige PPF';
update public.clients set ghl_location_id = 'G4KJprI5HyGQ24sWgn19' where name = 'Pristine Touch Detailing';
update public.clients set ghl_location_id = 'bdhoBqfFJIa320OBofih' where name = 'PWR Detail';
update public.clients set ghl_location_id = 'visU5BRtaMBG3cnJU2CP' where name = 'salsdetailing';
update public.clients set ghl_location_id = 'q4l6gQNWJNK9YrvaomdH' where name = 'Shine Squad';
update public.clients set ghl_location_id = 'f6fUue4LeG1hdz4hZJeO' where name = 'Sleek Detailing';
update public.clients set ghl_location_id = 'ubKVsHX6uoYV70tB5KLV' where name = 'Spotless Auto Detail';
update public.clients set ghl_location_id = '60EP3VXxgFgxW4TtU50H' where name = 'Super Shine';
update public.clients set ghl_location_id = 'CVmoecq9D32KeEZvNjKk' where name = 'Detail Dynasty';
update public.clients set ghl_location_id = '6uvqLVp32y4ssL9ovp9n' where name = 'Two Hands Car Detailing';

-- Existing confirmed mapping
update public.clients set ghl_location_id = 'dfwu3OcgOzSxGLjc8RgN' where name = 'Tintlab';

-- New client rows created from confirmed aliases, then assigned location IDs.
insert into public.clients (name, status, timezone, ghl_location_id)
values ('Cowboy Tint', 'active', 'America/Chicago', 'Pn8AULvQTrBhU2fKD2as')
on conflict (ghl_location_id) do update set name = excluded.name, status = excluded.status, timezone = excluded.timezone;

insert into public.clients (name, status, timezone, ghl_location_id)
values ('Majestic', 'active', 'America/Chicago', 'i9E6XyHtCOfEXVqfB27u')
on conflict (ghl_location_id) do update set name = excluded.name, status = excluded.status, timezone = excluded.timezone;

insert into public.clients (name, status, timezone, ghl_location_id)
values ('MANSORY', 'active', 'America/Chicago', 'qph1Nm6GIKZNh337xAjY')
on conflict (ghl_location_id) do update set name = excluded.name, status = excluded.status, timezone = excluded.timezone;

insert into public.clients (name, status, timezone, ghl_location_id)
values ('Sossa', 'active', 'America/Chicago', 'Js9PuizigDvJKsbdeqFB')
on conflict (ghl_location_id) do update set name = excluded.name, status = excluded.status, timezone = excluded.timezone;
