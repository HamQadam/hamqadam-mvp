// ---------------------------------
// |        Middleware Setup       |
// ---------------------------------
const {app, db} = require("./main");
const cors = require('cors');
const express = require('express');
const path = require('path');

app.use(cors());
app.use(express.json({limit: '5mb'})); // Increased limit for CMS content
app.use(express.static(path.join(__dirname)));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));