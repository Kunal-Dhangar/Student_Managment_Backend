const cloudinary = require("cloudinary").v2;
const dotenv = require("dotenv");

dotenv.config();

cloudinary.config({
  cloud_name: 'dmygvjbmk',
  api_key: '195165596454289',//my
  api_secret: 'pT28n2XLtcnuiMeZ8o4wAk3v0d4',
});

module.exports = cloudinary;