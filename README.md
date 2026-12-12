# Members Only: The Clubhouse

An exclusive clubhouse where members write anonymous messages, built with Express, Passport and PostgreSQL for [The Odin Project](https://www.theodinproject.com/lessons/node-path-nodejs-members-only) NodeJS course.

Anyone can read the messages, but only members can see who wrote each one and when.

## Who can do what

| | Read messages | See author and date | Post messages | Delete messages |
| --- | --- | --- | --- | --- |
| Visitor | Yes | No | No | No |
| Logged in user | Yes | No | Yes | No |
| Member | Yes | Yes | Yes | No |
| Admin | Yes | Yes | Yes | Yes |

- **Sign up** with a first name, last name, email and password. All fields are validated on the server with express-validator, including a custom check that both passwords match. Passwords are hashed with bcrypt before they're saved
- **Log in** with Passport's local strategy. Sessions are stored in PostgreSQL with connect-pg-simple, so users stay logged in when the server restarts
- **Join the club** by entering the secret member passcode
- **Become an admin** by entering the secret admin passcode on the `/admin` page

## Database design

```
users                                 messages
-----                                 --------
id             integer, primary key   id          integer, primary key
first_name     varchar(50)            title       varchar(100)
last_name      varchar(50)            text        varchar(2000)
username       varchar(255), unique   created_at  timestamptz
password_hash  varchar(255)           user_id     integer -> users.id
is_member      boolean
is_admin       boolean
created_at     timestamptz
```

Each message belongs to the user who wrote it. There is also a `session` table for login sessions.

## Security details

- Passwords and passcodes are never shown again in forms
- Logging in takes the same time whether or not the email exists, and the passcodes are compared in constant time
- Session cookies are `httpOnly` and `sameSite`, and `secure` in production
- All output is escaped by EJS, so messages can't inject HTML

## Running it

You need [Node.js](https://nodejs.org/) 22.9 or newer and a PostgreSQL database.

1. Install the packages:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env` and fill in `DATABASE_URL`, a long random `SESSION_SECRET`, and the two passcodes
3. Create the tables and a few sample messages:

   ```bash
   npm run db:setup
   ```

4. Start the server and open http://localhost:3000:

   ```bash
   npm start
   ```

When deploying, set the same environment variables on the hosting service, plus `NODE_ENV=production`.
