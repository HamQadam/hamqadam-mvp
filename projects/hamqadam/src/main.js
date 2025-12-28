const express = require("express");
const app = express();
const db = require("./initilize-db");

module.exports = {
    app,
    db
}