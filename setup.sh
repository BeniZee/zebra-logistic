#!/bin/bash

# Create necessary directories
mkdir -p client/src/{components,pages,utils}
mkdir -p server/src/{config,controllers,models,routes,utils,scripts}

# Install server dependencies
cd server
npm init -y
npm install express mongoose dotenv bcryptjs jsonwebtoken express-validator nodemailer cors morgan
npm install --save-dev nodemon jest supertest

# Install client dependencies
cd ../client
# Remove existing package.json and src directory if they exist
rm -rf package.json src

# Create React app with specific version
npx create-react-app@5.0.1 .

# Install client dependencies with legacy peer deps to handle conflicts
npm install --legacy-peer-deps @mui/material @emotion/react @emotion/styled @mui/icons-material
npm install --legacy-peer-deps react-router-dom axios formik yup
npm install --legacy-peer-deps @react-google-maps/api

# Create .env files
cd ../server
cat > .env << EOL
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/zebra-logistic
JWT_SECRET=your_jwt_secret_key_here
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_email_app_password
ADMIN_EMAIL=admin@zebralogistic.com
ADMIN_NAME=Admin User
ADMIN_PASSWORD=your_secure_password_here
OPENAI_API_KEY=your_openai_api_key_here
EOL

cd ../client
cat > .env << EOL
REACT_APP_API_URL=http://localhost:5000
REACT_APP_GOOGLE_MAPS_API_KEY=your_google_maps_api_key_here
REACT_APP_OPENAI_API_KEY=your_openai_api_key_here
EOL

# Create initial admin user
cd ../server
node src/scripts/createAdmin.js

echo "Setup completed successfully!" 