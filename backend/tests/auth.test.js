const request = require('supertest')
const mongoose = require('mongoose')
const app = require('../server')
const User = require('../src/models/User')

// Configuration de test
const testUser = {
  firstName: 'Test',
  lastName: 'User',
  email: 'test@example.com',
  password: 'Test123!'
}

describe('Authentication Endpoints', () => {
  beforeAll(async () => {
    // Connexion à la base de données de test
    const mongoUri = process.env.MONGODB_TEST_URI || 'mongodb://localhost:27017/ecommerce_test'
    await mongoose.connect(mongoUri)
  })

  beforeEach(async () => {
    // Nettoyer la base de données avant chaque test
    await User.deleteMany({})
  })

  afterAll(async () => {
    // Fermer la connexion après tous les tests
    await mongoose.connection.close()
  })

  describe('POST /api/auth/register', () => {
    it('should register a new user successfully', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send(testUser)
        .expect(201)

      expect(response.body.success).toBe(true)
      expect(response.body.data.user.email).toBe(testUser.email)
      expect(response.body.data.user.firstName).toBe(testUser.firstName)
      expect(response.body.data.accessToken).toBeDefined()
      expect(response.body.data.refreshToken).toBeDefined()

      // Vérifier que l'utilisateur est créé en base
      const user = await User.findOne({ email: testUser.email })
      expect(user).toBeTruthy()
      expect(user.password).not.toBe(testUser.password) // Mot de passe hashé
    })

    it('should not register user with invalid email', async () => {
      const invalidUser = { ...testUser, email: 'invalid-email' }
      
      const response = await request(app)
        .post('/api/auth/register')
        .send(invalidUser)
        .expect(400)

      expect(response.body.success).toBe(false)
      expect(response.body.message).toContain('email')
    })

    it('should not register user with weak password', async () => {
      const weakPasswordUser = { ...testUser, password: '123' }
      
      const response = await request(app)
        .post('/api/auth/register')
        .send(weakPasswordUser)
        .expect(400)

      expect(response.body.success).toBe(false)
      expect(response.body.message).toContain('password')
    })

    it('should not register user with duplicate email', async () => {
      // Créer un utilisateur
      await request(app)
        .post('/api/auth/register')
        .send(testUser)
        .expect(201)

      // Essayer de créer un autre utilisateur avec le même email
      const response = await request(app)
        .post('/api/auth/register')
        .send(testUser)
        .expect(400)

      expect(response.body.success).toBe(false)
      expect(response.body.message).toContain('existe déjà')
    })
  })

  describe('POST /api/auth/login', () => {
    beforeEach(async () => {
      // Créer un utilisateur pour les tests de login
      await request(app)
        .post('/api/auth/register')
        .send(testUser)
    })

    it('should login with valid credentials', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: testUser.email,
          password: testUser.password
        })
        .expect(200)

      expect(response.body.success).toBe(true)
      expect(response.body.data.user.email).toBe(testUser.email)
      expect(response.body.data.accessToken).toBeDefined()
      expect(response.body.data.refreshToken).toBeDefined()
    })

    it('should not login with invalid email', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'wrong@example.com',
          password: testUser.password
        })
        .expect(401)

      expect(response.body.success).toBe(false)
      expect(response.body.message).toContain('invalides')
    })

    it('should not login with invalid password', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: testUser.email,
          password: 'wrongpassword'
        })
        .expect(401)

      expect(response.body.success).toBe(false)
      expect(response.body.message).toContain('invalides')
    })

    it('should not login with missing fields', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: testUser.email
          // password manquant
        })
        .expect(400)

      expect(response.body.success).toBe(false)
    })
  })

  describe('GET /api/auth/me', () => {
    let accessToken

    beforeEach(async () => {
      // Créer et connecter un utilisateur
      const registerResponse = await request(app)
        .post('/api/auth/register')
        .send(testUser)

      accessToken = registerResponse.body.data.accessToken
    })

    it('should get user profile with valid token', async () => {
      const response = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200)

      expect(response.body.success).toBe(true)
      expect(response.body.data.user.email).toBe(testUser.email)
      expect(response.body.data.user.password).toBeUndefined() // Mot de passe non retourné
    })

    it('should not get profile without token', async () => {
      const response = await request(app)
        .get('/api/auth/me')
        .expect(401)

      expect(response.body.success).toBe(false)
      expect(response.body.message).toContain('token')
    })

    it('should not get profile with invalid token', async () => {
      const response = await request(app)
        .get('/api/auth/me')
        .set('Authorization', 'Bearer invalid-token')
        .expect(401)

      expect(response.body.success).toBe(false)
    })
  })

  describe('POST /api/auth/logout', () => {
    let accessToken, refreshToken

    beforeEach(async () => {
      // Créer et connecter un utilisateur
      const registerResponse = await request(app)
        .post('/api/auth/register')
        .send(testUser)

      accessToken = registerResponse.body.data.accessToken
      refreshToken = registerResponse.body.data.refreshToken
    })

    it('should logout successfully', async () => {
      const response = await request(app)
        .post('/api/auth/logout')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ refreshToken })
        .expect(200)

      expect(response.body.success).toBe(true)
      expect(response.body.message).toContain('déconnecté')
    })

    it('should not logout without token', async () => {
      const response = await request(app)
        .post('/api/auth/logout')
        .send({ refreshToken })
        .expect(401)

      expect(response.body.success).toBe(false)
    })
  })
})
