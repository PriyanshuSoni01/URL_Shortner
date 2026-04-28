import express from "express";
import { nanoid } from "nanoid";
import HashRing from '../utils/hashRing.js';
import { getClient,clients } from "../config/redis.js";

const router = express.Router();
const ring = new HashRing(['node-1', 'node-2', 'node-3']);

router.post('/shorten', async (req,res)=>{
    try{
    //get URL from the request body
    const{ originalUrl } = req.body;

    //validating the URL
    if(!originalUrl.startsWith('http://') && !originalUrl.startsWith('https://')){
        return res.status(400).json({
            error:'Invalid URL'
        })
    }
    //generating shorten URL
    const shortCode = nanoid(7);
    const nodeName = ring.getNode(shortCode);
    const client = getClient(nodeName);

    await client.setex(shortCode, parseInt(process.env.TTL), originalUrl);
    console.log(process.env.BASE_URL);
    return res.status(201).json({
    shortUrl: `${process.env.BASE_URL}/api/${shortCode}`,
    shortCode,
    node: nodeName
})
    }catch(error){
        console.error('Error in shortening URL:', error);
        return res.status(500).json({
            error:'Internal Server Error'
        })
    }
})


router.get('/stats',async(req,res)=>{
    try{
    const stats = [];
    //loop through the node names
    for(const [nodeName, client] of clients){
        const info = await client.info('keyspace')//built-in command of ioredis 
        stats.push({
            node:nodeName,
            info:info
        })
    }
    return res.status(200).json(stats);
    }catch(error){
        console.error('Error in fetching stats:', error);
        return res.status(500).json({
            error:'Internal Server Error'
        })
}
})


router.get('/:code', async(req,res)=>{
    try{
    const {code} = req.params;
    const nodeName = ring.getNode(code);
    const client = getClient(nodeName);
    const originalUrl = await client.get(code);
    if(originalUrl){
        return res.redirect(301,originalUrl);
    }else{
        return res.status(404).json({
            error:'URL not found'
        })
    }
}catch(error){
    console.error('Error in redirecting:', error);
    return res.status(500).json({
        error:'Internal Server Error'
    })
}
})

export default router;
