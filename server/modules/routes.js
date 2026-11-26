import express from 'express'
import jsonwebtoken from 'jsonwebtoken'

import { authenticate, login } from './auth.js'
import { createSignal, changeSignalState, getSignalById, getSignalByName } from './signal.js'

const router = express.Router()

router.post('/auth/login', (req, res) => {
    const { username, password } = req.body ?? {}
    if (!username || !password) {
        return res.status(400).json({ message: 'Username and password are required' })
    }

    const user = login(username, password)
    if(!user) {
        return res.status(401).json({ message: 'Invalid username or password' })
    }

    const token = jsonwebtoken.sign(user, 'yoursupersecret', { expiresIn: '1h' })
    res.cookie('token', token, { httpOnly: true, sameSite: 'lax', maxAge: 60 * 60 * 1000 })
    res.json({ user })
})

router.post('/auth/logout', (req, res) => {
    res.clearCookie('token', { httpOnly: true, sameSite: 'lax' })
    res.status(204).end()
})

router.get('/auth/authenticate', (req, res) => {
    if(!req.user) {
        return res.status(401).json({ message: 'Unauthorized' })
    }
    res.json({ user: req.user })
})

router.post('/auth/create', authenticate, (req, res) => {
    if(!req.user || req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Forbidden' })
    }

    const { username, password, role } = req.body
    if (!username || !password || !role) {
        return res.status(400).json({ message: 'Username, password, and role are required' })
    }

    createUser(username, password, role)
    res.status(201).json({ message: 'User created successfully' })
})

router.post('/signal/create', (req, res) => {
    const { name, meaning, example, example_libras, gramatical_category, origin, matters } = req.body

    createSignal({ name, meaning, example, example_libras, gramatical_category, origin, matters })

    res.status(201).json({ message: 'Signal created successfully' })
})

router.get('/signal/id/:id', (req, res) => {
    const id = req.params.id
    const signal = getSignalById(id)
    if (!signal) {
        return res.status(404).json({ message: 'Signal not found' })
    }
    res.json(signal)
})

router.get('/signal/name/:name', (req, res) => {
    const name = req.params.name
    const signal = getSignalByName(name)
    if (!signal) {
        return res.status(404).json({ message: 'Signal not found' })
    }
    res.json(signal)
})

router.post('/signal/state/:id', authenticate, (req, res) => {
    if(!req.user || req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Forbidden' })
    }
    const id = req.params.id
    const { state } = req.body
    if(state !== 'READY' && state !== 'APPROVED') {
        return res.status(400).json({ message: 'Invalid state' })
    }
    changeSignalState(id, state)
    res.status(200).json({ message: 'Signal state changed successfully' })
})

export default router