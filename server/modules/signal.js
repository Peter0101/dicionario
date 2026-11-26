import db from '../database/database.js'

export function createSignal(signal) {
    const { name, meaning, example, example_libras, gramatical_category, origin, matters } = signal
    const result = db.prepare(`
        INSERT INTO signals (name, meaning, example, example_libras, gramatical_category, origin, matters, state)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(name, meaning, example, example_libras, gramatical_category, origin, matters, 'READY')
}

export function changeSignalState(id, state) {
    const result = db.prepare(`
        UPDATE signals
        SET state = ?
        WHERE id = ?
    `).run(state, id)
}

export function getSignalById(id) {
    const signal = db.prepare('SELECT * FROM signals WHERE id = ?').get(id)
    return signal
}

export function getSignalByName(name) {
    const signal = db.prepare('SELECT * FROM signals WHERE name = ?').get(name)
    return signal
}

