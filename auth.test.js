const request = require('supertest');
const express = require('express');
const authRouter = require('../routes/auth');

// Mock the controller functions
jest.mock('../controllers/authController', () => ({
  register: jest.fn((req, res) => res.status(201).json({ message: 'User registered successfully' })),
  login: jest.fn((req, res) => res.status(200).json({ token: 'fake-token' })),
}));

const app = express();
app.use(express.json());
app.use('/auth', authRouter);

describe('Auth Routes', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /auth/register', () => {
    it('should call the register controller and return 201', async () => {
      const response = await request(app)
        .post('/auth/register')
        .send({ username: 'testuser', password: 'password' });

      expect(response.status).toBe(201);
      expect(response.body.message).toBe('User registered successfully');
      const { register } = require('../controllers/authController');
      expect(register).toHaveBeenCalledTimes(1);
    });
  });

  describe('POST /auth/login', () => {
    it('should call the login controller and return 200 with a token', async () => {
      const response = await request(app)
        .post('/auth/login')
        .send({ username: 'testuser', password: 'password' });

      expect(response.status).toBe(200);
      expect(response.body.token).toBe('fake-token');
      const { login } = require('../controllers/authController');
      expect(login).toHaveBeenCalledTimes(1);
    });
  });
});
