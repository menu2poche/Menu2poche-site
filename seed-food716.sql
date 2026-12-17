-- Seed Food 716 — commerce de démonstration Menu2Poche.
-- À exécuter APRÈS schema.sql, dans Supabase > SQL Editor.
-- Carte transcrite depuis les photos de la carte du restaurant.
-- Deux prix lus au mieux sur photo : Fresh Steak 9,00 € et
-- barquette Frites 3,50 / 6,50 € — à confirmer avec le patron.
-- Code commerçant de démonstration : 7160 (à changer).


insert into public.commerces (slug, nom, type, ville, telephone, formule, code_commercant, infos, hero, sauces)
values ('food-716','Food 716','Snack','Belfort','09 54 21 90 20','paiement','7160',
'Halal · Ouvert 7j/7 · Lun–jeu 11h–01h · Ven 11h–13h / 15h–02h · Sam 11h–02h · Dim 11h–01h',
'/assets/food716/hero.jpg', '["Ketchup", "Mayonnaise", "Andalouse", "Algérienne", "Samouraï", "Biggy Burger", "Brazil", "Moutarde", "Sauce blanche", "Barbecue", "Curry", "Fromagère", "Harissa", "Poivre", "Cocktail", "Chili thaï"]'::jsonb)
on conflict (slug) do update set nom=excluded.nom, type=excluded.type, ville=excluded.ville,
  telephone=excluded.telephone, formule=excluded.formule, infos=excluded.infos,
  hero=excluded.hero, sauces=excluded.sauces;


insert into public.categories (commerce_id, slug, label, note, image, position)
select id, 'sandwichs', 'Sandwichs', 'Servis avec frites maison, salade, tomate, oignon. Pain maison ou pain galette. Menu +1,50 €.', '/assets/food716/sandwich.jpg', 0
from public.commerces where slug='food-716'
on conflict (commerce_id, slug) do update set label=excluded.label, note=excluded.note, image=excluded.image, position=excluded.position;

insert into public.articles (commerce_id, categorie_id, slug, nom, prix_cents, description, image, ingredients, sauce_obligatoire, groupes, badge, position)
select co.id, ca.id, 'fresh-chicken', 'Fresh Chicken', 900, '', '/assets/food716/items/fresh-chicken.jpg', '["Poulet mariné ou tandoori", "Cheddar maturé", "Salade", "Tomate", "Oignon", "Frites maison"]'::jsonb, true, '[{"id": "pain", "label": "Pain", "required": true, "min": 1, "max": 1, "choices": [{"label": "Pain maison", "deltaCents": 0}, {"label": "Pain galette", "deltaCents": 0}]}, {"id": "menu", "label": "Formule", "required": true, "min": 1, "max": 1, "choices": [{"label": "Seul", "deltaCents": 0}, {"label": "En menu (+ frites & boisson)", "deltaCents": 150}]}]'::jsonb, '', 0
from public.commerces co join public.categories ca on ca.commerce_id=co.id and ca.slug='sandwichs'
where co.slug='food-716'
on conflict (commerce_id, slug) do update set categorie_id=excluded.categorie_id, nom=excluded.nom,
  prix_cents=excluded.prix_cents, description=excluded.description, image=excluded.image,
  ingredients=excluded.ingredients, sauce_obligatoire=excluded.sauce_obligatoire,
  groupes=excluded.groupes, badge=excluded.badge, position=excluded.position;

insert into public.articles (commerce_id, categorie_id, slug, nom, prix_cents, description, image, ingredients, sauce_obligatoire, groupes, badge, position)
select co.id, ca.id, 'fresh-steak', 'Fresh Steak', 900, '', '/assets/food716/items/fresh-steak.jpg', '["2 steaks frais", "Œuf", "Cheddar maturé", "Salade", "Tomate", "Oignon", "Frites maison"]'::jsonb, true, '[{"id": "pain", "label": "Pain", "required": true, "min": 1, "max": 1, "choices": [{"label": "Pain maison", "deltaCents": 0}, {"label": "Pain galette", "deltaCents": 0}]}, {"id": "menu", "label": "Formule", "required": true, "min": 1, "max": 1, "choices": [{"label": "Seul", "deltaCents": 0}, {"label": "En menu (+ frites & boisson)", "deltaCents": 150}]}]'::jsonb, '', 1
from public.commerces co join public.categories ca on ca.commerce_id=co.id and ca.slug='sandwichs'
where co.slug='food-716'
on conflict (commerce_id, slug) do update set categorie_id=excluded.categorie_id, nom=excluded.nom,
  prix_cents=excluded.prix_cents, description=excluded.description, image=excluded.image,
  ingredients=excluded.ingredients, sauce_obligatoire=excluded.sauce_obligatoire,
  groupes=excluded.groupes, badge=excluded.badge, position=excluded.position;

insert into public.articles (commerce_id, categorie_id, slug, nom, prix_cents, description, image, ingredients, sauce_obligatoire, groupes, badge, position)
select co.id, ca.id, 'escalope', 'Escalope', 850, '', '/assets/food716/items/escalope.jpg', '["Escalope de poulet", "Cheddar", "Salade", "Tomate", "Oignon", "Frites maison"]'::jsonb, true, '[{"id": "pain", "label": "Pain", "required": true, "min": 1, "max": 1, "choices": [{"label": "Pain maison", "deltaCents": 0}, {"label": "Pain galette", "deltaCents": 0}]}, {"id": "menu", "label": "Formule", "required": true, "min": 1, "max": 1, "choices": [{"label": "Seul", "deltaCents": 0}, {"label": "En menu (+ frites & boisson)", "deltaCents": 150}]}]'::jsonb, '', 2
from public.commerces co join public.categories ca on ca.commerce_id=co.id and ca.slug='sandwichs'
where co.slug='food-716'
on conflict (commerce_id, slug) do update set categorie_id=excluded.categorie_id, nom=excluded.nom,
  prix_cents=excluded.prix_cents, description=excluded.description, image=excluded.image,
  ingredients=excluded.ingredients, sauce_obligatoire=excluded.sauce_obligatoire,
  groupes=excluded.groupes, badge=excluded.badge, position=excluded.position;

insert into public.articles (commerce_id, categorie_id, slug, nom, prix_cents, description, image, ingredients, sauce_obligatoire, groupes, badge, position)
select co.id, ca.id, 'cheese-naan', 'Cheese Naan', 300, 'Pain naan au fromage fondu (+2,00 € en supplément dans un sandwich)', '/assets/food716/items/cheese-naan.jpg', '["Fromage fondu"]'::jsonb, false, '[]'::jsonb, '', 3
from public.commerces co join public.categories ca on ca.commerce_id=co.id and ca.slug='sandwichs'
where co.slug='food-716'
on conflict (commerce_id, slug) do update set categorie_id=excluded.categorie_id, nom=excluded.nom,
  prix_cents=excluded.prix_cents, description=excluded.description, image=excluded.image,
  ingredients=excluded.ingredients, sauce_obligatoire=excluded.sauce_obligatoire,
  groupes=excluded.groupes, badge=excluded.badge, position=excluded.position;

insert into public.articles (commerce_id, categorie_id, slug, nom, prix_cents, description, image, ingredients, sauce_obligatoire, groupes, badge, position)
select co.id, ca.id, 'le-golden', 'Le Golden', 950, '', '/assets/food716/items/le-golden.jpg', '["Escalope de poulet", "Boursin", "Cheddar", "Salade", "Tomate", "Oignon", "Frites maison"]'::jsonb, true, '[{"id": "pain", "label": "Pain", "required": true, "min": 1, "max": 1, "choices": [{"label": "Pain maison", "deltaCents": 0}, {"label": "Pain galette", "deltaCents": 0}]}, {"id": "menu", "label": "Formule", "required": true, "min": 1, "max": 1, "choices": [{"label": "Seul", "deltaCents": 0}, {"label": "En menu (+ frites & boisson)", "deltaCents": 150}]}]'::jsonb, '', 4
from public.commerces co join public.categories ca on ca.commerce_id=co.id and ca.slug='sandwichs'
where co.slug='food-716'
on conflict (commerce_id, slug) do update set categorie_id=excluded.categorie_id, nom=excluded.nom,
  prix_cents=excluded.prix_cents, description=excluded.description, image=excluded.image,
  ingredients=excluded.ingredients, sauce_obligatoire=excluded.sauce_obligatoire,
  groupes=excluded.groupes, badge=excluded.badge, position=excluded.position;

insert into public.articles (commerce_id, categorie_id, slug, nom, prix_cents, description, image, ingredients, sauce_obligatoire, groupes, badge, position)
select co.id, ca.id, 'le-kebab', 'Le Kebab', 950, '', '/assets/food716/items/le-kebab.jpg', '["Viande kebab", "Poulet", "Salade", "Tomate", "Oignon", "Frites maison"]'::jsonb, true, '[{"id": "pain", "label": "Pain", "required": true, "min": 1, "max": 1, "choices": [{"label": "Pain maison", "deltaCents": 0}, {"label": "Pain galette", "deltaCents": 0}]}, {"id": "menu", "label": "Formule", "required": true, "min": 1, "max": 1, "choices": [{"label": "Seul", "deltaCents": 0}, {"label": "En menu (+ frites & boisson)", "deltaCents": 150}]}]'::jsonb, '', 5
from public.commerces co join public.categories ca on ca.commerce_id=co.id and ca.slug='sandwichs'
where co.slug='food-716'
on conflict (commerce_id, slug) do update set categorie_id=excluded.categorie_id, nom=excluded.nom,
  prix_cents=excluded.prix_cents, description=excluded.description, image=excluded.image,
  ingredients=excluded.ingredients, sauce_obligatoire=excluded.sauce_obligatoire,
  groupes=excluded.groupes, badge=excluded.badge, position=excluded.position;

insert into public.articles (commerce_id, categorie_id, slug, nom, prix_cents, description, image, ingredients, sauce_obligatoire, groupes, badge, position)
select co.id, ca.id, 'avalanche', 'Avalanche', 1050, '', '/assets/food716/items/avalanche.jpg', '["2 steaks frais", "Cordon bleu", "Cheddar", "Salade", "Tomate", "Oignon", "Frites maison"]'::jsonb, true, '[{"id": "pain", "label": "Pain", "required": true, "min": 1, "max": 1, "choices": [{"label": "Pain maison", "deltaCents": 0}, {"label": "Pain galette", "deltaCents": 0}]}, {"id": "menu", "label": "Formule", "required": true, "min": 1, "max": 1, "choices": [{"label": "Seul", "deltaCents": 0}, {"label": "En menu (+ frites & boisson)", "deltaCents": 150}]}]'::jsonb, '', 6
from public.commerces co join public.categories ca on ca.commerce_id=co.id and ca.slug='sandwichs'
where co.slug='food-716'
on conflict (commerce_id, slug) do update set categorie_id=excluded.categorie_id, nom=excluded.nom,
  prix_cents=excluded.prix_cents, description=excluded.description, image=excluded.image,
  ingredients=excluded.ingredients, sauce_obligatoire=excluded.sauce_obligatoire,
  groupes=excluded.groupes, badge=excluded.badge, position=excluded.position;

insert into public.articles (commerce_id, categorie_id, slug, nom, prix_cents, description, image, ingredients, sauce_obligatoire, groupes, badge, position)
select co.id, ca.id, 'le-bacon', 'Le Bacon', 950, '', '/assets/food716/items/le-bacon.jpg', '["2 steaks frais", "Bacon", "Cheddar", "Salade", "Tomate", "Oignon", "Frites maison"]'::jsonb, true, '[{"id": "pain", "label": "Pain", "required": true, "min": 1, "max": 1, "choices": [{"label": "Pain maison", "deltaCents": 0}, {"label": "Pain galette", "deltaCents": 0}]}, {"id": "menu", "label": "Formule", "required": true, "min": 1, "max": 1, "choices": [{"label": "Seul", "deltaCents": 0}, {"label": "En menu (+ frites & boisson)", "deltaCents": 150}]}]'::jsonb, '', 7
from public.commerces co join public.categories ca on ca.commerce_id=co.id and ca.slug='sandwichs'
where co.slug='food-716'
on conflict (commerce_id, slug) do update set categorie_id=excluded.categorie_id, nom=excluded.nom,
  prix_cents=excluded.prix_cents, description=excluded.description, image=excluded.image,
  ingredients=excluded.ingredients, sauce_obligatoire=excluded.sauce_obligatoire,
  groupes=excluded.groupes, badge=excluded.badge, position=excluded.position;

