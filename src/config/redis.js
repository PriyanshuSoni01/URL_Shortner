import dotenv from 'dotenv';
import Redis from 'ioredis';
dotenv.config();

const node1 = new Redis({
    host:'localhost',
    port:process.env.REDIS_PORT_1
})
const node2 = new Redis({
    host:'localhost',
    port:process.env.REDIS_PORT_2
})
const node3 = new Redis({
    host:'localhost',
    port:process.env.REDIS_PORT_3
})
const clients = new Map();
clients.set('node-1', node1);
clients.set('node-2', node2);
clients.set('node-3', node3);

const getClient = (nodeName) => {
    return clients.get(nodeName);
}

node1.on('error', (err) => console.error('Node 1 error:', err))
node2.on('error', (err) => console.error('Node 2 error:', err))
node3.on('error', (err) => console.error('Node 3 error:', err))

export { clients, getClient };