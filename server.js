const express = require('express')
const {MongoClient,ObjectId} = require('mongodb')
const validate = require('./validation')
const client = new MongoClient(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017')
const db = client.db('studysprint')
const tasks = db.collection('tasks')
const app = express()
app.use(express.json({limit:'4kb'}))
app.get('/',(_,res)=>res.sendFile(__dirname+'/index.html'))
app.get('/bundle.js',(_,res)=>res.sendFile(__dirname+'/bundle.js'))
app.get('/health',async(_,res)=>{await db.command({ping:1}); res.send('OK')})
app.use('/api',(req,res,next)=>{
  res.set('Cache-Control','no-store')
  const owner=req.get('X-Planner')
  if(!owner || !/^[a-f0-9-]{36}$/.test(owner)) return res.sendStatus(400)
  req.owner=owner
  next()
})
app.param('id',(req,res,next,id)=>{
  if(!ObjectId.isValid(id)) return res.sendStatus(400)
  req.match={owner:req.owner,_id:new ObjectId(id)}
  next()
})
app.get('/api/tasks',async(req,res)=>{
  res.json(await tasks.find({owner:req.owner},{projection:{owner:0}}).sort({due:1,_id:1}).toArray())
})
app.post('/api/tasks',async(req,res)=>{
  const data=validate(req.body)
  if(!data)return res.sendStatus(400)
  const result=await tasks.insertOne({...data,owner:req.owner})
  res.status(201).json({...data,_id:result.insertedId})
})
app.put('/api/tasks/:id',async(req,res)=>{
  const data=validate(req.body)
  if(!data)return res.sendStatus(400)
  const result=await tasks.updateOne(req.match,{$set:data})
  res.sendStatus(result.matchedCount?204:404)
})
app.delete('/api/tasks/:id',async(req,res)=>{
  const result=await tasks.deleteOne(req.match)
  res.sendStatus(result.deletedCount?204:404)
})
app.use((err,req,res,next)=>res.sendStatus(err.status||500))
client.connect().then(async()=>{
  await tasks.createIndex({owner:1,due:1,_id:1})
  app.listen(process.env.PORT||3000,()=>console.log('StudySprint ready'))
}).catch(()=>{console.error('Database unavailable');process.exit(1)})
