const http = require('http')
const express = require('express')
const mongoose = require('mongoose')
const app = express()
const CONFIG = require('./Config/configServer')
const PORT = CONFIG.PORT
const passport = require('passport')
const server = http.createServer(app)
const session = require('express-session')
const bodyParser = require('body-parser')
const i18n = require("i18n");
const path = require('path')
const { cronJob } = require('./helpers/cron.js')

const io = require('socket.io')(server, {
    cors: {
        origin: ['http://localhost:3520', 'https://cashipe.quickiz.com/',
            'http://localhost:4201', 'http://localhost:4200', 'http://localhost:4000', 'http://localhost:9102', 'https://cashipe-site.quickiz.com'],
        credentials: true
    },
    allowEIO3: true
});
app.use(session({ secret: 'cashepe', resave: true, saveUninitialized: true }));


app.use(passport.initialize());
app.use(passport.session());
app.use(bodyParser.json({ limit: '100mb' }));
app.use(bodyParser.urlencoded({ limit: '100mb', extended: true }));
app.use(express.urlencoded({ limit: '100mb', extended: true }));

app.use(function (req, res, next) {
    console.log('original Url', req.originalUrl);
    res.header('Access-Control-Allow-Credentials', true);
    const allowedOrigins = ['*', 'https://cashipe.quickiz.com', 'http://localhost:3520', 'http://localhost:4201', 'http://localhost:4200', 'http://localhost:4000', 'http://localhost:9102', 'https://cashipe-site.quickiz.com'];
    const origin = req.headers.origin;
    if (allowedOrigins.includes(origin)) {
        res.setHeader('Access-Control-Allow-Origin', origin);
    }
    res.header("Access-Control-Allow-Headers", ["content-type", "authorization"]);
    res.header("Access-Control-Allow-Methods", "GET, POST, OPTIONS, PUT");
    i18n.setLocale(req.headers["accept-language"] || 'en');

    next();
});
app.use(i18n.init);


app.use('/uploads', express.static(path.join(__dirname, 'uploads'), { maxAge: 7 * 86400000 }));
app.use('/admin', express.static(path.join(__dirname, 'angular/admin')))
app.get(/^\/admin(\/.*)?$/, function (req, res) {
    res.sendFile(path.join(__dirname, 'angular', 'admin', 'index.html'));
});

mongoose.connect(CONFIG.DB_URL, { useNewUrlParser: true, useUnifiedTopology: true, serverSelectionTimeoutMS: 10000 }).then(() => console.log('Connected to MongoDB'))
    .catch(err => console.error('Connection error:', err));
mongoose.connection.on('error', function (error) {
    console.error('Error in MongoDb connection: ' + error);
});


require('./Routes/index.js')(app, passport, io);
require('./Routes/mobile.js')(app, passport, io);
require('./Routes/admin.js')(app, passport, io);
require('./Routes/site.js')(app, passport, io);
require('./helpers/cron.js')
mongoose.connection.on('connected', function () {
    console.log('Mongo Db Connected Successfully');
});
mongoose.connection.on('reconnected', function () {
    console.log('MongoDB reconnected!');
});
mongoose.connection.on('disconnected', function () {
    console.log('MongoDB disconnected!');
});
try {
    server.listen(PORT, (err) => {
        if (!err) {
            console.log("Hello Prabu!!")
            console.log('A Good News for you');

            console.log("Server Connected Successfully at PORT", PORT)
        }
    })

} catch (err) {
    console.error("hello Prabu!!,A bug was found here", err)
}