insert into public.articles (commerce_id, categorie_id, slug, nom, prix_cents, description, image, ingredients, sauce_obligatoire, groupes, badge, position)
select co.id, ca.id, 'merguez', 'Merguez', 1000, '', '/assets/food716/items/merguez.jpg', '["Merguez", "Salade", "Tomate", "Oignon", "Frites maison"]'::jsonb, true, '[{"id": "pain", "label": "Pain", "required": true, "min": 1, "max": 1, "choices": [{"label": "Pain maison", "deltaCents": 0}, {"label": "Pain galette", "deltaCents": 0}]}, {"id": "menu", "label": "Formule", "required": true, "min": 1, "max": 1, "choices": [{"label": "Seul", "deltaCents": 0}, {"label": "En menu (+ frites & boisson)", "deltaCents": 150}]}]'::jsonb, '', 8
from public.commerces co join public.categories ca on ca.commerce_id=co.id and ca.slug='sandwichs'
where co.slug='food-716'
on conflict (commerce_id, slug) do update set categorie_id=excluded.categorie_id, nom=excluded.nom,
  prix_cents=excluded.prix_cents, description=excluded.description, image=excluded.image,
  ingredients=excluded.ingredients, sauce_obligatoire=excluded.sauce_obligatoire,
  groupes=excluded.groupes, badge=excluded.badge, position=excluded.position;

insert into public.articles (commerce_id, categorie_id, slug, nom, prix_cents, description, image, ingredients, sauce_obligatoire, groupes, badge, position)
select co.id, ca.id, 'sandwich-716', 'Le 716', 1000, '', '/assets/food716/items/sandwich-716.jpg', '["2 steaks frais", "Cheddar", "Œuf", "Bacon de dinde", "Salade", "Tomate", "Oignon", "Frites maison"]'::jsonb, true, '[{"id": "pain", "label": "Pain", "required": true, "min": 1, "max": 1, "choices": [{"label": "Pain maison", "deltaCents": 0}, {"label": "Pain galette", "deltaCents": 0}]}, {"id": "menu", "label": "Formule", "required": true, "min": 1, "max": 1, "choices": [{"label": "Seul", "deltaCents": 0}, {"label": "En menu (+ frites & boisson)", "deltaCents": 150}]}]'::jsonb, 'Signature', 9
from public.commerces co join public.categories ca on ca.commerce_id=co.id and ca.slug='sandwichs'
where co.slug='food-716'
on conflict (commerce_id, slug) do update set categorie_id=excluded.categorie_id, nom=excluded.nom,
  prix_cents=excluded.prix_cents, description=excluded.description, image=excluded.image,
  ingredients=excluded.ingredients, sauce_obligatoire=excluded.sauce_obligatoire,
  groupes=excluded.groupes, badge=excluded.badge, position=excluded.position;

insert into public.articles (commerce_id, categorie_id, slug, nom, prix_cents, description, image, ingredients, sauce_obligatoire, groupes, badge, position)
select co.id, ca.id, 'baguette-farcie', 'Baguette Farcie', 1000, '', '/assets/food716/items/baguette-farcie.jpg', '["Salade", "Tomate", "Oignon", "Frites maison"]'::jsonb, true, '[{"id": "viandes-1", "label": "Viande au choix", "required": true, "min": 1, "max": 1, "choices": [{"label": "Kebab", "deltaCents": 0}, {"label": "Steak", "deltaCents": 0}, {"label": "Curry", "deltaCents": 0}, {"label": "Merguez", "deltaCents": 0}, {"label": "Tandoori", "deltaCents": 0}, {"label": "Escalope", "deltaCents": 0}, {"label": "Cordon bleu", "deltaCents": 0}]}, {"id": "menu", "label": "Formule", "required": true, "min": 1, "max": 1, "choices": [{"label": "Seul", "deltaCents": 0}, {"label": "En menu (+ frites & boisson)", "deltaCents": 150}]}]'::jsonb, '', 10
from public.commerces co join public.categories ca on ca.commerce_id=co.id and ca.slug='sandwichs'
where co.slug='food-716'
on conflict (commerce_id, slug) do update set categorie_id=excluded.categorie_id, nom=excluded.nom,
  prix_cents=excluded.prix_cents, description=excluded.description, image=excluded.image,
  ingredients=excluded.ingredients, sauce_obligatoire=excluded.sauce_obligatoire,
  groupes=excluded.groupes, badge=excluded.badge, position=excluded.position;

insert into public.articles (commerce_id, categorie_id, slug, nom, prix_cents, description, image, ingredients, sauce_obligatoire, groupes, badge, position)
select co.id, ca.id, 'makloub', 'Makloub', 1000, 'Spécialité tunisienne', '/assets/food716/items/makloub.jpg', '["Salade", "Tomate", "Oignon", "Frites maison"]'::jsonb, true, '[{"id": "viandes-1", "label": "Viande au choix", "required": true, "min": 1, "max": 1, "choices": [{"label": "Kebab", "deltaCents": 0}, {"label": "Steak", "deltaCents": 0}, {"label": "Curry", "deltaCents": 0}, {"label": "Merguez", "deltaCents": 0}, {"label": "Tandoori", "deltaCents": 0}, {"label": "Escalope", "deltaCents": 0}, {"label": "Cordon bleu", "deltaCents": 0}]}, {"id": "menu", "label": "Formule", "required": true, "min": 1, "max": 1, "choices": [{"label": "Seul", "deltaCents": 0}, {"label": "En menu (+ frites & boisson)", "deltaCents": 150}]}]'::jsonb, '', 11
from public.commerces co join public.categories ca on ca.commerce_id=co.id and ca.slug='sandwichs'
where co.slug='food-716'
on conflict (commerce_id, slug) do update set categorie_id=excluded.categorie_id, nom=excluded.nom,
  prix_cents=excluded.prix_cents, description=excluded.description, image=excluded.image,
  ingredients=excluded.ingredients, sauce_obligatoire=excluded.sauce_obligatoire,
  groupes=excluded.groupes, badge=excluded.badge, position=excluded.position;

insert into public.categories (commerce_id, slug, label, note, image, position)
select id, 'burgers', 'Burgers', 'Servis avec frites maison, salade, tomate, oignon. Menu +2,00 €.', '/assets/food716/burger.jpg', 1
from public.commerces where slug='food-716'
on conflict (commerce_id, slug) do update set label=excluded.label, note=excluded.note, image=excluded.image, position=excluded.position;

insert into public.articles (commerce_id, categorie_id, slug, nom, prix_cents, description, image, ingredients, sauce_obligatoire, groupes, badge, position)
select co.id, ca.id, 'the-smash', 'The Smash', 700, '', '/assets/food716/items/the-smash.jpg', '["2 steaks frais", "Cheddar", "Oignon rouge", "Salade", "Tomate", "Oignon", "Frites maison"]'::jsonb, true, '[{"id": "menu", "label": "Formule", "required": true, "min": 1, "max": 1, "choices": [{"label": "Seul", "deltaCents": 0}, {"label": "En menu (+ frites & boisson)", "deltaCents": 200}]}]'::jsonb, '', 0
from public.commerces co join public.categories ca on ca.commerce_id=co.id and ca.slug='burgers'
where co.slug='food-716'
on conflict (commerce_id, slug) do update set categorie_id=excluded.categorie_id, nom=excluded.nom,
  prix_cents=excluded.prix_cents, description=excluded.description, image=excluded.image,
  ingredients=excluded.ingredients, sauce_obligatoire=excluded.sauce_obligatoire,
  groupes=excluded.groupes, badge=excluded.badge, position=excluded.position;

insert into public.articles (commerce_id, categorie_id, slug, nom, prix_cents, description, image, ingredients, sauce_obligatoire, groupes, badge, position)
select co.id, ca.id, 'le-crispy', 'Le Crispy', 700, '', '/assets/food716/items/le-crispy.jpg', '["Poulet pané", "Cheddar", "Oignon rouge", "Salade", "Tomate", "Oignon", "Frites maison"]'::jsonb, true, '[{"id": "menu", "label": "Formule", "required": true, "min": 1, "max": 1, "choices": [{"label": "Seul", "deltaCents": 0}, {"label": "En menu (+ frites & boisson)", "deltaCents": 200}]}]'::jsonb, '', 1
from public.commerces co join public.categories ca on ca.commerce_id=co.id and ca.slug='burgers'
where co.slug='food-716'
on conflict (commerce_id, slug) do update set categorie_id=excluded.categorie_id, nom=excluded.nom,
  prix_cents=excluded.prix_cents, description=excluded.description, image=excluded.image,
  ingredients=excluded.ingredients, sauce_obligatoire=excluded.sauce_obligatoire,
  groupes=excluded.groupes, badge=excluded.badge, position=excluded.position;

insert into public.articles (commerce_id, categorie_id, slug, nom, prix_cents, description, image, ingredients, sauce_obligatoire, groupes, badge, position)
select co.id, ca.id, 'burger-716', 'Le 716', 950, '', '/assets/food716/items/burger-716.jpg', '["3 steaks frais 60 g", "Œuf", "Cheddar", "Salade", "Tomate", "Oignon", "Frites maison"]'::jsonb, true, '[{"id": "menu", "label": "Formule", "required": true, "min": 1, "max": 1, "choices": [{"label": "Seul", "deltaCents": 0}, {"label": "En menu (+ frites & boisson)", "deltaCents": 200}]}]'::jsonb, 'Signature', 2
from public.commerces co join public.categories ca on ca.commerce_id=co.id and ca.slug='burgers'
where co.slug='food-716'
on conflict (commerce_id, slug) do update set categorie_id=excluded.categorie_id, nom=excluded.nom,
  prix_cents=excluded.prix_cents, description=excluded.description, image=excluded.image,
  ingredients=excluded.ingredients, sauce_obligatoire=excluded.sauce_obligatoire,
  groupes=excluded.groupes, badge=excluded.badge, position=excluded.position;

insert into public.articles (commerce_id, categorie_id, slug, nom, prix_cents, description, image, ingredients, sauce_obligatoire, groupes, badge, position)
select co.id, ca.id, 'royal', 'Royal', 1050, '', '/assets/food716/items/royal.jpg', '["2 steaks frais 60 g", "Escalope panée", "Œuf", "Aubergines", "Cheddar", "Salade", "Tomate", "Oignon", "Frites maison"]'::jsonb, true, '[{"id": "menu", "label": "Formule", "required": true, "min": 1, "max": 1, "choices": [{"label": "Seul", "deltaCents": 0}, {"label": "En menu (+ frites & boisson)", "deltaCents": 200}]}]'::jsonb, '', 3
from public.commerces co join public.categories ca on ca.commerce_id=co.id and ca.slug='burgers'
where co.slug='food-716'
on conflict (commerce_id, slug) do update set categorie_id=excluded.categorie_id, nom=excluded.nom,
  prix_cents=excluded.prix_cents, description=excluded.description, image=excluded.image,
  ingredients=excluded.ingredients, sauce_obligatoire=excluded.sauce_obligatoire,
  groupes=excluded.groupes, badge=excluded.badge, position=excluded.position;

insert into public.articles (commerce_id, categorie_id, slug, nom, prix_cents, description, image, ingredients, sauce_obligatoire, groupes, badge, position)
select co.id, ca.id, 'burger-truc', 'Burger Truc', 950, '', '/assets/food716/items/burger-truc.jpg', '["2 steaks frais", "Œuf", "Galette", "Cheddar", "Salade", "Tomate", "Oignon", "Frites maison"]'::jsonb, true, '[{"id": "menu", "label": "Formule", "required": true, "min": 1, "max": 1, "choices": [{"label": "Seul", "deltaCents": 0}, {"label": "En menu (+ frites & boisson)", "deltaCents": 200}]}]'::jsonb, '', 4
from public.commerces co join public.categories ca on ca.commerce_id=co.id and ca.slug='burgers'
where co.slug='food-716'
on conflict (commerce_id, slug) do update set categorie_id=excluded.categorie_id, nom=excluded.nom,
  prix_cents=excluded.prix_cents, description=excluded.description, image=excluded.image,
  ingredients=excluded.ingredients, sauce_obligatoire=excluded.sauce_obligatoire,
  groupes=excluded.groupes, badge=excluded.badge, position=excluded.position;

