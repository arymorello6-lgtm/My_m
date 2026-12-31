# Architecture
- Use TanStack Start file routes for public pages and shared presentation in src/components, so landing and account pages share the same theme.
- The uploaded archive is a design reference for this request; do not replace the original application's data flows as part of presentation changes.
- Store accounts and sessions in MySQL (database/schema.sql); only server code under src/lib/server touches the database.
- Authenticate with username and password through server functions: scrypt hashes and an httpOnly session cookie.
