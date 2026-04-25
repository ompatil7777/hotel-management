require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
  },
});

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Database Connection
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 2000 });
    console.log('MongoDB Connected');
  } catch (err) {
    console.log('Local MongoDB not found. Starting In-Memory MongoDB for demonstration...');
    try {
      const { MongoMemoryServer } = require('mongodb-memory-server');
      const mongoServer = await MongoMemoryServer.create();
      const mongoUri = mongoServer.getUri();
      await mongoose.connect(mongoUri);
      console.log('In-Memory MongoDB Connected successfully at', mongoUri);
      
      // Auto-seed users on in-memory db
      try {
        const User = require('./models/User');
        await User.create([
          { name: 'Admin User', email: 'admin@hotel.com', password: 'admin123', role: 'Admin' },
          { name: 'Waiter User', email: 'waiter@hotel.com', password: 'waiter123', role: 'Waiter' },
          { name: 'Chef User', email: 'chef@hotel.com', password: 'chef123', role: 'Chef' }
        ]);
        console.log('Seeded Admin, Waiter, and Chef accounts.');

        const MenuItem = require('./models/MenuItem');
        await MenuItem.create([
          // Indian Cuisines
          { name: 'Butter Chicken', description: 'Tender chicken cooked in a rich, creamy tomato sauce.', price: 18.99, category: 'Main Course', image: 'https://images.unsplash.com/photo-1603894584373-5ac82b6ae398?auto=format&fit=crop&q=80&w=800' },
          { name: 'Paneer Tikka Masala', description: 'Grilled cottage cheese cubes in a spiced gravy.', price: 15.99, category: 'Main Course', image: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&q=80&w=800' },
          { name: 'Garlic Naan', description: 'Freshly baked flatbread topped with garlic and butter.', price: 4.99, category: 'Starters', image: 'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&q=80&w=800' },
          { name: 'Vegetable Samosa', description: 'Crispy pastry filled with spiced potatoes and peas.', price: 6.99, category: 'Starters', image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&q=80&w=800' },
          { name: 'Mango Lassi', description: 'Sweet and creamy yogurt drink blended with ripe mangoes.', price: 5.99, category: 'Drinks', image: 'https://images.unsplash.com/photo-1546889564-5a1e7655e888?auto=format&fit=crop&q=80&w=800' },
          { name: 'Gulab Jamun', description: 'Deep-fried milk dumplings soaked in sugar syrup.', price: 7.99, category: 'Desserts', image: 'https://images.unsplash.com/photo-1593719460223-5eaf9efbaec3?auto=format&fit=crop&q=80&w=800' },
          
          // American Cuisines
          { name: 'Classic Cheeseburger', description: 'Juicy beef patty with melted cheddar, lettuce, and tomato.', price: 14.99, category: 'Main Course', image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&q=80&w=800' },
          { name: 'BBQ Pork Ribs', description: 'Slow-cooked ribs glazed with our signature BBQ sauce.', price: 24.99, category: 'Main Course', image: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&q=80&w=800' },
          { name: 'Buffalo Wings', description: 'Crispy chicken wings tossed in spicy buffalo sauce.', price: 12.99, category: 'Starters', image: 'https://images.unsplash.com/photo-1569691899455-88464f6d3ce1?auto=format&fit=crop&q=80&w=800' },
          { name: 'Mac & Cheese', description: 'Creamy blend of cheddar and gruyere with a crispy crumb topping.', price: 10.99, category: 'Starters', image: 'https://images.unsplash.com/photo-1543339308-43e59d6b73a6?auto=format&fit=crop&q=80&w=800' },
          { name: 'New York Cheesecake', description: 'Rich, dense vanilla cheesecake with a graham cracker crust.', price: 8.99, category: 'Desserts', image: 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&q=80&w=800' },
          { name: 'Craft IPA Beer', description: 'Locally brewed hoppy Indian Pale Ale.', price: 6.99, category: 'Drinks', image: 'https://images.unsplash.com/photo-1575037614876-c3858d73b0eb?auto=format&fit=crop&q=80&w=800' }
        ]);
        console.log('Seeded Indian and American Menu Items.');
      } catch (e) {
        console.log('Seeding error:', e.message);
      }
    } catch (memErr) {
      console.error('Failed to start In-Memory MongoDB:', memErr);
    }
  }
};
connectDB();

// Socket.io context
app.set('io', io);

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/menu', require('./routes/menuRoutes'));
app.use('/api/tables', require('./routes/tableRoutes'));
app.use('/api/orders', require('./routes/orderRoutes'));
app.use('/api/bills', require('./routes/billRoutes'));

// Socket handlers
io.on('connection', (socket) => {
  console.log('A user connected:', socket.id);

  socket.on('join_room', (room) => {
    socket.join(room);
    console.log(`User ${socket.id} joined room: ${room}`);
  });

  socket.on('disconnect', () => {
    console.log('User disconnected');
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
