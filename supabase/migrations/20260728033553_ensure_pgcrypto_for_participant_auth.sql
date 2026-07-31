-- Earlier remote history recorded 0001 without installing pgcrypto. AUTH-02 requires bcrypt crypt().
create extension if not exists pgcrypto with schema public;
