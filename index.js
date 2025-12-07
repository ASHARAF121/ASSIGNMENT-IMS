const express = require('express');
const fs = require('fs');
const path = require('path');
const app = express();


app.use(express.json());

const productsFilePath = path.join(__dirname, 'products.json');


const readProducts = () => {
  const data = fs.readFileSync(productsFilePath);
    // console.log('Products data:', data.toString());
  return JSON.parse(data);
};


const writeProducts = (products) => {
  fs.writeFileSync(productsFilePath, JSON.stringify(products, null, 2));
};


app.get('/getProducts/:id', (req, res) => {
  const products = readProducts();
  res.json(products);
});


app.post('/addProduct', (req, res) => {
  const { productId, productName, description, Stock } = req.body;
  const products = readProducts();
  

  const existingProduct = products.find(p => p.productId === productId);
  if (existingProduct) {
    return res.status(400).json({ message: 'Product ID already exists' });
  }

  const newProduct = { productId, productName, description, Stock };
  products.push(newProduct);
  writeProducts(products);

  res.status(201).json({ message: 'Product added successfully', product: newProduct });
});


app.delete('/deleteProduct/:id', (req, res) => {
  const productId = parseInt(req.params.id, 10);

  const products = readProducts();
  const updatedProducts = products.filter(p => p.productId !== productId);

  if (products.length === updatedProducts.length) {
    return res.status(404).json({ message: 'Product not found' });
  }

  writeProducts(updatedProducts);
  res.json({ message: 'Product deleted successfully' });
});

app.put('/updateProduct/:id', (req, res) => {
  const { description, productName, Stock } = req.body;  
  // console.log('Update request body:', req.body);
  const productId = req.params.id;   

  const products = readProducts();  
  const index = products.findIndex(p => p.productId === productId);  

  if (index === -1) {
    return res.status(404).json({ message: 'Product not found' }); 
  }

  const product = products[index];

 
  if (description) product.description = description;
  if (productName) product.productName = productName;
  if (Stock !== undefined) product.Stock = Stock;


  writeProducts(products);

  res.json({ message: 'Product updated successfully', product });
});




const port = 3000;
app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