insert into public.articles (commerce_id, categorie_id, slug, nom, prix_cents, description, image, ingredients, sauce_obligatoire, groupes, badge, position)
select co.id, ca.id, 'le-chevre', 'Le Chèvre', 900, '', '/assets/food716/items/le-chevre.jpg', '["2 steaks frais 60 g", "Fromage de chèvre", "Miel", "Cheddar", "Salade", "Tomate", "Oignon", "Frites maison"]'::jsonb, true, '[{"id": "menu", "label": "Formule", "required": true, "min": 1, "max": 1, "choices": [{"label": "Seul", "deltaCents": 0}, {"label": "En menu (+ frites & boisson)", "deltaCents": 200}]}]'::jsonb, '', 5
from public.commerces co join public.categories ca on ca.commerce_id=co.id and ca.slug='burgers'
where co.slug='food-716'
on conflict (commerce_id, slug) do update set categorie_id=excluded.categorie_id, nom=excluded.nom,
  prix_cents=excluded.prix_cents, description=excluded.description, image=excluded.image,
  ingredients=excluded.ingredients, sauce_obligatoire=excluded.sauce_obligatoire,
  groupes=excluded.groupes, badge=excluded.badge, position=excluded.position;

insert into public.articles (commerce_id, categorie_id, slug, nom, prix_cents, description, image, ingredients, sauce_obligatoire, groupes, badge, position)
select co.id, ca.id, 'big-mac', 'Big Mac', 890, '', '/assets/food716/items/big-mac.jpg', '["2 steaks frais", "Raclette", "Bacon", "Œuf", "Salade", "Tomate", "Oignon", "Frites maison"]'::jsonb, true, '[{"id": "menu", "label": "Formule", "required": true, "min": 1, "max": 1, "choices": [{"label": "Seul", "deltaCents": 0}, {"label": "En menu (+ frites & boisson)", "deltaCents": 200}]}]'::jsonb, '', 6
from public.commerces co join public.categories ca on ca.commerce_id=co.id and ca.slug='burgers'
where co.slug='food-716'
on conflict (commerce_id, slug) do update set categorie_id=excluded.categorie_id, nom=excluded.nom,
  prix_cents=excluded.prix_cents, description=excluded.description, image=excluded.image,
  ingredients=excluded.ingredients, sauce_obligatoire=excluded.sauce_obligatoire,
  groupes=excluded.groupes, badge=excluded.badge, position=excluded.position;

insert into public.articles (commerce_id, categorie_id, slug, nom, prix_cents, description, image, ingredients, sauce_obligatoire, groupes, badge, position)
select co.id, ca.id, 'buffalo', 'Buffalo', 1100, '', '/assets/food716/items/buffalo.jpg', '["3 steaks", "Oignons caramélisés", "Philadelphia", "Cheddar", "Œuf", "Salade", "Tomate", "Oignon", "Frites maison"]'::jsonb, true, '[{"id": "menu", "label": "Formule", "required": true, "min": 1, "max": 1, "choices": [{"label": "Seul", "deltaCents": 0}, {"label": "En menu (+ frites & boisson)", "deltaCents": 200}]}]'::jsonb, '', 7
from public.commerces co join public.categories ca on ca.commerce_id=co.id and ca.slug='burgers'
where co.slug='food-716'
on conflict (commerce_id, slug) do update set categorie_id=excluded.categorie_id, nom=excluded.nom,
  prix_cents=excluded.prix_cents, description=excluded.description, image=excluded.image,
  ingredients=excluded.ingredients, sauce_obligatoire=excluded.sauce_obligatoire,
  groupes=excluded.groupes, badge=excluded.badge, position=excluded.position;

insert into public.categories (commerce_id, slug, label, note, image, position)
select id, 'paninis', 'Paninis', 'Seul 7,00 €, en menu 9,50 €. Viande au choix.', '/assets/food716/panini.jpg', 2
from public.commerces where slug='food-716'
on conflict (commerce_id, slug) do update set label=excluded.label, note=excluded.note, image=excluded.image, position=excluded.position;

insert into public.articles (commerce_id, categorie_id, slug, nom, prix_cents, description, image, ingredients, sauce_obligatoire, groupes, badge, position)
select co.id, ca.id, 'panini-kebab', 'Panini Kebab', 700, '', '/assets/food716/items/panini-kebab.jpg', '["Kebab", "Fromage"]'::jsonb, true, '[{"id": "menu", "label": "Formule", "required": true, "min": 1, "max": 1, "choices": [{"label": "Seul", "deltaCents": 0}, {"label": "En menu (+ frites & boisson)", "deltaCents": 250}]}]'::jsonb, '', 0
from public.commerces co join public.categories ca on ca.commerce_id=co.id and ca.slug='paninis'
where co.slug='food-716'
on conflict (commerce_id, slug) do update set categorie_id=excluded.categorie_id, nom=excluded.nom,
  prix_cents=excluded.prix_cents, description=excluded.description, image=excluded.image,
  ingredients=excluded.ingredients, sauce_obligatoire=excluded.sauce_obligatoire,
  groupes=excluded.groupes, badge=excluded.badge, position=excluded.position;

insert into public.articles (commerce_id, categorie_id, slug, nom, prix_cents, description, image, ingredients, sauce_obligatoire, groupes, badge, position)
select co.id, ca.id, 'panini-jambon', 'Panini Jambon', 700, '', '/assets/food716/items/panini-jambon.jpg', '["Jambon", "Fromage"]'::jsonb, true, '[{"id": "menu", "label": "Formule", "required": true, "min": 1, "max": 1, "choices": [{"label": "Seul", "deltaCents": 0}, {"label": "En menu (+ frites & boisson)", "deltaCents": 250}]}]'::jsonb, '', 1
from public.commerces co join public.categories ca on ca.commerce_id=co.id and ca.slug='paninis'
where co.slug='food-716'
on conflict (commerce_id, slug) do update set categorie_id=excluded.categorie_id, nom=excluded.nom,
  prix_cents=excluded.prix_cents, description=excluded.description, image=excluded.image,
  ingredients=excluded.ingredients, sauce_obligatoire=excluded.sauce_obligatoire,
  groupes=excluded.groupes, badge=excluded.badge, position=excluded.position;

insert into public.articles (commerce_id, categorie_id, slug, nom, prix_cents, description, image, ingredients, sauce_obligatoire, groupes, badge, position)
select co.id, ca.id, 'panini-poulet', 'Panini Poulet', 700, '', '/assets/food716/items/panini-poulet.jpg', '["Poulet", "Fromage"]'::jsonb, true, '[{"id": "menu", "label": "Formule", "required": true, "min": 1, "max": 1, "choices": [{"label": "Seul", "deltaCents": 0}, {"label": "En menu (+ frites & boisson)", "deltaCents": 250}]}]'::jsonb, '', 2
from public.commerces co join public.categories ca on ca.commerce_id=co.id and ca.slug='paninis'
where co.slug='food-716'
on conflict (commerce_id, slug) do update set categorie_id=excluded.categorie_id, nom=excluded.nom,
  prix_cents=excluded.prix_cents, description=excluded.description, image=excluded.image,
  ingredients=excluded.ingredients, sauce_obligatoire=excluded.sauce_obligatoire,
  groupes=excluded.groupes, badge=excluded.badge, position=excluded.position;

insert into public.articles (commerce_id, categorie_id, slug, nom, prix_cents, description, image, ingredients, sauce_obligatoire, groupes, badge, position)
select co.id, ca.id, 'panini-viande-hach-e', 'Panini Viande hachée', 700, '', '/assets/food716/items/panini-viande-hach-e.jpg', '["Viande hachée", "Fromage"]'::jsonb, true, '[{"id": "menu", "label": "Formule", "required": true, "min": 1, "max": 1, "choices": [{"label": "Seul", "deltaCents": 0}, {"label": "En menu (+ frites & boisson)", "deltaCents": 250}]}]'::jsonb, '', 3
from public.commerces co join public.categories ca on ca.commerce_id=co.id and ca.slug='paninis'
where co.slug='food-716'
on conflict (commerce_id, slug) do update set categorie_id=excluded.categorie_id, nom=excluded.nom,
  prix_cents=excluded.prix_cents, description=excluded.description, image=excluded.image,
  ingredients=excluded.ingredients, sauce_obligatoire=excluded.sauce_obligatoire,
  groupes=excluded.groupes, badge=excluded.badge, position=excluded.position;

insert into public.articles (commerce_id, categorie_id, slug, nom, prix_cents, description, image, ingredients, sauce_obligatoire, groupes, badge, position)
select co.id, ca.id, 'panini-4-fromages', 'Panini 4 fromages', 700, '', '/assets/food716/items/panini-4-fromages.jpg', '["4 fromages", "Fromage"]'::jsonb, true, '[{"id": "menu", "label": "Formule", "required": true, "min": 1, "max": 1, "choices": [{"label": "Seul", "deltaCents": 0}, {"label": "En menu (+ frites & boisson)", "deltaCents": 250}]}]'::jsonb, '', 4
from public.commerces co join public.categories ca on ca.commerce_id=co.id and ca.slug='paninis'
where co.slug='food-716'
on conflict (commerce_id, slug) do update set categorie_id=excluded.categorie_id, nom=excluded.nom,
  prix_cents=excluded.prix_cents, description=excluded.description, image=excluded.image,
  ingredients=excluded.ingredients, sauce_obligatoire=excluded.sauce_obligatoire,
  groupes=excluded.groupes, badge=excluded.badge, position=excluded.position;

insert into public.articles (commerce_id, categorie_id, slug, nom, prix_cents, description, image, ingredients, sauce_obligatoire, groupes, badge, position)
select co.id, ca.id, 'panini-merguez', 'Panini Merguez', 700, '', '/assets/food716/items/panini-merguez.jpg', '["Merguez", "Fromage"]'::jsonb, true, '[{"id": "menu", "label": "Formule", "required": true, "min": 1, "max": 1, "choices": [{"label": "Seul", "deltaCents": 0}, {"label": "En menu (+ frites & boisson)", "deltaCents": 250}]}]'::jsonb, '', 5
from public.commerces co join public.categories ca on ca.commerce_id=co.id and ca.slug='paninis'
where co.slug='food-716'
on conflict (commerce_id, slug) do update set categorie_id=excluded.categorie_id, nom=excluded.nom,
  prix_cents=excluded.prix_cents, description=excluded.description, image=excluded.image,
  ingredients=excluded.ingredients, sauce_obligatoire=excluded.sauce_obligatoire,
  groupes=excluded.groupes, badge=excluded.badge, position=excluded.position;

insert into public.categories (commerce_id, slug, label, note, image, position)
select id, 'tacos', 'Tacos & Bowls', 'Sauce fromagère maison. Viande au choix : kebab, steak, cordon bleu, tenders, chicken, tandoori, escalope, merguez, nuggets.', '/assets/food716/tacos.jpg', 3
from public.commerces where slug='food-716'
on conflict (commerce_id, slug) do update set label=excluded.label, note=excluded.note, image=excluded.image, position=excluded.position;

insert into public.articles (commerce_id, categorie_id, slug, nom, prix_cents, description, image, ingredients, sauce_obligatoire, groupes, badge, position)
select co.id, ca.id, 'tacos-1', 'Tacos / Bowl 1 viande', 900, 'Sauce fromagère maison, frites, viande au choix', '/assets/food716/items/tacos-1.jpg', '["Sauce fromagère maison", "Frites"]'::jsonb, true, '[{"id": "viandes-1", "label": "Votre viande", "required": true, "min": 1, "max": 1, "choices": [{"label": "Kebab", "deltaCents": 0}, {"label": "Steak", "deltaCents": 0}, {"label": "Cordon bleu", "deltaCents": 0}, {"label": "Tenders", "deltaCents": 0}, {"label": "Chicken", "deltaCents": 0}, {"label": "Tandoori", "deltaCents": 0}, {"label": "Escalope", "deltaCents": 0}, {"label": "Merguez", "deltaCents": 0}, {"label": "Nuggets", "deltaCents": 0}]}]'::jsonb, '', 0
from public.commerces co join public.categories ca on ca.commerce_id=co.id and ca.slug='tacos'
where co.slug='food-716'
on conflict (commerce_id, slug) do update set categorie_id=excluded.categorie_id, nom=excluded.nom,
  prix_cents=excluded.prix_cents, description=excluded.description, image=excluded.image,
  ingredients=excluded.ingredients, sauce_obligatoire=excluded.sauce_obligatoire,
  groupes=excluded.groupes, badge=excluded.badge, position=excluded.position;

