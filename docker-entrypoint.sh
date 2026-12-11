#!/bin/sh
set -e
node node_modules/prisma/build/index.js migrate deploy
exec node_modules/.bin/react-router-serve ./build/server/index.js
