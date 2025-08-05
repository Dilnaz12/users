const pool = require('../config/db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

class AuthController {
  async register(req, res) {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ error: 'Деректер толық енгізілмеді' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Құпиясөз кемінде 6 таңбадан тұруы керек' });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: 'Электронды пошта дұрыс емес' });
    }

    try {
      const existingUser = await pool.query('SELECT * FROM users WHERE username = $1', [username]);
      if (existingUser.rows.length > 0) {
        return res.status(409).json({ error: 'Бұндай пайдаланушы бар' });
      }

      const existingEmail = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
      if (existingEmail.rows.length > 0) {
        return res.status(409).json({ error: 'Бұндай электронды пошта бар' });
      }

      const hashedPassword = await bcrypt.hash(password, 12);
      const result = await pool.query(
        'INSERT INTO users (username, email, password) VALUES ($1, $2, $3) RETURNING id, username, email',
        [username, email, hashedPassword]
      );

      return res.status(201).json({
        message: 'Пайдаланушы сәтті тіркелді',
        user: result.rows[0],
      });
    } catch (error) {
      console.error('Register error:', error);
      return res.status(500).json({ error: 'Сервер қатесі' });
    }
  }

  async login(req, res) {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Деректер толық енгізілмеді' });
    }

    try {
      const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
      const user = result.rows[0];

      if (!user) {
        return res.status(404).json({ error: 'Пайдаланушы табылмады' });
      }

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(401).json({ error: 'Электронды пошта немесе құпиясөз дұрыс емес' });
      }

      const token = jwt.sign(
        { id: user.id, username: user.username, email: user.email },
        process.env.JWT_SECRET,
        { expiresIn: '1h' }
      );

      return res.status(200).json({
        message: 'Пайдаланушы сәтті кірді',
        token,
        user: { id: user.id, username: user.username, email: user.email },
      });
    } catch (error) {
      console.error('Login error:', error);
      return res.status(500).json({ error: 'Сервер қатесі' });
    }
  }
}

module.exports = new AuthController();