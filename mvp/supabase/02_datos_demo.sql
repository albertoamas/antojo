-- =====================================================================
-- Antojo MVP · 02 Datos de la demostración: 3 locales reales de Tarija
--
-- BORRA todos los locales, platos, reseñas, respuestas, códigos QR y
-- estadísticas, y carga Hamburgos, LA 70 y Fripap's con sus menús reales,
-- una foto referencial por local, sus cuentas de dueño y algunas reseñas.
-- Las cuentas de personas que ya existían NO se borran.
--
-- Sirve también en un proyecto nuevo (después de 01_esquema.sql).
-- Ejecutar en Supabase: SQL Editor → New query → pegar todo → Run.
-- Se puede ejecutar más de una vez: siempre deja el mismo resultado.
--
-- ANTES DE EJECUTAR, escribir la contraseña de las cuentas en la línea
-- set_config('antojo.clave', ...) de abajo: no se guarda en el repositorio.
-- Las direcciones y horarios son aproximados: cada dueño los corrige en
-- Panel → Datos del local (con el mapa).
-- =====================================================================

-- Todo o nada: si algo falla, no se borra ni se cambia nada
begin;

-- ← Completar antes de ejecutar (mínimo 6 caracteres). Es la contraseña de las 3 cuentas de los locales.
select set_config('antojo.clave', 'CAMBIAR_ESTA_CLAVE', true);

do $$
begin
  if current_setting('antojo.clave') = 'CAMBIAR_ESTA_CLAVE' or char_length(current_setting('antojo.clave')) < 6 then
    raise exception 'Escriban una contraseña de al menos 6 caracteres en la línea "set_config(''antojo.clave'', ...)" antes de ejecutar. No se borró nada.';
  end if;
end $$;

-- ---------------------------------------------------------------------
-- 1. Reinicio: se vacían los datos de la demo anterior
-- ---------------------------------------------------------------------
truncate table public.eventos, public.respuestas, public.resenas, public.platos, public.restaurante_qr, public.restaurantes restart identity;

-- ---------------------------------------------------------------------
-- 2. Catálogos (no se borran: solo se agregan los que falten)
-- ---------------------------------------------------------------------
insert into public.ciudades (nombre, moneda) values ('Tarija', 'BOB') on conflict do nothing;

insert into public.zonas (ciudad_id, nombre)
select c.id, z.nombre
from public.ciudades c, (values ('Centro'), ('Las Panosas'), ('San Roque'), ('El Molino'), ('La Pampa'), ('Villa Fátima'), ('San Jorge'), ('El Tejar')) as z (nombre)
where c.nombre = 'Tarija'
on conflict do nothing;

insert into public.categorias (nombre, slug, sinonimos) values
  ('Hamburguesas', 'hamburguesas', 'hamburguesa burger burguer smash combo'),
  ('Papas y salchipapas', 'papas', 'papas papa fritas salchipapa salchipapas salchicha pipocas'),
  ('Panchos', 'panchos', 'pancho panchos hot dog hotdog perro caliente salchicha'),
  ('Pizza', 'pizza', 'pizza pizzas'),
  ('Pollo', 'pollo', 'pollo broaster frito alitas'),
  ('Comida típica', 'tipica', 'tipica típica chapaca saice ranga sopa de maní picante chancao criolla'),
  ('Salteñas y empanadas', 'saltenas', 'salteña salteñas empanada empanadas tucumana'),
  ('Sándwiches', 'sandwiches', 'sandwich sándwich lomito chola club'),
  ('Dulces y café', 'dulces', 'dulce dulces postre torta café cafe helado cangrejitos algo dulce'),
  ('Saludable', 'saludable', 'saludable ensalada vegetariano vegano bowl quinua sano'),
  ('Comida oriental', 'oriental', 'oriental sushi chifa ramen wok chaufa'),
  ('Parrilla', 'parrilla', 'parrilla churrasco asado carne parrillada')
on conflict (slug) do update set sinonimos = excluded.sinonimos;

-- ---------------------------------------------------------------------
-- 3. Cuentas de los locales y los locales
-- ---------------------------------------------------------------------
do $$
declare
  clave text := current_setting('antojo.clave');
  -- Cuenta del dueño de cada local. Hamburgos es el local principal de la demo.
  cuentas jsonb := '[
    {"local": "Hamburgos", "dueno": "Jimmy Burgos", "correo": "hamburgos@antojo.test"},
    {"local": "LA 70",     "dueno": "LA 70",        "correo": "la70@antojo.test"},
    {"local": "Fripap''s", "dueno": "Fripap''s",    "correo": "fripaps@antojo.test"}
  ]';
  c jsonb;
  id_usuario uuid;
