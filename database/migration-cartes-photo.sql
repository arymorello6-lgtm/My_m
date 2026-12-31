-- À lancer une seule fois, après migration-cartes.sql : modèles et photo des cartes.
ALTER TABLE greeting_cards
  ADD COLUMN layout VARCHAR(20) NOT NULL DEFAULT 'classique',
  ADD COLUMN photo  MEDIUMBLOB  NULL;
