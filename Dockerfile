FROM node:20-alpine

WORKDIR /app
COPY package.json ./
COPY mcp-server ./mcp-server
COPY sdk ./sdk

ENTRYPOINT ["node", "mcp-server/index.mjs"]