insert into public.articles (commerce_id, categorie_id, slug, nom, prix_cents, description, image, ingredients, sauce_obligatoire, groupes, badge, position)
select co.id, ca.id, 'tacos-2', 'Tacos / Bowl 2 viandes', 1000, 'Sauce fromagère maison, frites, viande au choix', '/assets/food716/items/tacos-2.jpg', '["Sauce fromagère maison", "Frites"]'::jsonb, true, '[{"id": "viandes-2", "label": "Vos 2 viandes", "required": true, "min": 2, "max": 2, "choices": [{"label": "Kebab", "deltaCents": 0}, {"label": "Steak", "deltaCents": 0}, {"label": "Cordon bleu", "deltaCents": 0}, {"label": "Tenders", "deltaCents": 0}, {"label": "Chicken", "deltaCents": 0}, {"label": "Tandoori", "deltaCents": 0}, {"label": "Escalope", "deltaCents": 0}, {"label": "Merguez", "deltaCents": 0}, {"label": "Nuggets", "deltaCents": 0}]}]'::jsonb, '', 1
from public.commerces co join public.categories ca on ca.commerce_id=co.id and ca.slug='tacos'
where co.slug='food-716'
on conflict (commerce_id, slug) do update set categorie_id=excluded.categorie_id, nom=excluded.nom,
  prix_cents=excluded.prix_cents, description=excluded.description, image=excluded.image,
  ingredients=excluded.ingredients, sauce_obligatoire=excluded.sauce_obligatoire,
  groupes=excluded.groupes, badge=excluded.badge, position=excluded.position;

insert into public.articles (commerce_id, categorie_id, slug, nom, prix_cents, description, image, ingredients, sauce_obligatoire, groupes, badge, position)
select co.id, ca.id, 'tacos-3', 'Tacos / Bowl 3 viandes', 1100, 'Sauce fromagère maison, frites, viande au choix', '/assets/food716/items/tacos-3.jpg', '["Sauce fromagère maison", "Frites"]'::jsonb, true, '[{"id": "viandes-3", "label": "Vos 3 viandes", "required": true, "min": 3, "max": 3, "choices": [{"label": "Kebab", "deltaCents": 0}, {"label": "Steak", "deltaCents": 0}, {"label": "Cordon bleu", "deltaCents": 0}, {"label": "Tenders", "deltaCents": 0}, {"label": "Chicken", "deltaCents": 0}, {"label": "Tandoori", "deltaCents": 0}, {"label": "Escalope", "deltaCents": 0}, {"label": "Merguez", "deltaCents": 0}, {"label": "Nuggets", "deltaCents": 0}]}]'::jsonb, '', 2
from public.commerces co join public.categories ca on ca.commerce_id=co.id and ca.slug='tacos'
where co.slug='food-716'
on conflict (commerce_id, slug) do update set categorie_id=excluded.categorie_id, nom=excluded.nom,
  prix_cents=excluded.prix_cents, description=excluded.description, image=excluded.image,
  ingredients=excluded.ingredients, sauce_obligatoire=excluded.sauce_obligatoire,
  groupes=excluded.groupes, badge=excluded.badge, position=excluded.position;

insert into public.articles (commerce_id, categorie_id, slug, nom, prix_cents, description, image, ingredients, sauce_obligatoire, groupes, badge, position)
select co.id, ca.id, 'tacos-tunisien-1', 'Tacos Tunisien 1 viande', 900, 'Base salade mechouia, viande au choix', '/assets/food716/items/tacos-tunisien-1.jpg', '["Salade mechouia", "Frites"]'::jsonb, true, '[{"id": "viandes-1", "label": "Votre viande", "required": true, "min": 1, "max": 1, "choices": [{"label": "Kebab", "deltaCents": 0}, {"label": "Steak", "deltaCents": 0}, {"label": "Cordon bleu", "deltaCents": 0}, {"label": "Tenders", "deltaCents": 0}, {"label": "Chicken", "deltaCents": 0}, {"label": "Tandoori", "deltaCents": 0}, {"label": "Escalope", "deltaCents": 0}, {"label": "Merguez", "deltaCents": 0}, {"label": "Nuggets", "deltaCents": 0}]}]'::jsonb, '', 3
from public.commerces co join public.categories ca on ca.commerce_id=co.id and ca.slug='tacos'
where co.slug='food-716'
on conflict (commerce_id, slug) do update set categorie_id=excluded.categorie_id, nom=excluded.nom,
  prix_cents=excluded.prix_cents, description=excluded.description, image=excluded.image,
  ingredients=excluded.ingredients, sauce_obligatoire=excluded.sauce_obligatoire,
  groupes=excluded.groupes, badge=excluded.badge, position=excluded.position;

insert into public.articles (commerce_id, categorie_id, slug, nom, prix_cents, description, image, ingredients, sauce_obligatoire, groupes, badge, position)
select co.id, ca.id, 'tacos-tunisien-2', 'Tacos Tunisien 2 viandes', 1000, 'Base salade mechouia, viande au choix', '/assets/food716/items/tacos-tunisien-2.jpg', '["Salade mechouia", "Frites"]'::jsonb, true, '[{"id": "viandes-2", "label": "Vos 2 viandes", "required": true, "min": 2, "max": 2, "choices": [{"label": "Kebab", "deltaCents": 0}, {"label": "Steak", "deltaCents": 0}, {"label": "Cordon bleu", "deltaCents": 0}, {"label": "Tenders", "deltaCents": 0}, {"label": "Chicken", "deltaCents": 0}, {"label": "Tandoori", "deltaCents": 0}, {"label": "Escalope", "deltaCents": 0}, {"label": "Merguez", "deltaCents": 0}, {"label": "Nuggets", "deltaCents": 0}]}]'::jsonb, '', 4
from public.commerces co join public.categories ca on ca.commerce_id=co.id and ca.slug='tacos'
where co.slug='food-716'
on conflict (commerce_id, slug) do update set categorie_id=excluded.categorie_id, nom=excluded.nom,
  prix_cents=excluded.prix_cents, description=excluded.description, image=excluded.image,
  ingredients=excluded.ingredients, sauce_obligatoire=excluded.sauce_obligatoire,
  groupes=excluded.groupes, badge=excluded.badge, position=excluded.position;

insert into public.articles (commerce_id, categorie_id, slug, nom, prix_cents, description, image, ingredients, sauce_obligatoire, groupes, badge, position)
select co.id, ca.id, 'tacos-tunisien-3', 'Tacos Tunisien 3 viandes', 1100, 'Base salade mechouia, viande au choix', '/assets/food716/items/tacos-tunisien-3.jpg', '["Salade mechouia", "Frites"]'::jsonb, true, '[{"id": "viandes-3", "label": "Vos 3 viandes", "required": true, "min": 3, "max": 3, "choices": [{"label": "Kebab", "deltaCents": 0}, {"label": "Steak", "deltaCents": 0}, {"label": "Cordon bleu", "deltaCents": 0}, {"label": "Tenders", "deltaCents": 0}, {"label": "Chicken", "deltaCents": 0}, {"label": "Tandoori", "deltaCents": 0}, {"label": "Escalope", "deltaCents": 0}, {"label": "Merguez", "deltaCents": 0}, {"label": "Nuggets", "deltaCents": 0}]}]'::jsonb, '', 5
from public.commerces co join public.categories ca on ca.commerce_id=co.id and ca.slug='tacos'
where co.slug='food-716'
on conflict (commerce_id, slug) do update set categorie_id=excluded.categorie_id, nom=excluded.nom,
  prix_cents=excluded.prix_cents, description=excluded.description, image=excluded.image,
  ingredients=excluded.ingredients, sauce_obligatoire=excluded.sauce_obligatoire,
  groupes=excluded.groupes, badge=excluded.badge, position=excluded.position;

insert into public.categories (commerce_id, slug, label, note, image, position)
select id, 'pizzas', 'Pizzas', 'Senior 31 cm 9,90 € · Mega 40 cm 14,90 €. Retirez les ingrédients que vous ne voulez pas.', '/assets/food716/pizza.jpg', 4
from public.commerces where slug='food-716'
on conflict (commerce_id, slug) do update set label=excluded.label, note=excluded.note, image=excluded.image, position=excluded.position;

insert into public.articles (commerce_id, categorie_id, slug, nom, prix_cents, description, image, ingredients, sauce_obligatoire, groupes, badge, position)
select co.id, ca.id, 'pizza-margherita', 'Margherita', 990, 'Base sauce tomate', '/assets/food716/items/pizza-margherita.jpg', '["Fromage", "Mozzarella"]'::jsonb, false, '[{"id": "taille", "label": "Taille", "required": true, "min": 1, "max": 1, "choices": [{"label": "Senior 31 cm", "deltaCents": 0}, {"label": "Mega 40 cm", "deltaCents": 500}]}]'::jsonb, '', 0
from public.commerces co join public.categories ca on ca.commerce_id=co.id and ca.slug='pizzas'
where co.slug='food-716'
on conflict (commerce_id, slug) do update set categorie_id=excluded.categorie_id, nom=excluded.nom,
  prix_cents=excluded.prix_cents, description=excluded.description, image=excluded.image,
  ingredients=excluded.ingredients, sauce_obligatoire=excluded.sauce_obligatoire,
  groupes=excluded.groupes, badge=excluded.badge, position=excluded.position;

insert into public.articles (commerce_id, categorie_id, slug, nom, prix_cents, description, image, ingredients, sauce_obligatoire, groupes, badge, position)
select co.id, ca.id, 'pizza-reine', 'Reine', 990, 'Base sauce tomate', '/assets/food716/items/pizza-reine.jpg', '["Fromage", "Mozzarella", "Champignons", "Jambon", "Olives"]'::jsonb, false, '[{"id": "taille", "label": "Taille", "required": true, "min": 1, "max": 1, "choices": [{"label": "Senior 31 cm", "deltaCents": 0}, {"label": "Mega 40 cm", "deltaCents": 500}]}]'::jsonb, '', 1
from public.commerces co join public.categories ca on ca.commerce_id=co.id and ca.slug='pizzas'
where co.slug='food-716'
on conflict (commerce_id, slug) do update set categorie_id=excluded.categorie_id, nom=excluded.nom,
  prix_cents=excluded.prix_cents, description=excluded.description, image=excluded.image,
  ingredients=excluded.ingredients, sauce_obligatoire=excluded.sauce_obligatoire,
  groupes=excluded.groupes, badge=excluded.badge, position=excluded.position;

insert into public.articles (commerce_id, categorie_id, slug, nom, prix_cents, description, image, ingredients, sauce_obligatoire, groupes, badge, position)
select co.id, ca.id, 'pizza-neptune', 'Neptune', 990, 'Base sauce tomate', '/assets/food716/items/pizza-neptune.jpg', '["Fromage", "Mozzarella", "Thon", "Olives", "Champignons", "Oignons rouges"]'::jsonb, false, '[{"id": "taille", "label": "Taille", "required": true, "min": 1, "max": 1, "choices": [{"label": "Senior 31 cm", "deltaCents": 0}, {"label": "Mega 40 cm", "deltaCents": 500}]}]'::jsonb, '', 2
from public.commerces co join public.categories ca on ca.commerce_id=co.id and ca.slug='pizzas'
where co.slug='food-716'
on conflict (commerce_id, slug) do update set categorie_id=excluded.categorie_id, nom=excluded.nom,
  prix_cents=excluded.prix_cents, description=excluded.description, image=excluded.image,
  ingredients=excluded.ingredients, sauce_obligatoire=excluded.sauce_obligatoire,
  groupes=excluded.groupes, badge=excluded.badge, position=excluded.position;

insert into public.articles (commerce_id, categorie_id, slug, nom, prix_cents, description, image, ingredients, sauce_obligatoire, groupes, badge, position)
select co.id, ca.id, 'pizza-campione', 'Campione', 990, 'Base sauce tomate', '/assets/food716/items/pizza-campione.jpg', '["Fromage", "Mozzarella", "Viande hachée", "Champignons", "Œuf"]'::jsonb, false, '[{"id": "taille", "label": "Taille", "required": true, "min": 1, "max": 1, "choices": [{"label": "Senior 31 cm", "deltaCents": 0}, {"label": "Mega 40 cm", "deltaCents": 500}]}]'::jsonb, '', 3
from public.commerces co join public.categories ca on ca.commerce_id=co.id and ca.slug='pizzas'
where co.slug='food-716'
on conflict (commerce_id, slug) do update set categorie_id=excluded.categorie_id, nom=excluded.nom,
  prix_cents=excluded.prix_cents, description=excluded.description, image=excluded.image,
  ingredients=excluded.ingredients, sauce_obligatoire=excluded.sauce_obligatoire,
  groupes=excluded.groupes, badge=excluded.badge, position=excluded.position;

