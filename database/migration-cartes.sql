-- À lancer une seule fois sur une base créée avant le vœu modifiable.
ALTER TABLE greeting_cards
  ADD COLUMN headline  VARCHAR(80) NOT NULL DEFAULT '',
  ADD COLUMN highlight VARCHAR(20) NOT NULL DEFAULT '';
