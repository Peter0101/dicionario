import { DatabaseSync } from 'node:sqlite'

function initDatabase() {
    const db = new DatabaseSync('database.db')

    db.exec(`
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT NOT NULL UNIQUE,
            password TEXT NOT NULL,
            role TEXT NOT NULL
        );
    `)

    db.exec(`
        CREATE TABLE IF NOT EXISTS signals (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            meaning TEXT NOT NULL,
            example TEXT NOT NULL,
            example_libras TEXT NOT NULL,
            gramatical_category TEXT NOT NULL,
            origin TEXT NOT NULL,
            matters TEXT NOT NULL,
            state TEXT NOT NULL
        );
    `)

    return db
}

export default initDatabase()