const express = require('express')
const { MongoClient, ObjectId } = require('mongodb')

const app = express()
app.use(express.json())

let db
MongoClient.connect('mongodb://localhost:27017')
    .then(c => { db = c.db('bibliotheque'); app.listen(3001, () => console.log('Livre service demarre sur le port 3001')) })
    .catch(err => { console.error(err); process.exit(1) })

app.get('/livres', async (req, res) => {
    try { res.json(await db.collection('livres').find().toArray()) }
    catch (err) { res.status(500).json({ message: err.message }) }
})

app.get('/livres/:id', async (req, res) => {
    try {
        const livre = await db.collection('livres').findOne({ _id: new ObjectId(req.params.id) })
        livre ? res.json(livre) : res.status(404).json({ message: 'Livre non trouve' })
    } catch (err) { res.status(500).json({ message: err.message }) }
})

app.post('/livres', async (req, res) => {
    try {
        const { titre, auteur, disponible = true } = req.body
        if (!titre || !auteur) return res.status(400).json({ message: 'titre et auteur sont requis' })
        const r = await db.collection('livres').insertOne({ titre, auteur, disponible })
        res.status(201).json(await db.collection('livres').findOne({ _id: r.insertedId }))
    } catch (err) { res.status(500).json({ message: err.message }) }
})

app.put('/livres/:id', async (req, res) => {
    try {
        const r = await db.collection('livres').findOneAndUpdate(
            { _id: new ObjectId(req.params.id) },
            { $set: req.body },
            { returnDocument: 'after' }
        )
        r ? res.json(r) : res.status(404).json({ message: 'Livre non trouve' })
    } catch (err) { res.status(500).json({ message: err.message }) }
})

app.delete('/livres/:id', async (req, res) => {
    try {
        const r = await db.collection('livres').findOneAndDelete({ _id: new ObjectId(req.params.id) })
        r ? res.json({ message: 'Livre supprime', livre: r }) : res.status(404).json({ message: 'Livre non trouve' })
    } catch (err) { res.status(500).json({ message: err.message }) }
})