insert into public.articles (commerce_id, categorie_id, slug, nom, prix_cents, description, image, ingredients, sauce_obligatoire, groupes, badge, position)
select co.id, ca.id, 'pizza-vegetarienne', 'Végétarienne', 990, 'Base sauce tomate', '/assets/food716/items/pizza-vegetarienne.jpg', '["Mozzarella", "Champignons", "Oignons", "Tomates fraîches", "Poivrons", "Olives"]'::jsonb, false, '[{"id": "taille", "label": "Taille", "required": true, "min": 1, "max": 1, "choices": [{"label": "Senior 31 cm", "deltaCents": 0}, {"label": "Mega 40 cm", "deltaCents": 500}]}]'::jsonb, '', 4
from public.commerces co join public.categories ca on ca.commerce_id=co.id and ca.slug='pizzas'
where co.slug='food-716'
on conflict (commerce_id, slug) do update set categorie_id=excluded.categorie_id, nom=excluded.nom,
  prix_cents=excluded.prix_cents, description=excluded.description, image=excluded.image,
  ingredients=excluded.ingredients, sauce_obligatoire=excluded.sauce_obligatoire,
  groupes=excluded.groupes, badge=excluded.badge, position=excluded.position;

insert into public.articles (commerce_id, categorie_id, slug, nom, prix_cents, description, image, ingredients, sauce_obligatoire, groupes, badge, position)
select co.id, ca.id, 'pizza-orientale', 'Orientale', 990, 'Base sauce tomate', '/assets/food716/items/pizza-orientale.jpg', '["Fromage", "Mozzarella", "Merguez", "Œuf", "Poivrons"]'::jsonb, false, '[{"id": "taille", "label": "Taille", "required": true, "min": 1, "max": 1, "choices": [{"label": "Senior 31 cm", "deltaCents": 0}, {"label": "Mega 40 cm", "deltaCents": 500}]}]'::jsonb, '', 5
from public.commerces co join public.categories ca on ca.commerce_id=co.id and ca.slug='pizzas'
where co.slug='food-716'
on conflict (commerce_id, slug) do update set categorie_id=excluded.categorie_id, nom=excluded.nom,
  prix_cents=excluded.prix_cents, description=excluded.description, image=excluded.image,
  ingredients=excluded.ingredients, sauce_obligatoire=excluded.sauce_obligatoire,
  groupes=excluded.groupes, badge=excluded.badge, position=excluded.position;

insert into public.articles (commerce_id, categorie_id, slug, nom, prix_cents, description, image, ingredients, sauce_obligatoire, groupes, badge, position)
select co.id, ca.id, 'pizza-kebab', 'Kebab', 990, 'Base sauce tomate', '/assets/food716/items/pizza-kebab.jpg', '["Fromage", "Mozzarella", "Crème fraîche", "Viande kebab"]'::jsonb, false, '[{"id": "taille", "label": "Taille", "required": true, "min": 1, "max": 1, "choices": [{"label": "Senior 31 cm", "deltaCents": 0}, {"label": "Mega 40 cm", "deltaCents": 500}]}]'::jsonb, '', 6
from public.commerces co join public.categories ca on ca.commerce_id=co.id and ca.slug='pizzas'
where co.slug='food-716'
on conflict (commerce_id, slug) do update set categorie_id=excluded.categorie_id, nom=excluded.nom,
  prix_cents=excluded.prix_cents, description=excluded.description, image=excluded.image,
  ingredients=excluded.ingredients, sauce_obligatoire=excluded.sauce_obligatoire,
  groupes=excluded.groupes, badge=excluded.badge, position=excluded.position;

insert into public.articles (commerce_id, categorie_id, slug, nom, prix_cents, description, image, ingredients, sauce_obligatoire, groupes, badge, position)
select co.id, ca.id, 'pizza-extravagante', 'Extravagante', 990, 'Base sauce tomate', '/assets/food716/items/pizza-extravagante.jpg', '["Jambon", "Merguez", "Viande hachée"]'::jsonb, false, '[{"id": "taille", "label": "Taille", "required": true, "min": 1, "max": 1, "choices": [{"label": "Senior 31 cm", "deltaCents": 0}, {"label": "Mega 40 cm", "deltaCents": 500}]}]'::jsonb, '', 7
from public.commerces co join public.categories ca on ca.commerce_id=co.id and ca.slug='pizzas'
where co.slug='food-716'
on conflict (commerce_id, slug) do update set categorie_id=excluded.categorie_id, nom=excluded.nom,
  prix_cents=excluded.prix_cents, description=excluded.description, image=excluded.image,
  ingredients=excluded.ingredients, sauce_obligatoire=excluded.sauce_obligatoire,
  groupes=excluded.groupes, badge=excluded.badge, position=excluded.position;

insert into public.articles (commerce_id, categorie_id, slug, nom, prix_cents, description, image, ingredients, sauce_obligatoire, groupes, badge, position)
select co.id, ca.id, 'pizza-braise', 'La Braise', 990, 'Base sauce tomate', '/assets/food716/items/pizza-braise.jpg', '["Poulet", "Oignons", "Poivrons"]'::jsonb, false, '[{"id": "taille", "label": "Taille", "required": true, "min": 1, "max": 1, "choices": [{"label": "Senior 31 cm", "deltaCents": 0}, {"label": "Mega 40 cm", "deltaCents": 500}]}]'::jsonb, '', 8
from public.commerces co join public.categories ca on ca.commerce_id=co.id and ca.slug='pizzas'
where co.slug='food-716'
on conflict (commerce_id, slug) do update set categorie_id=excluded.categorie_id, nom=excluded.nom,
  prix_cents=excluded.prix_cents, description=excluded.description, image=excluded.image,
  ingredients=excluded.ingredients, sauce_obligatoire=excluded.sauce_obligatoire,
  groupes=excluded.groupes, badge=excluded.badge, position=excluded.position;

insert into public.articles (commerce_id, categorie_id, slug, nom, prix_cents, description, image, ingredients, sauce_obligatoire, groupes, badge, position)
select co.id, ca.id, 'pizza-raclette', 'Raclette', 990, 'Base crème fraîche', '/assets/food716/items/pizza-raclette.jpg', '["Fromage raclette", "Poulet", "Pomme de terre"]'::jsonb, false, '[{"id": "taille", "label": "Taille", "required": true, "min": 1, "max": 1, "choices": [{"label": "Senior 31 cm", "deltaCents": 0}, {"label": "Mega 40 cm", "deltaCents": 500}]}]'::jsonb, '', 9
from public.commerces co join public.categories ca on ca.commerce_id=co.id and ca.slug='pizzas'
where co.slug='food-716'
on conflict (commerce_id, slug) do update set categorie_id=excluded.categorie_id, nom=excluded.nom,
  prix_cents=excluded.prix_cents, description=excluded.description, image=excluded.image,
  ingredients=excluded.ingredients, sauce_obligatoire=excluded.sauce_obligatoire,
  groupes=excluded.groupes, badge=excluded.badge, position=excluded.position;

insert into public.articles (commerce_id, categorie_id, slug, nom, prix_cents, description, image, ingredients, sauce_obligatoire, groupes, badge, position)
select co.id, ca.id, 'pizza-norvegienne', 'Norvégienne', 990, 'Base crème fraîche', '/assets/food716/items/pizza-norvegienne.jpg', '["Fromage", "Mozzarella", "Saumon fumé", "Citron"]'::jsonb, false, '[{"id": "taille", "label": "Taille", "required": true, "min": 1, "max": 1, "choices": [{"label": "Senior 31 cm", "deltaCents": 0}, {"label": "Mega 40 cm", "deltaCents": 500}]}]'::jsonb, '', 10
from public.commerces co join public.categories ca on ca.commerce_id=co.id and ca.slug='pizzas'
where co.slug='food-716'
on conflict (commerce_id, slug) do update set categorie_id=excluded.categorie_id, nom=excluded.nom,
  prix_cents=excluded.prix_cents, description=excluded.description, image=excluded.image,
  ingredients=excluded.ingredients, sauce_obligatoire=excluded.sauce_obligatoire,
  groupes=excluded.groupes, badge=excluded.badge, position=excluded.position;

insert into public.articles (commerce_id, categorie_id, slug, nom, prix_cents, description, image, ingredients, sauce_obligatoire, groupes, badge, position)
select co.id, ca.id, 'pizza-chevre-miel', 'Chèvre Miel', 990, 'Base crème fraîche', '/assets/food716/items/pizza-chevre-miel.jpg', '["Fromage", "Mozzarella", "Chèvre", "Miel"]'::jsonb, false, '[{"id": "taille", "label": "Taille", "required": true, "min": 1, "max": 1, "choices": [{"label": "Senior 31 cm", "deltaCents": 0}, {"label": "Mega 40 cm", "deltaCents": 500}]}]'::jsonb, '', 11
from public.commerces co join public.categories ca on ca.commerce_id=co.id and ca.slug='pizzas'
where co.slug='food-716'
on conflict (commerce_id, slug) do update set categorie_id=excluded.categorie_id, nom=excluded.nom,
  prix_cents=excluded.prix_cents, description=excluded.description, image=excluded.image,
  ingredients=excluded.ingredients, sauce_obligatoire=excluded.sauce_obligatoire,
  groupes=excluded.groupes, badge=excluded.badge, position=excluded.position;

insert into public.articles (commerce_id, categorie_id, slug, nom, prix_cents, description, image, ingredients, sauce_obligatoire, groupes, badge, position)
select co.id, ca.id, 'pizza-tartiflette', 'Tartiflette', 990, 'Base crème fraîche', '/assets/food716/items/pizza-tartiflette.jpg', '["Fromage", "Mozzarella", "Lardons", "Pomme de terre", "Oignons rouges"]'::jsonb, false, '[{"id": "taille", "label": "Taille", "required": true, "min": 1, "max": 1, "choices": [{"label": "Senior 31 cm", "deltaCents": 0}, {"label": "Mega 40 cm", "deltaCents": 500}]}]'::jsonb, '', 12
from public.commerces co join public.categories ca on ca.commerce_id=co.id and ca.slug='pizzas'
where co.slug='food-716'
on conflict (commerce_id, slug) do update set categorie_id=excluded.categorie_id, nom=excluded.nom,
  prix_cents=excluded.prix_cents, description=excluded.description, image=excluded.image,
  ingredients=excluded.ingredients, sauce_obligatoire=excluded.sauce_obligatoire,
  groupes=excluded.groupes, badge=excluded.badge, position=excluded.position;

insert into public.articles (commerce_id, categorie_id, slug, nom, prix_cents, description, image, ingredients, sauce_obligatoire, groupes, badge, position)
select co.id, ca.id, 'pizza-boisse', 'Boisse', 990, 'Base crème fraîche', '/assets/food716/items/pizza-boisse.jpg', '["Fromage", "Mozzarella", "Poulet", "Pomme de terre", "Sauce gruyère"]'::jsonb, false, '[{"id": "taille", "label": "Taille", "required": true, "min": 1, "max": 1, "choices": [{"label": "Senior 31 cm", "deltaCents": 0}, {"label": "Mega 40 cm", "deltaCents": 500}]}]'::jsonb, '', 13
from public.commerces co join public.categories ca on ca.commerce_id=co.id and ca.slug='pizzas'
where co.slug='food-716'
on conflict (commerce_id, slug) do update set categorie_id=excluded.categorie_id, nom=excluded.nom,
  prix_cents=excluded.prix_cents, description=excluded.description, image=excluded.image,
  ingredients=excluded.ingredients, sauce_obligatoire=excluded.sauce_obligatoire,
  groupes=excluded.groupes, badge=excluded.badge, position=excluded.position;

