require('dotenv').config();
const express = require('express');
const cors = require('cors');
const app = express();
const http = require('http');
const {Server} = require('socket.io')


// importing database
const db = require('./models');

//midelware
app.use(express.json())
app.use(cors());

//routes
const authRoutes = require('./routes/authRoutes')
const clientRoutes = require('./routes/clientRoutes')
const commandeRoutes = require('./routes/commandeRoutes')
const livreurRoutes = require('./routes/livreurRoutes')
const statsRoutes = require('./routes/statsRoutes')
const settingsRoutes = require('./routes/settingsRoutes')
const missionRoutes = require('./routes/missions')
const locationRoute = require('./routes/locationRoute')

app.use('/api/auth', authRoutes)
app.use('/api/commandes', commandeRoutes)
app.use('/api/livreurs', livreurRoutes)
app.use('/api/clients', clientRoutes)
app.use('/api/stats', statsRoutes)
app.use('/api/settings', settingsRoutes)
app.use('/api/mission',missionRoutes)
app.use('/api/location', locationRoute)

//server
const server = http.createServer(app)

// socket.io
const io = new Server(server,{
    cors: {
        origin: "http://localhost:5173",
        methods: ["GET", "POST", "PUT","DELETE"]
    }
});

io.on("connection", (socket) => {

    console.log("Client connected :", socket.id);

    socket.on("driverLocation", (data) => {
        console.log("Driver location received:", data);
        // emit the recieved data
        io.emit("locationUpdated", data);
    });

    socket.on("disconnect", () => {
        console.log("Client disconnected :", socket.id);
    });

});


db.sequelize.sync()
    .then(() => {
        console.log('Database connected');
        server.listen(3000, () => {
            console.log('server running on port 3000');
        });
    })
    .catch((err) => {
        console.log(err);
        process.exit(1);
    });