#!/bin/sh
set -e
# Apply any pending database migrations, then start the server.
node node_modules/prisma/build/index.js migrate deploy
exec node_modules/.bin/react-router-serve ./build/server/index.js