insert into public.articles (commerce_id, categorie_id, slug, nom, prix_cents, description, image, ingredients, sauce_obligatoire, groupes, badge, position)
select co.id, ca.id, 'pizza-chicago', 'Chicago', 990, 'Base crème fraîche', '/assets/food716/items/pizza-chicago.jpg', '["Fromage", "Mozzarella", "Viande hachée", "Œuf", "Cheddar", "Bacon"]'::jsonb, false, '[{"id": "taille", "label": "Taille", "required": true, "min": 1, "max": 1, "choices": [{"label": "Senior 31 cm", "deltaCents": 0}, {"label": "Mega 40 cm", "deltaCents": 500}]}]'::jsonb, '', 14
from public.commerces co join public.categories ca on ca.commerce_id=co.id and ca.slug='pizzas'
where co.slug='food-716'
on conflict (commerce_id, slug) do update set categorie_id=excluded.categorie_id, nom=excluded.nom,
  prix_cents=excluded.prix_cents, description=excluded.description, image=excluded.image,
  ingredients=excluded.ingredients, sauce_obligatoire=excluded.sauce_obligatoire,
  groupes=excluded.groupes, badge=excluded.badge, position=excluded.position;

insert into public.articles (commerce_id, categorie_id, slug, nom, prix_cents, description, image, ingredients, sauce_obligatoire, groupes, badge, position)
select co.id, ca.id, 'pizza-calabraise', 'Calabraise', 990, 'Base crème fraîche', '/assets/food716/items/pizza-calabraise.jpg', '["Viande hachée", "Chorizo", "Raclette", "Pomme de terre"]'::jsonb, false, '[{"id": "taille", "label": "Taille", "required": true, "min": 1, "max": 1, "choices": [{"label": "Senior 31 cm", "deltaCents": 0}, {"label": "Mega 40 cm", "deltaCents": 500}]}]'::jsonb, '', 15
from public.commerces co join public.categories ca on ca.commerce_id=co.id and ca.slug='pizzas'
where co.slug='food-716'
on conflict (commerce_id, slug) do update set categorie_id=excluded.categorie_id, nom=excluded.nom,
  prix_cents=excluded.prix_cents, description=excluded.description, image=excluded.image,
  ingredients=excluded.ingredients, sauce_obligatoire=excluded.sauce_obligatoire,
  groupes=excluded.groupes, badge=excluded.badge, position=excluded.position;

insert into public.articles (commerce_id, categorie_id, slug, nom, prix_cents, description, image, ingredients, sauce_obligatoire, groupes, badge, position)
select co.id, ca.id, 'pizza-tunisienne', 'Tunisienne', 990, 'Base sauce chili thaï', '/assets/food716/items/pizza-tunisienne.jpg', '["Poulet tandoori", "Poivrons", "Oignons rouges", "Fromage", "Mozzarella", "Piment fort"]'::jsonb, false, '[{"id": "taille", "label": "Taille", "required": true, "min": 1, "max": 1, "choices": [{"label": "Senior 31 cm", "deltaCents": 0}, {"label": "Mega 40 cm", "deltaCents": 500}]}]'::jsonb, '', 16
from public.commerces co join public.categories ca on ca.commerce_id=co.id and ca.slug='pizzas'
where co.slug='food-716'
on conflict (commerce_id, slug) do update set categorie_id=excluded.categorie_id, nom=excluded.nom,
  prix_cents=excluded.prix_cents, description=excluded.description, image=excluded.image,
  ingredients=excluded.ingredients, sauce_obligatoire=excluded.sauce_obligatoire,
  groupes=excluded.groupes, badge=excluded.badge, position=excluded.position;

insert into public.articles (commerce_id, categorie_id, slug, nom, prix_cents, description, image, ingredients, sauce_obligatoire, groupes, badge, position)
select co.id, ca.id, 'pizza-indienne', 'Indienne', 990, 'Base sauce curry', '/assets/food716/items/pizza-indienne.jpg', '["Fromage", "Mozzarella", "Poulet", "Crème fraîche", "Oignons rouges", "Poivrons"]'::jsonb, false, '[{"id": "taille", "label": "Taille", "required": true, "min": 1, "max": 1, "choices": [{"label": "Senior 31 cm", "deltaCents": 0}, {"label": "Mega 40 cm", "deltaCents": 500}]}]'::jsonb, '', 17
from public.commerces co join public.categories ca on ca.commerce_id=co.id and ca.slug='pizzas'
where co.slug='food-716'
on conflict (commerce_id, slug) do update set categorie_id=excluded.categorie_id, nom=excluded.nom,
  prix_cents=excluded.prix_cents, description=excluded.description, image=excluded.image,
  ingredients=excluded.ingredients, sauce_obligatoire=excluded.sauce_obligatoire,
  groupes=excluded.groupes, badge=excluded.badge, position=excluded.position;

insert into public.articles (commerce_id, categorie_id, slug, nom, prix_cents, description, image, ingredients, sauce_obligatoire, groupes, badge, position)
select co.id, ca.id, 'pizza-bbq', 'BBQ', 990, 'Base sauce barbecue', '/assets/food716/items/pizza-bbq.jpg', '["Fromage", "Mozzarella", "Viande hachée", "Merguez"]'::jsonb, false, '[{"id": "taille", "label": "Taille", "required": true, "min": 1, "max": 1, "choices": [{"label": "Senior 31 cm", "deltaCents": 0}, {"label": "Mega 40 cm", "deltaCents": 500}]}]'::jsonb, '', 18
from public.commerces co join public.categories ca on ca.commerce_id=co.id and ca.slug='pizzas'
where co.slug='food-716'
on conflict (commerce_id, slug) do update set categorie_id=excluded.categorie_id, nom=excluded.nom,
  prix_cents=excluded.prix_cents, description=excluded.description, image=excluded.image,
  ingredients=excluded.ingredients, sauce_obligatoire=excluded.sauce_obligatoire,
  groupes=excluded.groupes, badge=excluded.badge, position=excluded.position;

insert into public.articles (commerce_id, categorie_id, slug, nom, prix_cents, description, image, ingredients, sauce_obligatoire, groupes, badge, position)
select co.id, ca.id, 'pizza-boursin', 'Boursin', 990, 'Base crème fraîche', '/assets/food716/items/pizza-boursin.jpg', '["Viande hachée", "Pomme de terre", "Boursin"]'::jsonb, false, '[{"id": "taille", "label": "Taille", "required": true, "min": 1, "max": 1, "choices": [{"label": "Senior 31 cm", "deltaCents": 0}, {"label": "Mega 40 cm", "deltaCents": 500}]}]'::jsonb, '', 19
from public.commerces co join public.categories ca on ca.commerce_id=co.id and ca.slug='pizzas'
where co.slug='food-716'
on conflict (commerce_id, slug) do update set categorie_id=excluded.categorie_id, nom=excluded.nom,
  prix_cents=excluded.prix_cents, description=excluded.description, image=excluded.image,
  ingredients=excluded.ingredients, sauce_obligatoire=excluded.sauce_obligatoire,
  groupes=excluded.groupes, badge=excluded.badge, position=excluded.position;

insert into public.categories (commerce_id, slug, label, note, image, position)
select id, 'assiettes', 'Assiettes & Gratins', 'Viande au choix : kebab, steak, curry, merguez, tandoori, escalope, cordon bleu.', '/assets/food716/assiette.jpg', 5
from public.commerces where slug='food-716'
on conflict (commerce_id, slug) do update set label=excluded.label, note=excluded.note, image=excluded.image, position=excluded.position;

insert into public.articles (commerce_id, categorie_id, slug, nom, prix_cents, description, image, ingredients, sauce_obligatoire, groupes, badge, position)
select co.id, ca.id, 'assiette-1', 'Assiette 1 viande', 1100, '', '/assets/food716/items/assiette-1.jpg', '["Frites maison", "Salade", "Tomate", "Oignon"]'::jsonb, true, '[{"id": "viandes-1", "label": "Votre viande", "required": true, "min": 1, "max": 1, "choices": [{"label": "Kebab", "deltaCents": 0}, {"label": "Steak", "deltaCents": 0}, {"label": "Curry", "deltaCents": 0}, {"label": "Merguez", "deltaCents": 0}, {"label": "Tandoori", "deltaCents": 0}, {"label": "Escalope", "deltaCents": 0}, {"label": "Cordon bleu", "deltaCents": 0}]}]'::jsonb, '', 0
from public.commerces co join public.categories ca on ca.commerce_id=co.id and ca.slug='assiettes'
where co.slug='food-716'
on conflict (commerce_id, slug) do update set categorie_id=excluded.categorie_id, nom=excluded.nom,
  prix_cents=excluded.prix_cents, description=excluded.description, image=excluded.image,
  ingredients=excluded.ingredients, sauce_obligatoire=excluded.sauce_obligatoire,
  groupes=excluded.groupes, badge=excluded.badge, position=excluded.position;

insert into public.articles (commerce_id, categorie_id, slug, nom, prix_cents, description, image, ingredients, sauce_obligatoire, groupes, badge, position)
select co.id, ca.id, 'assiette-2', 'Assiette 2 viandes', 1200, '', '/assets/food716/items/assiette-2.jpg', '["Frites maison", "Salade", "Tomate", "Oignon"]'::jsonb, true, '[{"id": "viandes-2", "label": "Vos 2 viandes", "required": true, "min": 2, "max": 2, "choices": [{"label": "Kebab", "deltaCents": 0}, {"label": "Steak", "deltaCents": 0}, {"label": "Curry", "deltaCents": 0}, {"label": "Merguez", "deltaCents": 0}, {"label": "Tandoori", "deltaCents": 0}, {"label": "Escalope", "deltaCents": 0}, {"label": "Cordon bleu", "deltaCents": 0}]}]'::jsonb, '', 1
from public.commerces co join public.categories ca on ca.commerce_id=co.id and ca.slug='assiettes'
where co.slug='food-716'
on conflict (commerce_id, slug) do update set categorie_id=excluded.categorie_id, nom=excluded.nom,
  prix_cents=excluded.prix_cents, description=excluded.description, image=excluded.image,
  ingredients=excluded.ingredients, sauce_obligatoire=excluded.sauce_obligatoire,
  groupes=excluded.groupes, badge=excluded.badge, position=excluded.position;

insert into public.articles (commerce_id, categorie_id, slug, nom, prix_cents, description, image, ingredients, sauce_obligatoire, groupes, badge, position)
select co.id, ca.id, 'assiette-3', 'Assiette 3 viandes', 1400, '', '/assets/food716/items/assiette-3.jpg', '["Frites maison", "Salade", "Tomate", "Oignon"]'::jsonb, true, '[{"id": "viandes-3", "label": "Vos 3 viandes", "required": true, "min": 3, "max": 3, "choices": [{"label": "Kebab", "deltaCents": 0}, {"label": "Steak", "deltaCents": 0}, {"label": "Curry", "deltaCents": 0}, {"label": "Merguez", "deltaCents": 0}, {"label": "Tandoori", "deltaCents": 0}, {"label": "Escalope", "deltaCents": 0}, {"label": "Cordon bleu", "deltaCents": 0}]}]'::jsonb, '', 2
from public.commerces co join public.categories ca on ca.commerce_id=co.id and ca.slug='assiettes'
where co.slug='food-716'
on conflict (commerce_id, slug) do update set categorie_id=excluded.categorie_id, nom=excluded.nom,
  prix_cents=excluded.prix_cents, description=excluded.description, image=excluded.image,
  ingredients=excluded.ingredients, sauce_obligatoire=excluded.sauce_obligatoire,
  groupes=excluded.groupes, badge=excluded.badge, position=excluded.position;

insert into public.articles (commerce_id, categorie_id, slug, nom, prix_cents, description, image, ingredients, sauce_obligatoire, groupes, badge, position)
select co.id, ca.id, 'gratin', 'Gratin', 950, 'Base pomme de terre et crème fraîche, viande au choix', '/assets/food716/items/gratin.jpg', '["Pomme de terre", "Crème fraîche", "Fromage gratiné"]'::jsonb, false, '[{"id": "viandes-1", "label": "Viande au choix", "required": true, "min": 1, "max": 1, "choices": [{"label": "Poulet", "deltaCents": 0}, {"label": "Kebab", "deltaCents": 0}, {"label": "4 fromages", "deltaCents": 0}, {"label": "Viande hachée", "deltaCents": 0}]}]'::jsonb, '', 3
from public.commerces co join public.categories ca on ca.commerce_id=co.id and ca.slug='assiettes'
where co.slug='food-716'
on conflict (commerce_id, slug) do update set categorie_id=excluded.categorie_id, nom=excluded.nom,
  prix_cents=excluded.prix_cents, description=excluded.description, image=excluded.image,
  ingredients=excluded.ingredients, sauce_obligatoire=excluded.sauce_obligatoire,
  groupes=excluded.groupes, badge=excluded.badge, position=excluded.position;

