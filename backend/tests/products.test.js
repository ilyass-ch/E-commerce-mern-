const request = require('supertest')
const mongoose = require('mongoose')
const app = require('../server')
const User = require('../src/models/User')
const Product = require('../src/models/Product')
const Category = require('../src/models/Category')

describe('Products Endpoints', () => {
  let adminToken, userToken, categoryId

  beforeAll(async () => {
    // Connexion à la base de données de test
    const mongoUri = process.env.MONGODB_TEST_URI || 'mongodb://localhost:27017/ecommerce_test'
    await mongoose.connect(mongoUri)
  })

  beforeEach(async () => {
    // Nettoyer la base de données
    await User.deleteMany({})
    await Product.deleteMany({})
    await Category.deleteMany({})

    // Créer une catégorie de test
    const category = await Category.create({
      name: 'Test Category',
      description: 'Test category description',
      slug: 'test-category'
    })
    categoryId = category._id

    // Créer un admin
    const adminResponse = await request(app)
      .post('/api/auth/register')
      .send({
        firstName: 'Admin',
        lastName: 'User',
        email: 'admin@test.com',
        password: 'Admin123!',
        role: 'admin'
      })
    adminToken = adminResponse.body.data.accessToken

    // Créer un utilisateur normal
    const userResponse = await request(app)
      .post('/api/auth/register')
      .send({
        firstName: 'Regular',
        lastName: 'User',
        email: 'user@test.com',
        password: 'User123!'
      })
    userToken = userResponse.body.data.accessToken
  })

  afterAll(async () => {
    await mongoose.connection.close()
  })

  describe('GET /api/products', () => {
    beforeEach(async () => {
      // Créer quelques produits de test
      await Product.create([
        {
          name: 'Product 1',
          description: 'Description 1',
          price: 100,
          stock: 10,
          category: categoryId
        },
        {
          name: 'Product 2',
          description: 'Description 2',
          price: 200,
          stock: 20,
          category: categoryId
        }
      ])
    })

    it('should get all products', async () => {
      const response = await request(app)
        .get('/api/products')
        .expect(200)

      expect(response.body.success).toBe(true)
      expect(response.body.data.products).toHaveLength(2)
      expect(response.body.data.pagination).toBeDefined()
    })

    it('should filter products by price range', async () => {
      const response = await request(app)
        .get('/api/products?minPrice=150&maxPrice=250')
        .expect(200)

      expect(response.body.success).toBe(true)
      expect(response.body.data.products).toHaveLength(1)
      expect(response.body.data.products[0].name).toBe('Product 2')
    })

    it('should search products by name', async () => {
      const response = await request(app)
        .get('/api/products?search=Product 1')
        .expect(200)

      expect(response.body.success).toBe(true)
      expect(response.body.data.products).toHaveLength(1)
      expect(response.body.data.products[0].name).toBe('Product 1')
    })

    it('should paginate products', async () => {
      const response = await request(app)
        .get('/api/products?page=1&limit=1')
        .expect(200)

      expect(response.body.success).toBe(true)
      expect(response.body.data.products).toHaveLength(1)
      expect(response.body.data.pagination.currentPage).toBe(1)
      expect(response.body.data.pagination.totalPages).toBe(2)
    })
  })

  describe('GET /api/products/:id', () => {
    let productId

    beforeEach(async () => {
      const product = await Product.create({
        name: 'Test Product',
        description: 'Test description',
        price: 100,
        stock: 10,
        category: categoryId
      })
      productId = product._id
    })

    it('should get product by id', async () => {
      const response = await request(app)
        .get(`/api/products/${productId}`)
        .expect(200)

      expect(response.body.success).toBe(true)
      expect(response.body.data.product.name).toBe('Test Product')
      expect(response.body.data.product.category).toBeDefined()
    })

    it('should return 404 for non-existent product', async () => {
      const fakeId = new mongoose.Types.ObjectId()
      const response = await request(app)
        .get(`/api/products/${fakeId}`)
        .expect(404)

      expect(response.body.success).toBe(false)
    })

    it('should return 400 for invalid product id', async () => {
      const response = await request(app)
        .get('/api/products/invalid-id')
        .expect(400)

      expect(response.body.success).toBe(false)
    })
  })

  describe('POST /api/products', () => {
    const newProduct = {
      name: 'New Product',
      description: 'New product description',
      price: 150,
      stock: 25
    }

    it('should create product as admin', async () => {
      const response = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          ...newProduct,
          category: categoryId
        })
        .expect(201)

      expect(response.body.success).toBe(true)
      expect(response.body.data.product.name).toBe(newProduct.name)
      expect(response.body.data.product.slug).toBeDefined()

      // Vérifier en base
      const product = await Product.findById(response.body.data.product._id)
      expect(product).toBeTruthy()
    })

    it('should not create product as regular user', async () => {
      const response = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          ...newProduct,
          category: categoryId
        })
        .expect(403)

      expect(response.body.success).toBe(false)
    })

    it('should not create product without authentication', async () => {
      const response = await request(app)
        .post('/api/products')
        .send({
          ...newProduct,
          category: categoryId
        })
        .expect(401)

      expect(response.body.success).toBe(false)
    })

    it('should not create product with invalid data', async () => {
      const response = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          // name manquant
          description: 'Description',
          price: -10, // prix négatif
          stock: 'invalid' // stock invalide
        })
        .expect(400)

      expect(response.body.success).toBe(false)
    })
  })

  describe('PUT /api/products/:id', () => {
    let productId

    beforeEach(async () => {
      const product = await Product.create({
        name: 'Original Product',
        description: 'Original description',
        price: 100,
        stock: 10,
        category: categoryId
      })
      productId = product._id
    })

    it('should update product as admin', async () => {
      const updates = {
        name: 'Updated Product',
        price: 150
      }

      const response = await request(app)
        .put(`/api/products/${productId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send(updates)
        .expect(200)

      expect(response.body.success).toBe(true)
      expect(response.body.data.product.name).toBe(updates.name)
      expect(response.body.data.product.price).toBe(updates.price)

      // Vérifier en base
      const product = await Product.findById(productId)
      expect(product.name).toBe(updates.name)
      expect(product.price).toBe(updates.price)
    })

    it('should not update product as regular user', async () => {
      const response = await request(app)
        .put(`/api/products/${productId}`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ name: 'Updated Product' })
        .expect(403)

      expect(response.body.success).toBe(false)
    })
  })

  describe('DELETE /api/products/:id', () => {
    let productId

    beforeEach(async () => {
      const product = await Product.create({
        name: 'Product to Delete',
        description: 'Description',
        price: 100,
        stock: 10,
        category: categoryId
      })
      productId = product._id
    })

    it('should delete product as admin', async () => {
      const response = await request(app)
        .delete(`/api/products/${productId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200)

      expect(response.body.success).toBe(true)

      // Vérifier que le produit est supprimé
      const product = await Product.findById(productId)
      expect(product).toBeNull()
    })

    it('should not delete product as regular user', async () => {
      const response = await request(app)
        .delete(`/api/products/${productId}`)
        .set('Authorization', `Bearer ${userToken}`)
        .expect(403)

      expect(response.body.success).toBe(false)

      // Vérifier que le produit existe toujours
      const product = await Product.findById(productId)
      expect(product).toBeTruthy()
    })
  })
})
