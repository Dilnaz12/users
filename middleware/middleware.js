const jwt = require('jsonwebtoken');
require('dotenv').config();

function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;
  console.log('Получен заголовок:', authHeader);
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    console.log('Ошибка: Токен отсутствует или неверный формат');
    return res.status(401).json({ error: 'Токен дұрыс емес немесе жоқ!' });
  }

  const token = authHeader.split(' ')[1];
  console.log('Извлечённый токен:', token);
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log('Токен успешно верифицирован:', decoded);
    req.user = decoded;
    next();
  } catch (e) {
    console.log('Ошибка верификации токена:', e.message);
    return res.status(401).json({ error: 'Токен дұрыс емес!' });
  }
}

module.exports = authMiddleware;