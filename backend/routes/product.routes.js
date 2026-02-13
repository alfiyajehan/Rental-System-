const express = require('express');
const router = express.Router();
const product = require('../controllers/product.controller');
const auth = require('../middleware/auth');

router.post('/create-product', auth, product.createProduct);
router.get('/get-products', product.getProducts);
router.get('/get-product', product.getSingleProduct);
router.patch('/update-product', product.updateProduct);
router.delete('/delete-product/:id', product.deleteProduct);


module.exports = router;