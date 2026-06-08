const express = require('express')
const { MongoClient, ObjectId } = require('mongodb')

const app = express()
app.use(express.json())

let db
MongoClient.connect('mongodb://localhost:27017')
    .then(c => { db = c.db('bibliotheque'); app.listen(3002, () => console.log('Membre service demarre sur le port 3002')) })
    .catch(err => { console.error(err); process.exit(1) })

app.get('/membres', async (req, res) => {
    try { res.json(await db.collection('membres').find().toArray()) }
    catch (err) { res.status(500).json({ message: err.message }) }
})

app.get('/membres/:id', async (req, res) => {
    try {
        const membre = await db.collection('membres').findOne({ _id: new ObjectId(req.params.id) })
        membre ? res.json(membre) : res.status(404).json({ message: 'Membre non trouve' })
    } catch (err) { res.status(500).json({ message: err.message }) }
})

app.post('/membres', async (req, res) => {
    try {
        const { nom, email } = req.body
        if (!nom || !email) return res.status(400).json({ message: 'nom et email sont requis' })
        const r = await db.collection('membres').insertOne({ nom, email })
        res.status(201).json(await db.collection('membres').findOne({ _id: r.insertedId }))
    } catch (err) { res.status(500).json({ message: err.message }) }
})

app.put('/membres/:id', async (req, res) => {
    try {
        const r = await db.collection('membres').findOneAndUpdate(
            { _id: new ObjectId(req.params.id) },
            { $set: req.body },
            { returnDocument: 'after' }
        )
        r ? res.json(r) : res.status(404).json({ message: 'Membre non trouve' })
    } catch (err) { res.status(500).json({ message: err.message }) }
})

app.delete('/membres/:id', async (req, res) => {
    try {
        const r = await db.collection('membres').findOneAndDelete({ _id: new ObjectId(req.params.id) })
        r ? res.json({ message: 'Membre supprime', membre: r }) : res.status(404).json({ message: 'Membre non trouve' })
    } catch (err) { res.status(500).json({ message: err.message }) }
})