begin
  for c in select * from jsonb_array_elements(cuentas) loop
    select id into id_usuario from auth.users where lower(email) = lower(c->>'correo');

    if id_usuario is null then
      id_usuario := gen_random_uuid();
      -- Cuenta confirmada, lista para ingresar con correo y contraseña
      insert into auth.users (
        instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
        raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
        confirmation_token, email_change, email_change_token_new, recovery_token
      ) values (
        '00000000-0000-0000-0000-000000000000', id_usuario, 'authenticated', 'authenticated',
        lower(c->>'correo'), extensions.crypt(clave, extensions.gen_salt('bf')), now(),
        '{"provider": "email", "providers": ["email"]}',
        jsonb_build_object('nombre', c->>'dueno', 'perfil', 'restaurante'),
        now(), now(), '', '', '', ''
      );
      insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
      values (
        gen_random_uuid(), id_usuario, id_usuario::text,
        jsonb_build_object('sub', id_usuario::text, 'email', lower(c->>'correo'), 'email_verified', true),
        'email', now(), now(), now()
      );
    else
      update auth.users
      set encrypted_password = extensions.crypt(clave, extensions.gen_salt('bf')),
          email_confirmed_at = coalesce(email_confirmed_at, now()),
          raw_user_meta_data = coalesce(raw_user_meta_data, '{}'::jsonb) || jsonb_build_object('nombre', c->>'dueno', 'perfil', 'restaurante')
      where id = id_usuario;
    end if;

    insert into public.restaurantes (nombre, tipo, zona_id, direccion, lat, lng, hora_apertura, hora_cierre, telefono, enlace_delivery, plan, propietario_id)
    select l.nombre, l.tipo, z.id, l.direccion, l.lat, l.lng, l.apertura::time, l.cierre::time, l.telefono, l.delivery, l.plan, id_usuario
    from (values
      ('Hamburgos', 'Hamburguesería', 'Centro', 'Centro de Tarija', -21.53345, -64.73215, '12:00', '23:30', '75122919', 'https://wa.me/59175122919', 'pro'),
      ('LA 70', 'Food truck de smash burgers', 'Centro', 'Plaza Uriondo', -21.53225, -64.72905, '18:00', '23:59', null, null, 'basico'),
      ('Fripap''s', 'Papas, burgers y panchos', 'Centro', 'Centro de Tarija', -21.53650, -64.72760, '11:30', '23:00', null, null, 'basico_plus')
    ) as l (nombre, tipo, zona, direccion, lat, lng, apertura, cierre, telefono, delivery, plan)
    join public.zonas z on z.nombre = l.zona
    where l.nombre = c->>'local';
  end loop;
end $$;

