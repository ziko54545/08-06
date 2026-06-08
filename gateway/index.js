const express = require('express')
const axios   = require('axios')

const app = express()
app.use(express.json())

const LIVRE   = 'http://localhost:3001'
const MEMBRE  = 'http://localhost:3002'
const EMPRUNT = 'http://localhost:3003'

const fwd = (promise, res, status = 200) =>
    promise
        .then(r => res.status(status).json(r.data))
        .catch(err => err.response
            ? res.status(err.response.status).json(err.response.data)
            : res.status(500).json({ message: err.message }))

app.get('/livres',          (req, res) => fwd(axios.get(`${LIVRE}/livres`), res))
app.get('/livres/:id',      (req, res) => fwd(axios.get(`${LIVRE}/livres/${req.params.id}`), res))
app.post('/livres',         (req, res) => fwd(axios.post(`${LIVRE}/livres`, req.body), res, 201))
app.put('/livres/:id',      (req, res) => fwd(axios.put(`${LIVRE}/livres/${req.params.id}`, req.body), res))
app.delete('/livres/:id',   (req, res) => fwd(axios.delete(`${LIVRE}/livres/${req.params.id}`), res))

app.get('/membres',         (req, res) => fwd(axios.get(`${MEMBRE}/membres`), res))
app.get('/membres/:id',     (req, res) => fwd(axios.get(`${MEMBRE}/membres/${req.params.id}`), res))
app.post('/membres',        (req, res) => fwd(axios.post(`${MEMBRE}/membres`, req.body), res, 201))
app.put('/membres/:id',     (req, res) => fwd(axios.put(`${MEMBRE}/membres/${req.params.id}`, req.body), res))
app.delete('/membres/:id',  (req, res) => fwd(axios.delete(`${MEMBRE}/membres/${req.params.id}`), res))

app.get('/emprunts',                  (req, res) => fwd(axios.get(`${EMPRUNT}/emprunts`), res))
app.get('/emprunts/en-cours',         (req, res) => fwd(axios.get(`${EMPRUNT}/emprunts/en-cours`), res))
app.get('/emprunts/membre/:id',       (req, res) => fwd(axios.get(`${EMPRUNT}/emprunts/membre/${req.params.id}`), res))
app.post('/emprunts',                 (req, res) => fwd(axios.post(`${EMPRUNT}/emprunts`, req.body), res, 201))
app.patch('/emprunts/:id/retour',     (req, res) => fwd(axios.patch(`${EMPRUNT}/emprunts/${req.params.id}/retour`), res))
app.delete('/emprunts/:id',           (req, res) => fwd(axios.delete(`${EMPRUNT}/emprunts/${req.params.id}`), res))

app.listen(3000, () => console.log('Gateway demarre sur le port 3000'))
