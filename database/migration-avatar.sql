-- À lancer une seule fois sur une base créée avant l'ajout des avatars.
ALTER TABLE users
  ADD COLUMN avatar_seed  VARCHAR(32) NULL,
  ADD COLUMN avatar_color CHAR(7)     NULL;