-- ---------------------------------------------------------------------
-- 4. Menús (precios de las cartas de cada local)
-- ---------------------------------------------------------------------
insert into public.platos (restaurante_id, categoria_id, nombre, precio, descripcion)
select r.id, cat.id, v.nombre, v.precio, v.descripcion
from (values
  -- Hamburgos · "Me la como y qué"
  ('Hamburgos', 'hamburguesas', 'HB Simple', 15, '110 g de carne especial, queso cheddar, salsa HB y papas fritas.'),
  ('Hamburgos', 'hamburguesas', 'HB Original', 20, '120 g de carne especial, queso cheddar, bacon, cebolla caramelizada, salsa HB, papas fritas y 1/2 litro de gaseosa.'),
  ('Hamburgos', 'hamburguesas', 'HB Doble', 25, '240 g de carne especial, queso cheddar, bacon, cebolla caramelizada, salsa HB y papas fritas.'),
  ('Hamburgos', 'hamburguesas', 'HB Doble Plus', 30, '240 g de carne especial, queso cheddar, bacon, cebolla caramelizada, salsa HB, papas fritas y 1/2 litro de gaseosa.'),
  ('Hamburgos', 'hamburguesas', '4 Quesos', 40, '240 g de carne especial, queso cheddar, mozzarella, queso criollo, queso azul, salsa HB y papas fritas.'),
  ('Hamburgos', 'hamburguesas', 'XXX', 40, '360 g de carne especial, triple queso cheddar, 1/2 libra de bacon, cebolla caramelizada, salsa HB y papas fritas.'),
  ('Hamburgos', 'hamburguesas', '1/2 Libra Only Bacon', 40, '120 g de carne especial, queso cheddar, 1/2 libra de bacon, cebolla caramelizada, salsa HB y papas fritas.'),
  ('Hamburgos', 'hamburguesas', 'Combo dúo: 2 HB Originales', 45, 'Dos HB Original con soda de 1,5 litros.'),
  ('Hamburgos', 'hamburguesas', 'Combo dúo: 2 HB Dobles Plus', 65, 'Dos HB Doble Plus con soda de 1,5 litros.'),
  ('Hamburgos', 'hamburguesas', 'Combo familiar: 4 HB Originales', 75, 'Cuatro HB Original con soda de 2 litros.'),
  ('Hamburgos', 'hamburguesas', 'Combo familiar: 4 HB Dobles Plus', 115, 'Cuatro HB Doble Plus con soda de 2 litros.'),
  ('Hamburgos', 'hamburguesas', 'Combo Loco', 120, 'Una 1/2 Libra Only Bacon, una 4 Quesos y una XXX, con soda de 2 litros.'),

  -- LA 70 · Smash burgers (precio simple; el doble va en la descripción)
  ('LA 70', 'hamburguesas', 'Smash Clásica', 22, 'Carne premium smash de 110 g, queso cheddar, pepinillos, salsa de la casa, pan especial y papas fritas. Doble: Bs 30.'),
  ('LA 70', 'hamburguesas', 'Smash Chapaca', 25, 'Carne premium smash de 110 g, queso caizeño asado a la plancha, huevo frito, lechuga, tomate, salsa de la casa y papas fritas. Doble: Bs 33.'),
  ('LA 70', 'hamburguesas', 'Smash Queso y Tocino', 26, 'Carne premium smash de 110 g, queso cheddar, tocino ahumado en tiras, salsa de la casa y papas fritas. Doble: Bs 34.'),
  ('LA 70', 'hamburguesas', 'Smash Especial', 27, 'Carne premium smash de 110 g, queso cheddar, tocino ahumado en tiras, huevo frito, lechuga, tomate, salsa de la casa y papas fritas. Doble: Bs 35.'),
  ('LA 70', 'hamburguesas', 'Smash De la Casa', 29, 'Carne premium smash de 110 g, queso cheddar, huevo frito, tocino ahumado, pepinillos, salsa de la casa y papas fritas. Doble: Bs 37.'),
  ('LA 70', 'hamburguesas', 'Smash Rey del Tocino', 29, 'Carne premium smash de 110 g, queso cheddar, cebolla caramelizada, tocino ahumado en tiras, salsa de la casa y papas fritas. Doble: Bs 37.'),
  ('LA 70', 'hamburguesas', 'Smash 3 Quesos', 32, 'Carne premium smash de 110 g, queso cheddar, mozzarella y queso azul, tocino ahumado, salsa de la casa y papas fritas. Doble: Bs 40.'),
  ('LA 70', 'hamburguesas', 'Smash Matambre', 36, 'Carne premium smash de 110 g, queso cheddar, matambre desmechado, champiñones salteados en mantequilla, maíz, tocino ahumado, huevo frito y papas fritas. Doble: Bs 44.'),

  -- Fripap's · Clásicas
  ('Fripap''s', 'papas', 'Papuchas', 11, 'Papas fritas tipo bastón con las salsas de la casa.'),
  ('Fripap''s', 'papas', 'Salchipap''s', 14, 'Papas fritas con salchicha. Porción grande: Bs 19.'),
  ('Fripap''s', 'papas', 'Burgerpap''s', 16, 'Papas fritas con bolitas de hamburguesa.'),
  ('Fripap''s', 'papas', 'Pollipap''s', 17, 'Papas fritas con pipocas de pollo.'),
  ('Fripap''s', 'papas', 'Salchiburger', 17, 'Papas fritas con salchicha y bolitas de hamburguesa.'),
  ('Fripap''s', 'papas', 'Salchipollo', 18, 'Papas fritas con salchicha y pipocas de pollo.'),
  ('Fripap''s', 'papas', 'Burgerpollo', 19, 'Papas fritas con bolitas de hamburguesa y pipocas de pollo.'),
  ('Fripap''s', 'papas', 'Triple', 21, 'Papas fritas con salchicha, bolitas de hamburguesa y pipocas de pollo. Porción grande: Bs 28.'),
  -- Fripap's · Platos
  ('Fripap''s', 'papas', 'Carnipap''s', 23, 'Papas fritas con salsa especial de carne y huevo frito.'),
  ('Fripap''s', 'papas', 'Pizzapap''s', 24, 'Papas fritas con salsa de pizza, cheddar, queso cremoso, muzzarella y chorizo.'),
  ('Fripap''s', 'papas', 'Milapap''s', 25, 'Milanesa de pollo con jamón, salsa de tomate y muzzarella, con papas fritas.'),
  -- Fripap's · Sándwiches
  ('Fripap''s', 'sandwiches', 'Sándwich de jamón y queso', 15, 'Pan molde con fiambres.'),
  ('Fripap''s', 'sandwiches', 'Sándwich pizza', 16, 'Pan molde con relleno de pizza y papas.'),
  ('Fripap''s', 'sandwiches', 'Sándwich club', 28, 'Pan molde con jamón y queso, tocino, lechuga, tomate, filetes de pollo, huevo frito y papas fritas.'),
  -- Fripap's · Burgers
  ('Fripap''s', 'hamburguesas', 'Clásica Burger', 18, 'Pan con sésamo, carne, queso cheddar, queso tradicional, lechuga, tomate, cebolla y papas fritas.'),
  ('Fripap''s', 'hamburguesas', 'Frigubersa', 28, 'Pan especial con sésamo, carne tamaño especial, cheddar, huevo, tocino, lechuga, tomate, cebolla caramelizada, pepinillos y papas fritas con lluvia de queso.'),
  ('Fripap''s', 'hamburguesas', 'Megaburger', 36, 'Pan especial con sésamo, doble carne, salsa de la casa, muzzarella, cheddar, jamón, huevo, tocino, lechuga, tomate, cebolla caramelizada, pepinillos y porción especial de papas con lluvia de queso.'),
  -- Fripap's · Panchos (todos llevan queso rallado, lluvia de papas y choclo)
  ('Fripap''s', 'panchos', 'Panchito', 10, 'Salchicha pequeña con queso rallado, lluvia de papas y choclo.'),
  ('Fripap''s', 'panchos', 'Pancho clásico', 17, 'Salchicha grande de 18 cm con queso rallado, lluvia de papas y choclo.'),
  ('Fripap''s', 'panchos', 'Cheese Pancho', 19, 'Salchicha grande de 18 cm envuelta en quesos derretidos, con queso rallado, lluvia de papas y choclo.'),
  ('Fripap''s', 'panchos', 'Full Pancho', 22, 'Salchicha grande de 18 cm con salsa especial de carne, queso cheddar, tocino, queso rallado, lluvia de papas y choclo.')
) as v (restaurante, categoria, nombre, precio, descripcion)
join public.restaurantes r on r.nombre = v.restaurante
join public.categorias cat on cat.slug = v.categoria;

