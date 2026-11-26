import db from '../database/database.js'
import jsonwebtoken from 'jsonwebtoken'

export function authenticate(req, res, next) {
    const tokenCookie = req.headers.cookie
        ?.split(';')
        .map((cookie) => cookie.trim())
        .find((cookie) => cookie.startsWith('token='))
    const token = tokenCookie?.slice('token='.length)
    if(!token) {
        return res.status(401).json({ message: 'Unauthorized' })
    }

    try {
        req.user = jsonwebtoken.verify(token, 'yoursupersecret')
    } catch {
        return res.status(401).json({ message: 'Unauthorized' })
    }

    next()
}

export function login(username, password) {
    const user = db.prepare('SELECT * FROM users WHERE username = ? AND password = ?').get(username, password)
    if(!user) {
        return null
    }

    const data = {
        id: user.id,
        role: user.role
    }

    return data
}

export function createUser(username, password, role) {
    const result = db.prepare(`
        INSERT INTO users (username, password, role)
        VALUES (?, ?, ?)
    `).run(username, password, role)
}