insert into public.articles (commerce_id, categorie_id, slug, nom, prix_cents, description, image, ingredients, sauce_obligatoire, groupes, badge, position)
select co.id, ca.id, 'roulee', 'Roulée pâte à pizza', 850, '1 viande au choix, en menu 10,90 €', '/assets/food716/items/roulee.jpg', '["Fromage", "Salade", "Tomate", "Oignon"]'::jsonb, true, '[{"id": "viandes-1", "label": "Viande au choix", "required": true, "min": 1, "max": 1, "choices": [{"label": "Kebab", "deltaCents": 0}, {"label": "Steak", "deltaCents": 0}, {"label": "Curry", "deltaCents": 0}, {"label": "Merguez", "deltaCents": 0}, {"label": "Tandoori", "deltaCents": 0}, {"label": "Escalope", "deltaCents": 0}, {"label": "Cordon bleu", "deltaCents": 0}]}, {"id": "menu", "label": "Formule", "required": true, "min": 1, "max": 1, "choices": [{"label": "Seule", "deltaCents": 0}, {"label": "En menu (+ frites & boisson)", "deltaCents": 240}]}]'::jsonb, '', 4
from public.commerces co join public.categories ca on ca.commerce_id=co.id and ca.slug='assiettes'
where co.slug='food-716'
on conflict (commerce_id, slug) do update set categorie_id=excluded.categorie_id, nom=excluded.nom,
  prix_cents=excluded.prix_cents, description=excluded.description, image=excluded.image,
  ingredients=excluded.ingredients, sauce_obligatoire=excluded.sauce_obligatoire,
  groupes=excluded.groupes, badge=excluded.badge, position=excluded.position;

insert into public.articles (commerce_id, categorie_id, slug, nom, prix_cents, description, image, ingredients, sauce_obligatoire, groupes, badge, position)
select co.id, ca.id, 'riz-crousty', 'Riz Crousty', 900, 'Riz, tenders, sauce blanche', '/assets/food716/items/riz-crousty.jpg', '["Riz", "Tenders", "Sauce blanche"]'::jsonb, false, '[]'::jsonb, 'Nouveau', 5
from public.commerces co join public.categories ca on ca.commerce_id=co.id and ca.slug='assiettes'
where co.slug='food-716'
on conflict (commerce_id, slug) do update set categorie_id=excluded.categorie_id, nom=excluded.nom,
  prix_cents=excluded.prix_cents, description=excluded.description, image=excluded.image,
  ingredients=excluded.ingredients, sauce_obligatoire=excluded.sauce_obligatoire,
  groupes=excluded.groupes, badge=excluded.badge, position=excluded.position;

insert into public.categories (commerce_id, slug, label, note, image, position)
select id, 'pates-salades', 'Pâtes & Salades', '', '/assets/food716/pasta.jpg', 6
from public.commerces where slug='food-716'
on conflict (commerce_id, slug) do update set label=excluded.label, note=excluded.note, image=excluded.image, position=excluded.position;

insert into public.articles (commerce_id, categorie_id, slug, nom, prix_cents, description, image, ingredients, sauce_obligatoire, groupes, badge, position)
select co.id, ca.id, 'pates-carbonara', 'Pâtes Carbonara', 900, '', '/assets/food716/items/pates-carbonara.jpg', '["Crème fraîche", "Lardons fumés", "Parmesan"]'::jsonb, false, '[]'::jsonb, '', 0
from public.commerces co join public.categories ca on ca.commerce_id=co.id and ca.slug='pates-salades'
where co.slug='food-716'
on conflict (commerce_id, slug) do update set categorie_id=excluded.categorie_id, nom=excluded.nom,
  prix_cents=excluded.prix_cents, description=excluded.description, image=excluded.image,
  ingredients=excluded.ingredients, sauce_obligatoire=excluded.sauce_obligatoire,
  groupes=excluded.groupes, badge=excluded.badge, position=excluded.position;

insert into public.articles (commerce_id, categorie_id, slug, nom, prix_cents, description, image, ingredients, sauce_obligatoire, groupes, badge, position)
select co.id, ca.id, 'pates-forestier', 'Pâtes Forestier', 900, '', '/assets/food716/items/pates-forestier.jpg', '["Crème fraîche", "Poulet mariné", "Champignons", "Parmesan"]'::jsonb, false, '[]'::jsonb, '', 1
from public.commerces co join public.categories ca on ca.commerce_id=co.id and ca.slug='pates-salades'
where co.slug='food-716'
on conflict (commerce_id, slug) do update set categorie_id=excluded.categorie_id, nom=excluded.nom,
  prix_cents=excluded.prix_cents, description=excluded.description, image=excluded.image,
  ingredients=excluded.ingredients, sauce_obligatoire=excluded.sauce_obligatoire,
  groupes=excluded.groupes, badge=excluded.badge, position=excluded.position;

insert into public.articles (commerce_id, categorie_id, slug, nom, prix_cents, description, image, ingredients, sauce_obligatoire, groupes, badge, position)
select co.id, ca.id, 'pates-salimon', 'Pâtes Salimon', 900, '', '/assets/food716/items/pates-salimon.jpg', '["Saumon fumé", "Crème fraîche", "Parmesan"]'::jsonb, false, '[]'::jsonb, '', 2
from public.commerces co join public.categories ca on ca.commerce_id=co.id and ca.slug='pates-salades'
where co.slug='food-716'
on conflict (commerce_id, slug) do update set categorie_id=excluded.categorie_id, nom=excluded.nom,
  prix_cents=excluded.prix_cents, description=excluded.description, image=excluded.image,
  ingredients=excluded.ingredients, sauce_obligatoire=excluded.sauce_obligatoire,
  groupes=excluded.groupes, badge=excluded.badge, position=excluded.position;

insert into public.articles (commerce_id, categorie_id, slug, nom, prix_cents, description, image, ingredients, sauce_obligatoire, groupes, badge, position)
select co.id, ca.id, 'pates-3-fromages', 'Pâtes 3 Fromages', 900, '', '/assets/food716/items/pates-3-fromages.jpg', '["Crème fraîche", "Gorgonzola", "Raclette", "Chèvre", "Parmesan"]'::jsonb, false, '[]'::jsonb, '', 3
from public.commerces co join public.categories ca on ca.commerce_id=co.id and ca.slug='pates-salades'
where co.slug='food-716'
on conflict (commerce_id, slug) do update set categorie_id=excluded.categorie_id, nom=excluded.nom,
  prix_cents=excluded.prix_cents, description=excluded.description, image=excluded.image,
  ingredients=excluded.ingredients, sauce_obligatoire=excluded.sauce_obligatoire,
  groupes=excluded.groupes, badge=excluded.badge, position=excluded.position;

insert into public.articles (commerce_id, categorie_id, slug, nom, prix_cents, description, image, ingredients, sauce_obligatoire, groupes, badge, position)
select co.id, ca.id, 'salade-mix', 'Salade Mix', 900, '', '/assets/food716/items/salade-mix.jpg', '["Salade verte", "Tomate", "Olives", "Sauce vinaigrette"]'::jsonb, false, '[]'::jsonb, '', 4
from public.commerces co join public.categories ca on ca.commerce_id=co.id and ca.slug='pates-salades'
where co.slug='food-716'
on conflict (commerce_id, slug) do update set categorie_id=excluded.categorie_id, nom=excluded.nom,
  prix_cents=excluded.prix_cents, description=excluded.description, image=excluded.image,
  ingredients=excluded.ingredients, sauce_obligatoire=excluded.sauce_obligatoire,
  groupes=excluded.groupes, badge=excluded.badge, position=excluded.position;

insert into public.articles (commerce_id, categorie_id, slug, nom, prix_cents, description, image, ingredients, sauce_obligatoire, groupes, badge, position)
select co.id, ca.id, 'salade-716', 'Salade 716', 1090, '', '/assets/food716/items/salade-716.jpg', '["Salade", "Tomate", "Oignons rouges", "Poulet mariné", "Croquettes de pain au Philadelphia", "Olives", "Concombre", "Sauce vinaigrette"]'::jsonb, false, '[]'::jsonb, 'Signature', 5
from public.commerces co join public.categories ca on ca.commerce_id=co.id and ca.slug='pates-salades'
where co.slug='food-716'
on conflict (commerce_id, slug) do update set categorie_id=excluded.categorie_id, nom=excluded.nom,
  prix_cents=excluded.prix_cents, description=excluded.description, image=excluded.image,
  ingredients=excluded.ingredients, sauce_obligatoire=excluded.sauce_obligatoire,
  groupes=excluded.groupes, badge=excluded.badge, position=excluded.position;

insert into public.articles (commerce_id, categorie_id, slug, nom, prix_cents, description, image, ingredients, sauce_obligatoire, groupes, badge, position)
select co.id, ca.id, 'salade-norvegienne', 'Salade Norvégienne', 900, '', '/assets/food716/items/salade-norvegienne.jpg', '["Salade verte", "Saumon fumé", "Citron"]'::jsonb, false, '[]'::jsonb, '', 6
from public.commerces co join public.categories ca on ca.commerce_id=co.id and ca.slug='pates-salades'
where co.slug='food-716'
on conflict (commerce_id, slug) do update set categorie_id=excluded.categorie_id, nom=excluded.nom,
  prix_cents=excluded.prix_cents, description=excluded.description, image=excluded.image,
  ingredients=excluded.ingredients, sauce_obligatoire=excluded.sauce_obligatoire,
  groupes=excluded.groupes, badge=excluded.badge, position=excluded.position;

insert into public.categories (commerce_id, slug, label, note, image, position)
select id, 'tex-mex', 'Tex-Mex & Barquettes', 'Tex-Mex : seul 8,00 €, en menu 10,00 €.', '/assets/food716/texmex.jpg', 7
from public.commerces where slug='food-716'
on conflict (commerce_id, slug) do update set label=excluded.label, note=excluded.note, image=excluded.image, position=excluded.position;

insert into public.articles (commerce_id, categorie_id, slug, nom, prix_cents, description, image, ingredients, sauce_obligatoire, groupes, badge, position)
select co.id, ca.id, 'nuggets-8', '8 Nuggets', 800, '', '/assets/food716/items/nuggets-8.jpg', '[]'::jsonb, true, '[{"id": "menu", "label": "Formule", "required": true, "min": 1, "max": 1, "choices": [{"label": "Seul", "deltaCents": 0}, {"label": "En menu (+ frites & boisson)", "deltaCents": 200}]}]'::jsonb, '', 0
from public.commerces co join public.categories ca on ca.commerce_id=co.id and ca.slug='tex-mex'
where co.slug='food-716'
on conflict (commerce_id, slug) do update set categorie_id=excluded.categorie_id, nom=excluded.nom,
  prix_cents=excluded.prix_cents, description=excluded.description, image=excluded.image,
  ingredients=excluded.ingredients, sauce_obligatoire=excluded.sauce_obligatoire,
  groupes=excluded.groupes, badge=excluded.badge, position=excluded.position;

insert into public.articles (commerce_id, categorie_id, slug, nom, prix_cents, description, image, ingredients, sauce_obligatoire, groupes, badge, position)
select co.id, ca.id, 'tenders-6', '6 Tenders', 800, '', '/assets/food716/items/tenders-6.jpg', '[]'::jsonb, true, '[{"id": "menu", "label": "Formule", "required": true, "min": 1, "max": 1, "choices": [{"label": "Seul", "deltaCents": 0}, {"label": "En menu (+ frites & boisson)", "deltaCents": 200}]}]'::jsonb, '', 1
from public.commerces co join public.categories ca on ca.commerce_id=co.id and ca.slug='tex-mex'
where co.slug='food-716'
on conflict (commerce_id, slug) do update set categorie_id=excluded.categorie_id, nom=excluded.nom,
  prix_cents=excluded.prix_cents, description=excluded.description, image=excluded.image,
  ingredients=excluded.ingredients, sauce_obligatoire=excluded.sauce_obligatoire,
  groupes=excluded.groupes, badge=excluded.badge, position=excluded.position;