-- ---------------------------------------------------------------------
-- 5. Fotos referenciales: una por local (TheMealDB, libres para desarrollo).
--    No son fotos de los platos reales; cada dueño puede subir las suyas.
-- ---------------------------------------------------------------------
update public.platos p
set foto_url = f.url
from public.restaurantes r,
  (values
    ('Hamburgos', 'https://www.themealdb.com/images/media/meals/44bzep1761848278.jpg'),
    ('LA 70', 'https://www.themealdb.com/images/media/meals/k420tj1585565244.jpg'),
    ('Fripap''s', 'https://www.themealdb.com/images/media/meals/j223gc1784579841.jpg')
  ) as f (restaurante, url)
where p.restaurante_id = r.id and r.nombre = f.restaurante;

-- ---------------------------------------------------------------------
-- 6. Algunas reseñas (autores de ejemplo) y respuestas de los locales.
--    Se desactiva un momento el trigger para conservar la marca de verificada.
-- ---------------------------------------------------------------------
alter table public.resenas disable trigger resenas_verificar;

insert into public.resenas (plato_id, autor_nombre, estrellas, comentario, verificada, creado_en, usuario_id)
select p.id, v.autor, v.estrellas::smallint, v.comentario, v.verificada, now() - v.dias * interval '1 day', null
from (values
  ('Hamburgos', 'HB Doble', 'Ximena L.', 5, 'La cebolla caramelizada con el bacon es otra cosa. Muy bien servida.', true, 3),
  ('Hamburgos', 'HB Doble', 'Diego R.', 4, 'Rica y abundante, las papas llegaron un poco tibias.', false, 9),
  ('Hamburgos', 'HB Doble', 'Camila T.', 5, '', true, 15),
  ('Hamburgos', 'HB Original', 'Marco P.', 4, 'Buena relación precio y calidad, y viene con gaseosa.', true, 6),
  ('Hamburgos', 'HB Original', 'Lucía E.', 4, 'Muy rica la salsa HB.', false, 20),
  ('Hamburgos', 'XXX', 'Bruno K.', 5, 'Para compartir o para valientes. Enorme.', true, 2),
  ('Hamburgos', 'Combo dúo: 2 HB Originales', 'Andrea V.', 4, 'Ideal para dos, salió rápido.', false, 11),

  ('LA 70', 'Smash Chapaca', 'Sofía W.', 5, 'El queso caizeño a la plancha le da un toque chapaco buenísimo.', true, 1),
  ('LA 70', 'Smash Chapaca', 'Pablo U.', 5, 'La mejor smash que probé en la plaza.', true, 5),
  ('LA 70', 'Smash Chapaca', 'Valeria M.', 4, 'Muy rica, hubo un poco de fila.', false, 12),
  ('LA 70', 'Smash Clásica', 'Iván D.', 5, 'Bordes crocantes como tiene que ser.', true, 4),
  ('LA 70', 'Smash Clásica', 'Natalia Q.', 4, '', false, 16),
  ('LA 70', 'Smash Rey del Tocino', 'Franco T.', 5, 'Mucho tocino, nada que reclamar.', false, 8),
  ('LA 70', 'Smash Matambre', 'Gabriela O.', 4, 'Original lo del matambre, la pediría doble.', true, 10),

  ('Fripap''s', 'Salchipap''s', 'Mariana J.', 5, 'Las papas son de verdad, nada de congeladas. Las salsas, lo máximo.', true, 2),
  ('Fripap''s', 'Salchipap''s', 'Luis C.', 4, 'Rica y barata, perfecta para la tarde.', false, 7),
  ('Fripap''s', 'Salchipap''s', 'Jimena I.', 5, '', true, 14),
  ('Fripap''s', 'Triple', 'Sebastián G.', 5, 'Alcanza para dos. Las pipocas de pollo están crocantes.', true, 4),
  ('Fripap''s', 'Carnipap''s', 'Fernanda A.', 4, 'El huevo frito encima la hace. Buena porción.', false, 9),
  ('Fripap''s', 'Full Pancho', 'Rafael X.', 5, 'Tamaño gigante y bien cargado.', true, 6),
  ('Fripap''s', 'Megaburger', 'Hugo M.', 4, 'Muy completa, cuesta terminarla.', false, 13)
) as v (restaurante, plato, autor, estrellas, comentario, verificada, dias)
join public.restaurantes r on r.nombre = v.restaurante
join public.platos p on p.restaurante_id = r.id and p.nombre = v.plato;

