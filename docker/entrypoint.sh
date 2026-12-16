#!/bin/sh
set -e

echo 'Running database migrations'
# Prisma reports progress on stderr, which log viewers show as errors.
node node_modules/prisma/build/index.js migrate deploy 2>&1
exec node dist/main
