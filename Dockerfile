# Imagen base de Node.js
FROM node:18

# Directorio de trabajo
WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .

EXPOSE 3000

CMD ["npm", "start"]