alter table public.resenas enable trigger resenas_verificar;

insert into public.respuestas (resena_id, texto, creado_en)
select re.id, v.texto, re.creado_en + interval '5 hours'
from (values
  ('Diego R.', 'HB Doble', '¡Gracias, Diego! Ya ajustamos los tiempos para que las papas lleguen calientes.'),
  ('Valeria M.', 'Smash Chapaca', 'Gracias por esperar, Valeria. Ahora puedes pedir por adelantado y pasar a recoger.'),
  ('Mariana J.', 'Salchipap''s', '¡Gracias, Mariana! Te esperamos para que pruebes la Triple.')
) as v (autor, plato, texto)
join public.platos p on p.nombre = v.plato
join public.resenas re on re.plato_id = p.id and re.autor_nombre = v.autor;

-- ---------------------------------------------------------------------
-- 7. Actividad de los últimos 30 días para las estadísticas del panel
-- ---------------------------------------------------------------------
insert into public.eventos (tipo, plato_id, restaurante_id, zona_id, creado_en)
select case when random() < 0.15 then 'como_llegar' else 'vista_plato' end, p.id, p.restaurante_id, r.zona_id,
  now() - (random() * interval '30 days')
from public.platos p
join public.restaurantes r on r.id = p.restaurante_id
cross join lateral generate_series(1, 6 + (random() * 24)::int) g;

insert into public.eventos (tipo, termino, zona_id, creado_en)
select 'busqueda', t.termino, z.id, now() - (random() * interval '30 days')
from (values ('hamburguesa', 45), ('smash', 20), ('salchipapa', 30), ('papas', 15), ('pancho', 12), ('combo', 10), ('sandwich', 6)) as t (termino, veces)
cross join lateral generate_series(1, t.veces) g
cross join lateral (select id from public.zonas where nombre = 'Centro' limit 1) z;

commit;

-- ---------------------------------------------------------------------
-- Comprobación: 3 locales con su dueño, platos y reseñas
-- ---------------------------------------------------------------------
select r.nombre as local, u.email as cuenta, r.plan,
  (select count(*) from public.platos p where p.restaurante_id = r.id) as platos,
  (select count(*) from public.resenas re join public.platos p on p.id = re.plato_id where p.restaurante_id = r.id) as resenas
from public.restaurantes r
left join auth.users u on u.id = r.propietario_id
order by r.nombre;
