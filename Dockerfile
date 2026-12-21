# VerifyFlow MCP — self-contained stdio mirror (Glama automated safety/quality checks + local use)
FROM node:20-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY package.json ./
RUN npm install --omit=dev --no-audit --no-fund
COPY src/ ./src/
ENV VERIFYFLOW_BASE_URL=https://verifyflow.iransazeherp.ir
CMD ["node", "src/index.mjs"]