insert into public.articles (commerce_id, categorie_id, slug, nom, prix_cents, description, image, ingredients, sauce_obligatoire, groupes, badge, position)
select co.id, ca.id, 'wings-6', '6 Wings', 800, '', '/assets/food716/items/wings-6.jpg', '[]'::jsonb, true, '[{"id": "menu", "label": "Formule", "required": true, "min": 1, "max": 1, "choices": [{"label": "Seul", "deltaCents": 0}, {"label": "En menu (+ frites & boisson)", "deltaCents": 200}]}]'::jsonb, '', 2
from public.commerces co join public.categories ca on ca.commerce_id=co.id and ca.slug='tex-mex'
where co.slug='food-716'
on conflict (commerce_id, slug) do update set categorie_id=excluded.categorie_id, nom=excluded.nom,
  prix_cents=excluded.prix_cents, description=excluded.description, image=excluded.image,
  ingredients=excluded.ingredients, sauce_obligatoire=excluded.sauce_obligatoire,
  groupes=excluded.groupes, badge=excluded.badge, position=excluded.position;

insert into public.articles (commerce_id, categorie_id, slug, nom, prix_cents, description, image, ingredients, sauce_obligatoire, groupes, badge, position)
select co.id, ca.id, 'barquette-frites', 'Barquette de Frites', 350, '', '/assets/food716/items/barquette-frites.jpg', '[]'::jsonb, true, '[{"id": "taille", "label": "Taille", "required": true, "min": 1, "max": 1, "choices": [{"label": "Petite", "deltaCents": 0}, {"label": "Grande", "deltaCents": 300}]}]'::jsonb, '', 3
from public.commerces co join public.categories ca on ca.commerce_id=co.id and ca.slug='tex-mex'
where co.slug='food-716'
on conflict (commerce_id, slug) do update set categorie_id=excluded.categorie_id, nom=excluded.nom,
  prix_cents=excluded.prix_cents, description=excluded.description, image=excluded.image,
  ingredients=excluded.ingredients, sauce_obligatoire=excluded.sauce_obligatoire,
  groupes=excluded.groupes, badge=excluded.badge, position=excluded.position;

insert into public.articles (commerce_id, categorie_id, slug, nom, prix_cents, description, image, ingredients, sauce_obligatoire, groupes, badge, position)
select co.id, ca.id, 'barquette-cheddar', 'Frites Cheddar', 550, '', '/assets/food716/items/barquette-cheddar.jpg', '["Cheddar fondu"]'::jsonb, true, '[{"id": "taille", "label": "Taille", "required": true, "min": 1, "max": 1, "choices": [{"label": "Petite", "deltaCents": 0}, {"label": "Grande", "deltaCents": 100}]}]'::jsonb, '', 4
from public.commerces co join public.categories ca on ca.commerce_id=co.id and ca.slug='tex-mex'
where co.slug='food-716'
on conflict (commerce_id, slug) do update set categorie_id=excluded.categorie_id, nom=excluded.nom,
  prix_cents=excluded.prix_cents, description=excluded.description, image=excluded.image,
  ingredients=excluded.ingredients, sauce_obligatoire=excluded.sauce_obligatoire,
  groupes=excluded.groupes, badge=excluded.badge, position=excluded.position;

insert into public.articles (commerce_id, categorie_id, slug, nom, prix_cents, description, image, ingredients, sauce_obligatoire, groupes, badge, position)
select co.id, ca.id, 'barquette-cheddar-bacon', 'Frites Cheddar Bacon', 600, '', '/assets/food716/items/barquette-cheddar-bacon.jpg', '["Cheddar fondu", "Bacon"]'::jsonb, true, '[{"id": "taille", "label": "Taille", "required": true, "min": 1, "max": 1, "choices": [{"label": "Petite", "deltaCents": 0}, {"label": "Grande", "deltaCents": 100}]}]'::jsonb, '', 5
from public.commerces co join public.categories ca on ca.commerce_id=co.id and ca.slug='tex-mex'
where co.slug='food-716'
on conflict (commerce_id, slug) do update set categorie_id=excluded.categorie_id, nom=excluded.nom,
  prix_cents=excluded.prix_cents, description=excluded.description, image=excluded.image,
  ingredients=excluded.ingredients, sauce_obligatoire=excluded.sauce_obligatoire,
  groupes=excluded.groupes, badge=excluded.badge, position=excluded.position;

insert into public.categories (commerce_id, slug, label, note, image, position)
select id, 'banbino', 'Menu Banbino', '', '/assets/food716/fries.jpg', 8
from public.commerces where slug='food-716'
on conflict (commerce_id, slug) do update set label=excluded.label, note=excluded.note, image=excluded.image, position=excluded.position;

insert into public.articles (commerce_id, categorie_id, slug, nom, prix_cents, description, image, ingredients, sauce_obligatoire, groupes, badge, position)
select co.id, ca.id, 'menu-banbino', 'Menu Banbino', 600, '1 cheese ou 4 nuggets + frites + Capri-Sun', '/assets/food716/items/menu-banbino.jpg', '["Frites", "Capri-Sun"]'::jsonb, true, '[{"id": "plat", "label": "Le plat", "required": true, "min": 1, "max": 1, "choices": [{"label": "1 Cheese", "deltaCents": 0}, {"label": "4 Nuggets", "deltaCents": 0}]}]'::jsonb, '', 0
from public.commerces co join public.categories ca on ca.commerce_id=co.id and ca.slug='banbino'
where co.slug='food-716'
on conflict (commerce_id, slug) do update set categorie_id=excluded.categorie_id, nom=excluded.nom,
  prix_cents=excluded.prix_cents, description=excluded.description, image=excluded.image,
  ingredients=excluded.ingredients, sauce_obligatoire=excluded.sauce_obligatoire,
  groupes=excluded.groupes, badge=excluded.badge, position=excluded.position;

insert into public.categories (commerce_id, slug, label, note, image, position)
select id, 'desserts-boissons', 'Desserts & Boissons', '', '/assets/food716/milkshake.jpg', 9
from public.commerces where slug='food-716'
on conflict (commerce_id, slug) do update set label=excluded.label, note=excluded.note, image=excluded.image, position=excluded.position;

insert into public.articles (commerce_id, categorie_id, slug, nom, prix_cents, description, image, ingredients, sauce_obligatoire, groupes, badge, position)
select co.id, ca.id, 'milkshake', 'Milkshake', 700, 'Base au choix, supplément +1,50 €', '/assets/food716/items/milkshake.jpg', '["Chantilly"]'::jsonb, false, '[{"id": "base", "label": "Base", "required": true, "min": 1, "max": 1, "choices": [{"label": "Chocolat", "deltaCents": 0}, {"label": "Fraise", "deltaCents": 0}, {"label": "Vanille", "deltaCents": 0}]}, {"id": "supplement", "label": "Supplément (+1,50 €)", "required": false, "min": 0, "max": 1, "choices": [{"label": "KitKat", "deltaCents": 150}, {"label": "Oreo", "deltaCents": 150}, {"label": "Nutella", "deltaCents": 150}, {"label": "Twix", "deltaCents": 150}, {"label": "Kinder Bueno", "deltaCents": 150}]}]'::jsonb, '', 0
from public.commerces co join public.categories ca on ca.commerce_id=co.id and ca.slug='desserts-boissons'
where co.slug='food-716'
on conflict (commerce_id, slug) do update set categorie_id=excluded.categorie_id, nom=excluded.nom,
  prix_cents=excluded.prix_cents, description=excluded.description, image=excluded.image,
  ingredients=excluded.ingredients, sauce_obligatoire=excluded.sauce_obligatoire,
  groupes=excluded.groupes, badge=excluded.badge, position=excluded.position;

insert into public.articles (commerce_id, categorie_id, slug, nom, prix_cents, description, image, ingredients, sauce_obligatoire, groupes, badge, position)
select co.id, ca.id, 'tarte', 'Tarte au choix', 400, '', '/assets/food716/items/tarte.jpg', '[]'::jsonb, false, '[]'::jsonb, '', 1
from public.commerces co join public.categories ca on ca.commerce_id=co.id and ca.slug='desserts-boissons'
where co.slug='food-716'
on conflict (commerce_id, slug) do update set categorie_id=excluded.categorie_id, nom=excluded.nom,
  prix_cents=excluded.prix_cents, description=excluded.description, image=excluded.image,
  ingredients=excluded.ingredients, sauce_obligatoire=excluded.sauce_obligatoire,
  groupes=excluded.groupes, badge=excluded.badge, position=excluded.position;

insert into public.articles (commerce_id, categorie_id, slug, nom, prix_cents, description, image, ingredients, sauce_obligatoire, groupes, badge, position)
select co.id, ca.id, 'tiramisu', 'Tiramisu', 500, '', '/assets/food716/items/tiramisu.jpg', '[]'::jsonb, false, '[]'::jsonb, '', 2
from public.commerces co join public.categories ca on ca.commerce_id=co.id and ca.slug='desserts-boissons'
where co.slug='food-716'
on conflict (commerce_id, slug) do update set categorie_id=excluded.categorie_id, nom=excluded.nom,
  prix_cents=excluded.prix_cents, description=excluded.description, image=excluded.image,
  ingredients=excluded.ingredients, sauce_obligatoire=excluded.sauce_obligatoire,
  groupes=excluded.groupes, badge=excluded.badge, position=excluded.position;

insert into public.articles (commerce_id, categorie_id, slug, nom, prix_cents, description, image, ingredients, sauce_obligatoire, groupes, badge, position)
select co.id, ca.id, 'canette', 'Canette 33 cl', 200, 'Coca-Cola, Fanta, Sprite…', '/assets/food716/items/canette.jpg', '[]'::jsonb, false, '[{"id": "boisson", "label": "Boisson", "required": true, "min": 1, "max": 1, "choices": [{"label": "Coca-Cola", "deltaCents": 0}, {"label": "Coca-Cola Zéro", "deltaCents": 0}, {"label": "Fanta", "deltaCents": 0}, {"label": "Sprite", "deltaCents": 0}, {"label": "Oasis", "deltaCents": 0}, {"label": "Ice Tea", "deltaCents": 0}]}]'::jsonb, '', 3
from public.commerces co join public.categories ca on ca.commerce_id=co.id and ca.slug='desserts-boissons'
where co.slug='food-716'
on conflict (commerce_id, slug) do update set categorie_id=excluded.categorie_id, nom=excluded.nom,
  prix_cents=excluded.prix_cents, description=excluded.description, image=excluded.image,
  ingredients=excluded.ingredients, sauce_obligatoire=excluded.sauce_obligatoire,
  groupes=excluded.groupes, badge=excluded.badge, position=excluded.position;

insert into public.articles (commerce_id, categorie_id, slug, nom, prix_cents, description, image, ingredients, sauce_obligatoire, groupes, badge, position)
select co.id, ca.id, 'eau-petite', 'Petite bouteille d''eau', 150, '', '/assets/food716/items/eau-petite.jpg', '[]'::jsonb, false, '[]'::jsonb, '', 4
from public.commerces co join public.categories ca on ca.commerce_id=co.id and ca.slug='desserts-boissons'
where co.slug='food-716'
on conflict (commerce_id, slug) do update set categorie_id=excluded.categorie_id, nom=excluded.nom,
  prix_cents=excluded.prix_cents, description=excluded.description, image=excluded.image,
  ingredients=excluded.ingredients, sauce_obligatoire=excluded.sauce_obligatoire,
  groupes=excluded.groupes, badge=excluded.badge, position=excluded.position;

insert into public.articles (commerce_id, categorie_id, slug, nom, prix_cents, description, image, ingredients, sauce_obligatoire, groupes, badge, position)
select co.id, ca.id, 'grande-bouteille', 'Grande bouteille', 400, '', '/assets/food716/items/grande-bouteille.jpg', '[]'::jsonb, false, '[{"id": "boisson", "label": "Boisson", "required": true, "min": 1, "max": 1, "choices": [{"label": "Coca-Cola", "deltaCents": 0}, {"label": "Fanta", "deltaCents": 0}, {"label": "Sprite", "deltaCents": 0}, {"label": "Eau", "deltaCents": 0}]}]'::jsonb, '', 5
from public.commerces co join public.categories ca on ca.commerce_id=co.id and ca.slug='desserts-boissons'
where co.slug='food-716'
on conflict (commerce_id, slug) do update set categorie_id=excluded.categorie_id, nom=excluded.nom,
  prix_cents=excluded.prix_cents, description=excluded.description, image=excluded.image,
  ingredients=excluded.ingredients, sauce_obligatoire=excluded.sauce_obligatoire,
  groupes=excluded.groupes, badge=excluded.badge, position=excluded.position;
