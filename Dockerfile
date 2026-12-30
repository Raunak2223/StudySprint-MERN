FROM node:22-bookworm-slim AS build
WORKDIR /app
COPY package.json ./
RUN npm install --omit=dev --no-audit --no-fund
COPY client.jsx index.html server.js validation.js validation.test.js ./
RUN npm test && npm run build

FROM mongo:7.0-jammy
COPY --from=build /usr/local/bin/node /usr/local/bin/node
COPY --from=build --chown=mongodb:mongodb /app /app
WORKDIR /app
USER mongodb
ENV PORT=10000
EXPOSE 10000
ENTRYPOINT ["/bin/bash", "-ec"]
CMD ["mkdir -p /tmp/studysprint && mongod --bind_ip 127.0.0.1 --dbpath /tmp/studysprint --wiredTigerCacheSizeGB 0.25 --quiet --fork --logpath /tmp/studysprint.log && exec node server.js"]


