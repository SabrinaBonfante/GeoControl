FROM node:22


WORKDIR /app

COPY package*.json .
COPY tsconfig.json .

RUN npm install

COPY . .

EXPOSE 5000

# Command to run the server application and crate-root
CMD sh -c "npm run create-root && npm run start"