const express = require('express')
const { MongoClient, ObjectId } = require('mongodb')
const axios = require('axios')

const app = express()
app.use(express.json())

const LIVRE  = 'http://localhost:3001'
const MEMBRE = 'http://localhost:3002'
let db

MongoClient.connect('mongodb://localhost:27017')
    .then(c => { db = c.db('bibliotheque'); app.listen(3003, () => console.log('Emprunt service demarre sur le port 3003')) })
    .catch(err => { console.error(err); process.exit(1) })

app.get('/emprunts', async (req, res) => {
    try { res.json(await db.collection('emprunts').find().toArray()) }
    catch (err) { res.status(500).json({ message: err.message }) }
})

app.get('/emprunts/en-cours', async (req, res) => {
    try { res.json(await db.collection('emprunts').find({ dateRetour: null }).toArray()) }
    catch (err) { res.status(500).json({ message: err.message }) }
})

app.get('/emprunts/membre/:id', async (req, res) => {
    try { res.json(await db.collection('emprunts').find({ membreId: req.params.id }).toArray()) }
    catch (err) { res.status(500).json({ message: err.message }) }
})

app.post('/emprunts', async (req, res) => {
    try {
        const { livreId, membreId } = req.body
        if (!livreId || !membreId) return res.status(400).json({ message: 'livreId et membreId sont requis' })

        let livre
        try { livre = (await axios.get(`${LIVRE}/livres/${livreId}`)).data }
        catch (e) { return res.status(e.response?.status || 500).json({ message: 'Livre non trouve' }) }

        if (!livre.disponible) return res.status(400).json({ message: 'Livre non disponible' })

        try { await axios.get(`${MEMBRE}/membres/${membreId}`) }
        catch (e) { return res.status(e.response?.status || 500).json({ message: 'Membre non trouve' }) }

        await axios.put(`${LIVRE}/livres/${livreId}`, { ...livre, disponible: false })

        const r = await db.collection('emprunts').insertOne({ livreId, membreId, dateEmprunt: new Date().toISOString(), dateRetour: null })
        res.status(201).json(await db.collection('emprunts').findOne({ _id: r.insertedId }))
    } catch (err) { res.status(500).json({ message: err.message }) }
})

app.patch('/emprunts/:id/retour', async (req, res) => {
    try {
        const emprunt = await db.collection('emprunts').findOne({ _id: new ObjectId(req.params.id) })
        if (!emprunt) return res.status(404).json({ message: 'Emprunt non trouve' })
        if (emprunt.dateRetour) return res.status(400).json({ message: 'Retour deja enregistre' })

        try { const l = (await axios.get(`${LIVRE}/livres/${emprunt.livreId}`)).data; await axios.put(`${LIVRE}/livres/${emprunt.livreId}`, { ...l, disponible: true }) } catch {}

        const r = await db.collection('emprunts').findOneAndUpdate(
            { _id: new ObjectId(req.params.id) },
            { $set: { dateRetour: new Date().toISOString() } },
            { returnDocument: 'after' }
        )
        res.json(r)
    } catch (err) { res.status(500).json({ message: err.message }) }
})

app.delete('/emprunts/:id', async (req, res) => {
    try {
        const r = await db.collection('emprunts').findOneAndDelete({ _id: new ObjectId(req.params.id) })
        r ? res.json({ message: 'Emprunt supprime', emprunt: r }) : res.status(404).json({ message: 'Emprunt non trouve' })
    } catch (err) { res.status(500).json({ message: err.message }) }
})
