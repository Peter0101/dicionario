import express from 'express'

import router from './modules/routes.js'

const app = express()

console.log('Initializing app')

app.use(express.json())

app.use(router)

app.listen(3000, () => {
    console.log('Server is running on port 3000')
})