const pool = require('../config/db');

exports.postRegis = async (req, res) => {
  const { title, content } = req.body;
  const image = req.file?.filename;
  const user_id = req.user?.id;

  if (!title) return res.status(400).json({ message: 'Title міндетті' });

  try {
    const result = await pool.query(
      'INSERT INTO posts (title, content, image, user_id) VALUES ($1, $2, $3, $4) RETURNING *',
      [title, content, image, user_id]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Сервер қатесі' });
  }
};

exports.getAllPosts = async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM posts ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Сервер қатесі' });
  }
};

exports.getPostById = async (req, res) => {
  const postId = Number(req.params.id);

  if (!postId || isNaN(postId)) {
    return res.status(400).json({ message: 'Жарамсыз пост ID' });
  }

  try {
    const result = await pool.query(
      'SELECT posts.*, users.username FROM posts LEFT JOIN users ON posts.user_id = users.id WHERE posts.id = $1',
      [postId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Пост табылмады' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Сервер қатесі' });
  }
};