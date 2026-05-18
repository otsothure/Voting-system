FROM node:25
WORKDIR /app
COPY package.json ./
RUN npm install --omit=dev
COPY . .
EXPOSE 8000
CMD ["node", "server/index.js"]
