const {db} = require('../main');

exports.sendMessage = async (req, res) => {
    try {

    } catch (err) {
        console.error('Error sending message:', err);
        res.status(500).json({error: "Failed to send message."});
    }
};

exports.removeMessage = async (req, res) => {
    try {

    } catch (err) {
        console.error('Error sending message:', err);
        res.status(500).json({error: "Failed to send message."});
    }
};

exports.readMessage = async (req, res) => {
    try {

    } catch (err) {
        console.error('Error sending message:', err);
        res.status(500).json({error: "Failed to send message."});
    }
};

exports.listMyMessages = async (req, res) => {
    try {

    } catch (err) {
        console.error('Error sending message:', err);
        res.status(500).json({error: "Failed to send message."});
    }
};

