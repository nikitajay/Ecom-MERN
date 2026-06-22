const express = require("express");
const {protect} = require("../middleware/authmiddleware");
const { admin } = require("../middleware/adminmiddleware");
const{ getproducts,getproductsById,createproduct,updateproduct,deleteproduct}= require("../controllers/productController");
const multer = require('multer');
const { image } = require("../config/cloudinary");
const upload = multer({dest:'uploads/'});

const router = express.Router();

//all product
router.route('/').get(getproducts).post(protect,admin, upload.single('image'),  createproduct);
//specific product
router.route("/:id").get(getproductsById).put(protect,admin, upload.single('image'), updateproduct).delete(protect,admin, deleteproduct);

module.exports = router;