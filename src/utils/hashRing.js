import md5 from "md5";

class HashRing {
    constructor(nodes) {
        this.ring = new Map();
        this.sortedKeys = [];
        //outer loop goes for node in nodes 
        nodes.forEach(node => {
            for (let i = 0; i < 150; i++) {
                const virtualKey = `${node}:${i}`;
                const hash = md5(virtualKey);
                this.ring.set(hash, node);
                this.sortedKeys.push(hash);
            }
        })
        this.sortedKeys.sort();;
    }
    getNode(key) {
        //hash the incoming key
        const hash = md5(key);
        //find index of the key in ring
        const findIndex = this.sortedKeys.findIndex(point => point >= hash);
        const index = findIndex === -1 ? 0 : findIndex;
        // find the key from the index
        const nodeHash = this.sortedKeys[index];  // get hash at that index
        return this.ring.get(nodeHash);

    }
    addNode(node, vnodes = 150) {
        for (let i = 0; i < vnodes; i++) {
            const virtualKey = `${node}:${i}`;
            const hash = md5(virtualKey);
            this.ring.set(hash, node);
            this.sortedKeys.push(hash);
        }
        this.sortedKeys.sort();
    }
    removeNode(node, vnode = 150) {
        for (let i = 0; i < vnode; i++) {
            const virtualKey = `${node}:${i}`;
            const hash = md5(virtualKey)
            this.ring.delete(hash)
            this.sortedKeys = this.sortedKeys.filter(k => k !== hash);
        }
    }
}

export default HashRing;
// const ring = new HashRing(['node-1', 'node-2', 'node-3'])
// console.log(ring.getNode('abc1234'))
// console.log(ring.getNode('xyz9999'))
// console.log(ring.getNode('hello'))
// console.log(ring.getNode('abc1234'))   // some node

// ring.addNode('node-4')
// console.log(ring.getNode('abc1234'))   // might change or stay same

// ring.removeNode('node-1')
// console.log(ring.getNode('hello'))     // will never return node-1 now

